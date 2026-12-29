// A race recorded from DewDrift, and what you'd hear sitting at that window. Used on both pages.
import { seen, still, $ } from './common.js';
import { place } from './sound.js';

export function race(box, base) {
  const film = $('video', box), button = $('.sound', box), file = n => `${base}sound/windows/${n}.m4a`; let on = null, here = false;
  const off = () => { on?.stop(); on = null; button.setAttribute('aria-pressed', 'false'); button.textContent = 'Sound is off'; };
  if (still) film.controls = true;                              // somebody who asked for less motion starts it themselves
  seen(box, now => { here = now; if (!still) now ? film.play().catch(() => film.controls = true) : film.pause(); if (!here && on) off(); }, { threshold: .2 });
  button.hidden = false;
  button.addEventListener('click', () => {
    if (on) return off();
    button.setAttribute('aria-pressed', 'true'); button.textContent = 'Sound is on';
    on = place({
      loops: [{ src: file('bogie1'), gain: .8 }, { src: file('ambient-rain1'), gain: .3 }],
      sometimes: [
        { files: ['horn1', 'horn2'].map(file), gain: .14, pan: [-1, -.7], first: [5, 10], gap: [22, 45] },
        { files: ['othertrain1', 'announcement1'].map(file), gain: .14, pan: [.7, 1], first: [13, 22], gap: [26, 50] },
        { files: ['rattle1', 'traindoor'].map(file), gain: .16, pan: [-.6, .6], first: [8, 15], gap: [18, 36] }
      ]
    });
  });
}
