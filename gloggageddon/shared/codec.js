/* Deltagerkoder: JSON → deflate-raw (hvis browseren kan) → XOR → base64url.
   OBS: Dette er LET SLØRING så koden ikke kan læses ved et hurtigt blik – det er IKKE sikkerhed.
   Format: "GG1-" + base64url( [flag-byte] + data ), hele bufferen XOR'et med en fast nøgle.
   flag 1 = komprimeret, flag 0 = rå UTF-8 (fallback). */
window.GG = window.GG || {};
(function (GG) {
  'use strict';
  const PREFIX = 'GG1-';
  const KEY = new TextEncoder().encode('Gløggkedlen-gik-kritisk!Nissen-ser-dig');

  function xor(bytes) {
    const out = new Uint8Array(bytes.length);
    for (let i = 0; i < bytes.length; i++) out[i] = bytes[i] ^ KEY[i % KEY.length] ^ ((i * 37 + 11) & 255);
    return out;
  }
  function toB64url(bytes) {
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function fromB64url(str) {
    let s = str.replace(/-/g, '+').replace(/_/g, '/');
    while (s.length % 4) s += '=';
    const bin = atob(s);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  async function pipe(bytes, stream) {
    const buf = await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer();
    return new Uint8Array(buf);
  }
  const canCompress = () => typeof CompressionStream !== 'undefined' && typeof Response !== 'undefined';

  async function encode(obj, opts) {
    const json = JSON.stringify(obj);
    let data = new TextEncoder().encode(json);
    let flag = 0;
    if (canCompress() && !(opts && opts.noCompress)) {
      try {
        data = await pipe(data, new CompressionStream('deflate-raw'));
        flag = 1;
      } catch (e) {
        data = new TextEncoder().encode(json);
        flag = 0;
      }
    }
    const buf = new Uint8Array(data.length + 1);
    buf[0] = flag;
    buf.set(data, 1);
    return PREFIX + toB64url(xor(buf));
  }

  /* Tåler mellemrum, linjeskift og citationstegn fra SMS/kopiering. Kaster fejl ved ugyldig kode. */
  async function decode(str) {
    let s = String(str || '').replace(/[\s"'«»“”]/g, '');
    const idx = s.toUpperCase().indexOf(PREFIX);
    if (idx >= 0) s = s.slice(idx + PREFIX.length);
    if (!s || /[^A-Za-z0-9_-]/.test(s)) throw new Error('ugyldig');
    const buf = xor(fromB64url(s));
    const flag = buf[0];
    let data = buf.slice(1);
    if (flag === 1) {
      if (typeof DecompressionStream === 'undefined') throw new Error('kan-ikke-pakke-ud');
      data = await pipe(data, new DecompressionStream('deflate-raw'));
    } else if (flag !== 0) throw new Error('ugyldig');
    const obj = JSON.parse(new TextDecoder().decode(data));
    if (!obj || typeof obj !== 'object' || !obj.v) throw new Error('ugyldig');
    return obj;
  }

  GG.codec = { encode, decode, PREFIX };
})(window.GG);
