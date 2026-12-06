// Mouse + keyboard input: hover labels, click-to-walk, inventory selection,
// dialogue advance, restart and mute. Coordinates are canvas pixels (1280x720).
import { VIEW } from './config.js';
import { SCREENS, advanceDialogue, clickAt, freshState, hoverAt } from './world.js';
import { ensureAudio, sfx, toggleMute } from './audio.js';

export function attachInput(canvas, state, onRestart) {
  function toCanvas(e) {
    const r = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) / r.width) * VIEW.width,
      y: ((e.clientY - r.top) / r.height) * VIEW.height,
    };
  }

  canvas.addEventListener('mousemove', (e) => {
    const p = toCanvas(e);
    state.hoverLabel = p;
    hoverAt(state, p.x, p.y);
    canvas.style.cursor = state.hover ? 'pointer' : 'default';
  });

  canvas.addEventListener('click', (e) => {
    ensureAudio();
    const p = toCanvas(e);
    if (state.screen === SCREENS.TITLE) {
      state.screen = SCREENS.PLAY;
      state.startedAt = state.time;
      sfx.click();
      return;
    }
    if (state.screen === SCREENS.END) {
      if (p.x >= 540 && p.x <= 740 && p.y >= 400 && p.y <= 456) onRestart();
      return;
    }
    // Inventory strip clicks: select / deselect an item.
    if (p.y >= 664 && p.y <= 698) {
      for (let i = 0; i < 2; i += 1) {
        const sx = 28 + i * 118;
        if (p.x >= sx && p.x <= sx + 106) {
          const id = ['key', 'oil'][i];
          if (state.inventory.includes(id)) {
            state.selected = state.selected === id ? null : id;
            sfx.click();
          }
          return;
        }
      }
    }
    if (state.dialogue) {
      advanceDialogue(state);
      return;
    }
    sfx.click();
    clickAt(state, p.x, p.y);
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'm' || e.key === 'M') {
      toggleMute();
      return;
    }
    if (state.screen !== SCREENS.PLAY) {
      if ((e.key === 'r' || e.key === 'R' || e.key === 'Enter') && state.screen === SCREENS.END) onRestart();
      if (e.key === 'Enter' && state.screen === SCREENS.TITLE) {
        state.screen = SCREENS.PLAY;
        state.startedAt = state.time;
      }
      return;
    }
    if (e.key === 'Escape') {
      if (state.dialogue) state.dialogue = null;
      else state.selected = null;
      return;
    }
    if (state.dialogue && (e.key === ' ' || e.key === 'Enter')) {
      advanceDialogue(state);
      return;
    }
    if (e.key === '1' && state.inventory.includes('key')) {
      state.selected = state.selected === 'key' ? null : 'key';
      sfx.click();
    }
    if (e.key === '2' && state.inventory.includes('oil')) {
      state.selected = state.selected === 'oil' ? null : 'oil';
      sfx.click();
    }
  });

  return { reset: () => Object.assign(state, freshState(state.seed)) };
}
