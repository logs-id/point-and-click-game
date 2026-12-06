// Staged screenshot scenes behind ?shot=cover|use|talk|end. Each one drives the real
// game state to a moment a player can reach — same seed, same frame every time —
// then freezes the clock so the render is deterministic.
import { SCREENS, giveItem, openDialogue, showToast } from './world.js';

// Put Mira at a spot and open a line of dialogue, as if the player just clicked.
function poseTalk(state, speaker, lines, miraX) {
  state.screen = SCREENS.PLAY;
  state.mira.x = miraX;
  state.mira.targetX = miraX;
  state.mira.walking = false;
  state.flags.metTomas = true;
  openDialogue(state, speaker, lines);
}

export function stageShot(state, name) {
  // Freeze the clock per scene so waves, fireflies and the beam never drift.
  const frozen = { cover: 6.0, use: 9.5, talk: 4.0, end: 12.0 }[name] ?? 5.0;
  state.time = frozen;
  state.startedAt = 0;

  if (name === 'cover') {
    // The checklist shot: both satchel objects, a dialogue line, the character,
    // and the glowing hotspots — Mira at the lighthouse foot, lamp still dry.
    state.screen = SCREENS.PLAY;
    giveItem(state, 'key');
    giveItem(state, 'oil');
    state.flags.metTomas = true;
    state.flags.cellarOpen = true;
    state.mira.x = 1120;
    state.mira.targetX = 1120;
    state.hover = 'lamp';
    state.hoverLabel = { x: 1110, y: 200 };
    openDialogue(state, 'Mira', [
      'The lamp is dry. The oil can should fill it — then the light is ours.',
    ]);
    return;
  }
  if (name === 'use') {
    // The moment the oil goes in: Mira at the lamp, oil selected, feedback toast.
    state.screen = SCREENS.PLAY;
    giveItem(state, 'key');
    giveItem(state, 'oil');
    state.flags.metTomas = true;
    state.flags.cellarOpen = true;
    state.selected = 'oil';
    state.mira.x = 1010;
    state.mira.targetX = 1010;
    state.hover = 'lamp';
    state.hoverLabel = { x: 1110, y: 200 };
    showToast(state, 'You tip the oil can into the lamp…', 9999);
    return;
  }
  if (name === 'talk') {
    // Talking to Old Tomas with the key already in the satchel.
    giveItem(state, 'key');
    poseTalk(
      state,
      'Old Tomas',
      [
        'The oil can is in the cellar, child. That brass key will open it.',
        'Hurry. The boats are coming home, and they steer by our light.',
      ],
      430,
    );
    return;
  }
  if (name === 'end') {
    // The win screen: lamp lit, beam sweeping, both items still in the satchel.
    state.screen = SCREENS.END;
    giveItem(state, 'key');
    giveItem(state, 'oil');
    state.flags.metTomas = true;
    state.flags.cellarOpen = true;
    state.flags.lampOiled = true;
    state.flags.lit = true;
    state.endStats = { seconds: 148 };
    state.mira.x = 1010;
    state.mira.targetX = 1010;
    return;
  }
  // Unknown ?shot: plain play.
  state.screen = SCREENS.PLAY;
}

export function isShotMode() {
  return new URLSearchParams(window.location.search).has('shot');
}
