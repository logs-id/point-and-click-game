// The game state and its puzzle logic: what Mira carries, what she knows, what the
// lighthouse needs. Every action flows through here so the renderer and the staged
// screenshot scenes both read the same truth.
import { GROUND_Y, HOTSPOTS, ITEMS, TASKS } from './config.js';
import { sfx } from './audio.js';

export const SCREENS = { TITLE: 'title', PLAY: 'play', END: 'end' };

export function freshState(seed = 1) {
  return {
    seed,
    screen: SCREENS.TITLE,
    time: 0,
    mira: { x: 220, targetX: 220, walking: false, face: 1, bob: 0 },
    // Puzzle flags, in story order.
    flags: { hasKey: false, metTomas: false, cellarOpen: false, hasOil: false, lampOiled: false, lit: false },
    inventory: [], // item ids in the order picked up: 'key', then 'oil'
    selected: null, // inventory item id the player is holding to use
    dialogue: null, // { speaker, lines: [], index } or null
    toast: null, // { text, until } one-line feedback above the scene
    hover: null, // hotspot id under the mouse
    hoverLabel: null,
    endStats: null, // { seconds } filled when the lamp is lit
    startedAt: 0,
  };
}

export function taskIndex(state) {
  if (!state.flags.hasKey) return 0;
  if (!state.flags.metTomas) return 1;
  if (!state.flags.lampOiled) return 2;
  return 3;
}

export function taskText(state) {
  const i = taskIndex(state);
  return i >= TASKS.length ? 'The lighthouse shines again!' : `Goal: ${TASKS[i]}`;
}

export function giveItem(state, id) {
  if (!state.inventory.includes(id)) state.inventory.push(id);
  if (id === 'key') state.flags.hasKey = true;
  if (id === 'oil') state.flags.hasOil = true;
}

export function showToast(state, text, seconds = 3) {
  state.toast = { text, until: state.time + seconds };
}

export function openDialogue(state, speaker, lines) {
  state.dialogue = { speaker, lines, index: 0 };
  sfx.talk();
}

export function advanceDialogue(state) {
  if (!state.dialogue) return false;
  state.dialogue.index += 1;
  if (state.dialogue.index >= state.dialogue.lines.length) {
    state.dialogue = null;
    return false;
  }
  sfx.talk();
  return true;
}

export function dialogueLine(state) {
  if (!state.dialogue) return null;
  return { speaker: state.dialogue.speaker, text: state.dialogue.lines[state.dialogue.index] };
}

// Walk Mira toward a hotspot, then run the interaction when she arrives.
export function walkTo(state, hotspot) {
  state.mira.targetX = hotspot.standX;
  state.mira.walking = true;
  state.mira.pending = hotspot.id;
}

export function updateWalk(state, dt) {
  const m = state.mira;
  if (!m.walking) return;
  const dx = m.targetX - m.x;
  const step = 260 * dt;
  if (Math.abs(dx) <= step) {
    m.x = m.targetX;
    m.walking = false;
    m.bob = 0;
    const pending = m.pending;
    m.pending = null;
    if (pending) interact(state, pending);
  } else {
    m.x += Math.sign(dx) * step;
    m.face = Math.sign(dx);
    const before = Math.floor(m.bob);
    m.bob += dt * 14;
    if (Math.floor(m.bob) !== before) sfx.step();
  }
}

// The heart of the adventure: what happens when Mira reaches a hotspot.
export function interact(state, id) {
  if (state.screen !== SCREENS.PLAY || state.dialogue) return;
  if (id === 'key') {
    if (state.flags.hasKey) {
      showToast(state, 'The hook is empty now. The key is in your satchel.');
      return;
    }
    giveItem(state, 'key');
    sfx.pickup();
    showToast(state, 'Picked up the brass key! It should open the cellar door.');
    return;
  }
  if (id === 'tomas') {
    state.flags.metTomas = true;
    if (state.flags.hasOil) {
      openDialogue(state, 'Old Tomas', [
        'You found the oil! Quick now — pour it into the lamp before full dark.',
      ]);
    } else if (state.flags.hasKey) {
      openDialogue(state, 'Old Tomas', [
        'Evening, Mira. The lamp is dry as a bone — no oil, no light.',
        'The oil can is in the cellar, child. That brass key will open it.',
        'Hurry. The boats are coming home, and they steer by our light.',
      ]);
    } else {
      openDialogue(state, 'Old Tomas', [
        'Evening, Mira. The lamp is dry as a bone — no oil, no light.',
        'The oil can is in the cellar by the cottage. Locked, mind you.',
        'There is a brass key hanging on the shed. Fetch it first.',
      ]);
    }
    return;
  }
  if (id === 'cellar') {
    if (state.flags.cellarOpen) {
      showToast(state, 'The cellar stands open. The oil can is already in your satchel.');
      return;
    }
    if (state.selected === 'key' || state.flags.hasKey) {
      state.flags.cellarOpen = true;
      state.selected = null;
      giveItem(state, 'oil');
      sfx.unlock();
      sfx.pickup();
      showToast(state, 'The key turns! Inside: the oil can, full to the brim.');
      return;
    }
    sfx.denied();
    showToast(state, 'Locked tight. It needs a key — maybe the one on the shed.');
    return;
  }
  if (id === 'lamp') {
    if (state.flags.lit) {
      showToast(state, 'The lamp burns bright. The cove is safe tonight.');
      return;
    }
    if (state.selected === 'oil' || (state.flags.hasOil && !state.flags.lampOiled)) {
      state.flags.lampOiled = true;
      state.selected = null;
      state.flags.lit = true;
      state.screen = SCREENS.END;
      state.endStats = { seconds: Math.round(state.time - state.startedAt) };
      sfx.win();
      return;
    }
    sfx.denied();
    showToast(state, 'The lamp is dry. It needs oil — the can from the cellar.');
    return;
  }
}

// Clicking a hotspot: if the player holds an inventory item, try to use it there;
// otherwise walk over and interact. Clicking empty ground just walks.
export function clickAt(state, x, y) {
  if (state.screen !== SCREENS.PLAY) return;
  if (state.dialogue) {
    advanceDialogue(state);
    return;
  }
  const hit = HOTSPOTS.find((h) => x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h);
  if (hit) {
    if (state.selected) {
      const item = state.selected;
      const usable = (item === 'key' && hit.id === 'cellar') || (item === 'oil' && hit.id === 'lamp');
      if (usable) {
        walkTo(state, hit);
        return;
      }
      showToast(state, `The ${ITEMS[item].name.toLowerCase()} does nothing here.`);
      state.selected = null;
      return;
    }
    walkTo(state, hit);
    return;
  }
  // Empty ground: walk there (only along the path band).
  if (y > 380 && y < 660) {
    state.mira.targetX = Math.max(60, Math.min(1220, x));
    state.mira.walking = true;
    state.mira.pending = null;
  }
}

export function hoverAt(state, x, y) {
  if (state.screen !== SCREENS.PLAY || state.dialogue) {
    state.hover = null;
    return;
  }
  const hit = HOTSPOTS.find((h) => x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h);
  state.hover = hit ? hit.id : null;
}

export function hotspotById(id) {
  return HOTSPOTS.find((h) => h.id === id);
}

export { GROUND_Y };
