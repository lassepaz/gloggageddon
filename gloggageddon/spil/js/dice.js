/* Terningen. Udseende fra temaet: visual.die = { bg, border, pip (sprite-navn), fetcher (sprite der henter en bortløben terning) } */
window.GG = window.GG || {};
(function (GG) {
  'use strict';
  const PIPS = { 1: [[16, 16]], 2: [[9, 9], [23, 23]], 3: [[9, 9], [16, 16], [23, 23]], 4: [[9, 9], [23, 9], [9, 23], [23, 23]], 5: [[9, 9], [23, 9], [16, 16], [9, 23], [23, 23]], 6: [[9, 8], [23, 8], [9, 16], [23, 16], [9, 24], [23, 24]] };

  function face(cv, n) {
    const d = GG.theme.visual.die;
    const c = cv.getContext('2d');
    c.imageSmoothingEnabled = false;
    c.clearRect(0, 0, 32, 32);
    const col = GG.pixel.color;
    c.fillStyle = col('k'); c.fillRect(2, 1, 28, 30); c.fillRect(1, 2, 30, 28);
    c.fillStyle = col(d.border); c.fillRect(3, 2, 26, 28); c.fillRect(2, 3, 28, 26);
    c.fillStyle = col(d.bg); c.fillRect(4, 4, 24, 24);
    c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(4, 4, 24, 2);
    const pip = GG.pixel.get(d.pip);
    (PIPS[n] || PIPS[6]).forEach(([x, y]) => c.drawImage(pip, x - (pip.width >> 1), y - (pip.height >> 1)));
  }

  /* Ruller og returnerer et Promise med værdien. forced = testkrog. */
  GG.rollDice = function (forced) {
    return new Promise((res) => {
      const host = document.createElement('div');
      host.className = 'dice-stage';
      host.innerHTML = '<canvas class="dice rolling" width="32" height="32"></canvas><div class="dice-caption"></div>';
      document.getElementById('stage').appendChild(host);
      const cv = host.querySelector('canvas');
      const cap = host.querySelector('.dice-caption');
      const value = forced || 1 + Math.floor(Math.random() * 6);
      const runaway = !forced && Math.random() < 0.06; // gag: terningen triller væk
      let t = 0;
      GG.sfx('terning');
      const iv = setInterval(() => {
        if (GG.paused) return;
        face(cv, 1 + Math.floor(Math.random() * 6));
        t += 90;
        if (t >= 1300) {
          clearInterval(iv);
          if (runaway) return flyAway();
          land();
        }
      }, 90);
      function land() {
        face(cv, value);
        cv.classList.remove('rolling', 'flyoff');
        cv.classList.add('landed');
        cap.innerHTML = GG.t('terningViser', { n: value });
        GG.sfx('land');
        GG.wait(1300).then(() => { host.remove(); res(value); });
      }
      function flyAway() {
        cv.classList.remove('rolling');
        cv.classList.add('flyoff');
        cap.innerHTML = GG.t('terningVaek');
        GG.wait(1200).then(() => {
          const f = document.createElement('div');
          f.className = 'fetcher';
          f.innerHTML = GG.pixel.img(GG.theme.visual.die.fetcher, 8);
          host.appendChild(f);
          cap.innerHTML = GG.t('terningHentes');
          requestAnimationFrame(() => requestAnimationFrame(() => (f.style.left = '700px')));
          GG.wait(2500).then(() => {
            cv.style.transition = 'none';
            cv.classList.remove('flyoff');
            f.remove();
            land();
          });
        });
      }
    });
  };
  GG.drawDieFace = face;
})(window.GG);
