// Boot + fixed-step loop for The Lantern Keeper's Door. In normal play the clock
// runs; with ?shot=<scene> the game stages one real moment, renders it, and raises
// window.__shotReady so the screenshot driver can take the frame.
import { VIEW } from './config.js';
import { makeSky } from './random.js';
import { freshState, updateWalk } from './world.js';
import { render } from './render.js';
import { attachInput } from './input.js';
import { isShotMode, stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') ?? 1) || 1;
const sky = makeSky(seed);

// One state object for the whole session; restart refills it in place so the
// input handlers (which close over this object) keep working.
const state = freshState(seed);

function restart() {
  const next = freshState(seed);
  next.screen = 'play';
  next.startedAt = 0;
  Object.keys(state).forEach((k) => delete state[k]);
  Object.assign(state, next);
}

attachInput(canvas, state, restart);

if (isShotMode()) {
  // Staged scene: freeze the clock, render once, signal the driver.
  stageShot(state, params.get('shot') ?? 'cover');
  render(ctx, state, sky);
  window.__shotReady = true;
} else {
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    state.time += dt;
    if (state.screen === 'play') updateWalk(state, dt);
    render(ctx, state, sky);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
