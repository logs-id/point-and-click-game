// The painted cove, drawn fresh every frame on one canvas: dusk sky, sea, cottage,
// shed, lighthouse, the two characters, hotspot glows, dialogue box, inventory
// strip and the title / end overlays. Nothing is an image file — it is all paint.
import { COLORS, GROUND_Y, HOTSPOTS, ITEMS, VIEW } from './config.js';
import { SCREENS, dialogueLine, taskText } from './world.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawSky(ctx, sky, t) {
  const g = ctx.createLinearGradient(0, 0, 0, 420);
  g.addColorStop(0, COLORS.skyTop);
  g.addColorStop(0.55, COLORS.skyMid);
  g.addColorStop(1, COLORS.skyLow);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, 420);
  // Stars, twinkling gently.
  for (const s of sky.stars) {
    const a = 0.35 + 0.35 * Math.sin(t * 0.8 + s.tw);
    ctx.globalAlpha = Math.max(0.05, a);
    ctx.fillStyle = '#fff6d8';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, 6.283);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Low sun sinking into the sea.
  const sunY = 330 + Math.sin(t * 0.1) * 2;
  const sg = ctx.createRadialGradient(640, sunY, 10, 640, sunY, 130);
  sg.addColorStop(0, 'rgba(255, 214, 106, 0.95)');
  sg.addColorStop(0.4, 'rgba(255, 150, 70, 0.55)');
  sg.addColorStop(1, 'rgba(255, 150, 70, 0)');
  ctx.fillStyle = sg;
  ctx.fillRect(480, 180, 320, 260);
  ctx.fillStyle = '#ffd76a';
  ctx.beginPath();
  ctx.arc(640, sunY, 34, 0, 6.283);
  ctx.fill();
  // Two slow clouds.
  ctx.fillStyle = 'rgba(60, 30, 70, 0.55)';
  for (const [cx, cy, s] of [[180, 110, 1], [980, 80, 0.8]]) {
    const x = ((cx + t * 6 * s) % 1500) - 120;
    ctx.beginPath();
    ctx.ellipse(x, cy, 90 * s, 20 * s, 0, 0, 6.283);
    ctx.ellipse(x + 60 * s, cy + 8, 60 * s, 16 * s, 0, 0, 6.283);
    ctx.fill();
  }
}

function drawSea(ctx, t) {
  const g = ctx.createLinearGradient(0, 380, 0, 480);
  g.addColorStop(0, COLORS.sea);
  g.addColorStop(1, COLORS.seaDeep);
  ctx.fillStyle = g;
  ctx.fillRect(0, 380, VIEW.width, 100);
  // Sun glitter on the water.
  ctx.fillStyle = 'rgba(255, 190, 90, 0.35)';
  for (let i = 0; i < 9; i += 1) {
    const w = 30 + ((i * 37) % 70);
    const x = 600 + Math.sin(t * 0.7 + i * 1.7) * 26 + (i - 4) * 14;
    ctx.fillRect(x - w / 2, 396 + i * 8, w, 3);
  }
  // Wave lines.
  ctx.strokeStyle = 'rgba(180, 210, 240, 0.28)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 3; row += 1) {
    ctx.beginPath();
    for (let x = 0; x <= 1280; x += 32) {
      const y = 410 + row * 22 + Math.sin(x * 0.02 + t * 1.2 + row * 2) * 3;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
}

function drawGround(ctx) {
  const g = ctx.createLinearGradient(0, 480, 0, 720);
  g.addColorStop(0, COLORS.sand);
  g.addColorStop(1, COLORS.sandDark);
  ctx.fillStyle = g;
  ctx.fillRect(0, 480, VIEW.width, 240);
  // Path stones.
  ctx.fillStyle = 'rgba(90, 60, 30, 0.35)';
  for (let i = 0; i < 22; i += 1) {
    const x = 40 + i * 58 + ((i * 13) % 17);
    ctx.beginPath();
    ctx.ellipse(x, 600 + ((i * 29) % 3) * 18, 22, 7, 0, 0, 6.283);
    ctx.fill();
  }
  // Grass tufts along the path edge.
  ctx.strokeStyle = '#5d7a3a';
  ctx.lineWidth = 2;
  for (let i = 0; i < 26; i += 1) {
    const x = 30 + i * 49 + ((i * 31) % 11);
    ctx.beginPath();
    ctx.moveTo(x, 492);
    ctx.lineTo(x - 4, 478);
    ctx.moveTo(x + 4, 492);
    ctx.lineTo(x + 8, 480);
    ctx.stroke();
  }
}

function drawShed(ctx, state, t) {
  // Open-fronted shed, far left; the brass key hangs on a hook inside.
  ctx.fillStyle = COLORS.shed;
  ctx.fillRect(70, 400, 130, 130);
  ctx.fillStyle = '#54371f';
  ctx.beginPath();
  ctx.moveTo(55, 400);
  ctx.lineTo(135, 350);
  ctx.lineTo(215, 400);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2e1d10';
  ctx.fillRect(88, 420, 94, 110);
  if (!state.flags.hasKey) {
    // The key glints on its hook.
    const glint = 0.6 + 0.4 * Math.sin(t * 3);
    ctx.globalAlpha = glint;
    ctx.strokeStyle = '#ffd76a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(135, 452, 9, 0, 6.283);
    ctx.moveTo(135, 461);
    ctx.lineTo(135, 476);
    ctx.moveTo(135, 468);
    ctx.lineTo(141, 474);
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#ffd76a';
    ctx.beginPath();
    ctx.arc(135, 452, 3, 0, 6.283);
    ctx.fill();
  }
  // A coil of rope and a bucket beside the shed.
  ctx.strokeStyle = '#c9a06a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(210, 520, 12, 0, 6.283);
  ctx.stroke();
  ctx.fillStyle = '#7a5a34';
  ctx.fillRect(52, 512, 18, 18);
}

function drawCottage(ctx, state) {
  // Mira's cottage, centre-left, with the cellar hatch beside its door.
  ctx.fillStyle = COLORS.cottage;
  ctx.fillRect(300, 400, 170, 130);
  ctx.fillStyle = COLORS.cottageRoof;
  ctx.beginPath();
  ctx.moveTo(285, 402);
  ctx.lineTo(385, 340);
  ctx.lineTo(485, 402);
  ctx.closePath();
  ctx.fill();
  // Warm window.
  ctx.fillStyle = '#ffd76a';
  ctx.fillRect(322, 432, 34, 40);
  ctx.strokeStyle = '#5a3a22';
  ctx.lineWidth = 3;
  ctx.strokeRect(322, 432, 34, 40);
  ctx.beginPath();
  ctx.moveTo(339, 432);
  ctx.lineTo(339, 472);
  ctx.moveTo(322, 452);
  ctx.lineTo(356, 452);
  ctx.stroke();
  // Door.
  ctx.fillStyle = '#6b4a2f';
  ctx.fillRect(410, 440, 40, 90);
  ctx.fillStyle = '#ffd76a';
  ctx.beginPath();
  ctx.arc(444, 488, 3, 0, 6.283);
  ctx.fill();
  // Cellar hatch, low and wooden, with an iron ring.
  ctx.fillStyle = state.flags.cellarOpen ? '#3a2a18' : '#7a5a34';
  ctx.beginPath();
  ctx.moveTo(478, 530);
  ctx.lineTo(560, 530);
  ctx.lineTo(560, 560);
  ctx.lineTo(478, 560);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#4a3520';
  ctx.lineWidth = 2;
  for (let i = 1; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(478 + i * 20, 530);
    ctx.lineTo(478 + i * 20, 560);
    ctx.stroke();
  }
  if (!state.flags.cellarOpen) {
    ctx.strokeStyle = '#2e2e2e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(519, 545, 8, 0, 6.283);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#ffd76a';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.fillText('open', 500, 552);
  }
}

function drawLighthouse(ctx, state, t) {
  // The lighthouse on the headland, right. Its lamp glows once oiled.
  const x = 1060;
  ctx.fillStyle = '#5d4a35';
  ctx.beginPath();
  ctx.moveTo(1000, 560);
  ctx.lineTo(1060, 430);
  ctx.lineTo(1180, 430);
  ctx.lineTo(1240, 560);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = COLORS.tower;
  ctx.beginPath();
  ctx.moveTo(1062, 430);
  ctx.lineTo(1078, 170);
  ctx.lineTo(1162, 170);
  ctx.lineTo(1178, 430);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = COLORS.towerBand;
  ctx.fillRect(1070, 300, 100, 34);
  ctx.fillRect(1074, 210, 92, 26);
  // Gallery + lamp room.
  ctx.fillStyle = '#2e2e2e';
  ctx.fillRect(1058, 150, 124, 22);
  ctx.fillStyle = state.flags.lit ? '#ffe9a8' : '#3a4a5a';
  ctx.fillRect(1072, 118, 96, 34);
  ctx.strokeStyle = '#2e2e2e';
  ctx.lineWidth = 3;
  ctx.strokeRect(1072, 118, 96, 34);
  ctx.beginPath();
  ctx.moveTo(1062, 118);
  ctx.lineTo(1120, 92);
  ctx.lineTo(1178, 118);
  ctx.closePath();
  ctx.fillStyle = '#b8452f';
  ctx.fill();
  if (state.flags.lit) {
    // Glow and a sweeping beam.
    const beam = ctx.createLinearGradient(1072, 135, 300, 100);
    beam.addColorStop(0, 'rgba(255, 220, 110, 0.5)');
    beam.addColorStop(1, 'rgba(255, 220, 110, 0)');
    ctx.fillStyle = beam;
    const sweep = Math.sin(t * 0.6) * 0.5;
    ctx.beginPath();
    ctx.moveTo(1072, 135);
    ctx.lineTo(240, 60 + sweep * 90);
    ctx.lineTo(240, 200 + sweep * 90);
    ctx.closePath();
    ctx.fill();
    const glow = ctx.createRadialGradient(1120, 135, 8, 1120, 135, 110);
    glow.addColorStop(0, 'rgba(255, 220, 110, 0.75)');
    glow.addColorStop(1, 'rgba(255, 220, 110, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(1000, 15, 240, 240);
  }
  // Door at the tower foot.
  ctx.fillStyle = '#4a3520';
  ctx.fillRect(1104, 480, 32, 50);
}

function drawTomas(ctx, t) {
  // Old Tomas, seated on a barrel with his rod over the sea.
  const x = 610;
  const y = GROUND_Y;
  // Barrel.
  ctx.fillStyle = '#6b4a2f';
  ctx.fillRect(x - 26, y - 46, 52, 46);
  ctx.strokeStyle = '#4a3520';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - 26, y - 34);
  ctx.lineTo(x + 26, y - 34);
  ctx.moveTo(x - 26, y - 14);
  ctx.lineTo(x + 26, y - 14);
  ctx.stroke();
  // Body: blue coat, white beard, wide hat.
  ctx.fillStyle = '#2f4a6b';
  ctx.beginPath();
  ctx.moveTo(x - 18, y - 44);
  ctx.lineTo(x - 14, y - 96);
  ctx.lineTo(x + 16, y - 96);
  ctx.lineTo(x + 20, y - 44);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8e0d0';
  ctx.beginPath();
  ctx.arc(x + 2, y - 96, 13, 0, 6.283);
  ctx.fill();
  // Beard.
  ctx.fillStyle = '#f2ead8';
  ctx.beginPath();
  ctx.moveTo(x - 8, y - 90);
  ctx.lineTo(x + 12, y - 90);
  ctx.lineTo(x + 2, y - 66);
  ctx.closePath();
  ctx.fill();
  // Hat.
  ctx.fillStyle = '#8a6a3a';
  ctx.beginPath();
  ctx.ellipse(x + 2, y - 106, 22, 6, 0, 0, 6.283);
  ctx.fill();
  ctx.fillRect(x - 8, y - 122, 20, 16);
  // Fishing rod, dipping toward the sea.
  ctx.strokeStyle = '#5a3a22';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 16, y - 80);
  ctx.lineTo(x + 110, y - 150 + Math.sin(t * 0.9) * 4);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(240, 230, 200, 0.7)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x + 110, y - 150 + Math.sin(t * 0.9) * 4);
  ctx.lineTo(x + 118, y - 96);
  ctx.stroke();
}

function drawMira(ctx, state) {
  // Mira, the lantern keeper: teal dress, red scarf, dark hair in a bun.
  const m = state.mira;
  const x = m.x;
  const bob = m.walking ? Math.abs(Math.sin(m.bob)) * 4 : 0;
  const y = GROUND_Y - bob;
  // Legs (walking swing).
  const swing = m.walking ? Math.sin(m.bob) * 7 : 0;
  ctx.strokeStyle = '#3a2a1e';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x, y - 34);
  ctx.lineTo(x - 6 + swing, y);
  ctx.moveTo(x, y - 34);
  ctx.lineTo(x + 6 - swing, y);
  ctx.stroke();
  // Dress.
  ctx.fillStyle = '#2f7a6b';
  ctx.beginPath();
  ctx.moveTo(x - 12, y - 34);
  ctx.lineTo(x - 9, y - 78);
  ctx.lineTo(x + 9, y - 78);
  ctx.lineTo(x + 12, y - 34);
  ctx.closePath();
  ctx.fill();
  // Arms.
  ctx.strokeStyle = '#2f7a6b';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x - 8, y - 72);
  ctx.lineTo(x - 16, y - 52 + swing * 0.4);
  ctx.moveTo(x + 8, y - 72);
  ctx.lineTo(x + 16, y - 52 - swing * 0.4);
  ctx.stroke();
  // Head + hair + scarf.
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath();
  ctx.arc(x, y - 88, 11, 0, 6.283);
  ctx.fill();
  ctx.fillStyle = '#3a2a22';
  ctx.beginPath();
  ctx.arc(x, y - 92, 11, Math.PI, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x + 2, y - 102, 5, 0, 6.283);
  ctx.fill();
  // Red scarf, fluttering behind her.
  ctx.fillStyle = '#c0392b';
  ctx.beginPath();
  ctx.moveTo(x - 6, y - 80);
  ctx.lineTo(x - 26 - m.face * 6, y - 74 + Math.sin(state.time * 3) * 2);
  ctx.lineTo(x - 6, y - 72);
  ctx.closePath();
  ctx.fill();
  // The lamp she carries, unlit until the end.
  ctx.fillStyle = '#ffd76a';
  ctx.beginPath();
  ctx.arc(x + 18, y - 48, 4, 0, 6.283);
  ctx.fill();
}

function drawHotspotMarks(ctx, state, t) {
  // A soft golden shimmer on the hotspots the player has not finished with,
  // plus a bright ring on the one under the mouse.
  for (const h of HOTSPOTS) {
    const done =
      (h.id === 'key' && state.flags.hasKey) ||
      (h.id === 'cellar' && state.flags.cellarOpen) ||
      (h.id === 'lamp' && state.flags.lit);
    if (done) continue;
    const pulse = 0.45 + 0.3 * Math.sin(t * 2.4 + h.x);
    ctx.globalAlpha = pulse;
    ctx.strokeStyle = COLORS.hot;
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 6]);
    ctx.strokeRect(h.x - 4, h.y - 4, h.w + 8, h.h + 8);
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;
    if (state.hover === h.id) {
      ctx.strokeStyle = '#fff2c0';
      ctx.lineWidth = 3;
      ctx.strokeRect(h.x - 6, h.y - 6, h.w + 12, h.h + 12);
    }
  }
  // Hover label near the cursor.
  if (state.hover && state.hoverLabel) {
    const h = HOTSPOTS.find((hh) => hh.id === state.hover);
    ctx.font = 'bold 15px Georgia, serif';
    const w = ctx.measureText(h.label).width + 20;
    const x = Math.min(1240 - w, Math.max(20, state.hoverLabel.x + 14));
    const y = Math.max(20, state.hoverLabel.y - 34);
    ctx.fillStyle = COLORS.panel;
    roundRect(ctx, x, y, w, 26, 6);
    ctx.fill();
    ctx.strokeStyle = COLORS.panelEdge;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = COLORS.text;
    ctx.fillText(h.label, x + 10, y + 18);
  }
}

function drawDialogue(ctx, state) {
  const line = dialogueLine(state);
  if (!line) return;
  // Low box, below the walking line, so both characters stay fully visible.
  const box = { x: 300, y: 596, w: 680, h: 96 };
  ctx.fillStyle = COLORS.panel;
  roundRect(ctx, box.x, box.y, box.w, box.h, 12);
  ctx.fill();
  ctx.strokeStyle = COLORS.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = COLORS.hot;
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText(line.speaker, box.x + 20, box.y + 28);
  ctx.fillStyle = COLORS.text;
  ctx.font = '17px Georgia, serif';
  wrapText(ctx, line.text, box.x + 20, box.y + 54, box.w - 40, 23);
  ctx.fillStyle = COLORS.textDim;
  ctx.font = 'italic 13px Georgia, serif';
  ctx.fillText('click to continue…', box.x + box.w - 130, box.y + box.h - 10);
}

function wrapText(ctx, text, x, y, maxW, lh) {
  const words = text.split(' ');
  let line = '';
  let cy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, cy);
      line = word;
      cy += lh;
    } else {
      line = test;
    }
  }
  ctx.fillText(line, x, cy);
}

function drawToast(ctx, state) {
  if (!state.toast || state.time > state.toast.until) return;
  ctx.font = 'bold 16px Georgia, serif';
  const w = ctx.measureText(state.toast.text).width + 28;
  const x = (VIEW.width - w) / 2;
  ctx.fillStyle = COLORS.panel;
  roundRect(ctx, x, 84, w, 34, 8);
  ctx.fill();
  ctx.strokeStyle = COLORS.panelEdge;
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = COLORS.text;
  ctx.fillText(state.toast.text, x + 14, 106);
}

function drawHud(ctx, state) {
  // Title and objective.
  ctx.fillStyle = 'rgba(24, 16, 10, 0.72)';
  roundRect(ctx, 16, 12, 560, 56, 10);
  ctx.fill();
  ctx.fillStyle = COLORS.hot;
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText("The Lantern Keeper's Door", 30, 36);
  ctx.fillStyle = COLORS.text;
  ctx.font = '15px Georgia, serif';
  ctx.fillText(taskText(state), 30, 58);
  // Inventory strip, bottom left: two slots, filled as Mira collects.
  ctx.fillStyle = 'rgba(24, 16, 10, 0.72)';
  roundRect(ctx, 16, 640, 260, 66, 10);
  ctx.fill();
  ctx.fillStyle = COLORS.textDim;
  ctx.font = 'bold 12px Georgia, serif';
  ctx.fillText('SATCHEL', 28, 658);
  const slots = ['key', 'oil'];
  slots.forEach((id, i) => {
    const sx = 28 + i * 118;
    const sy = 664;
    ctx.fillStyle = state.selected === id ? 'rgba(255, 215, 106, 0.35)' : 'rgba(255, 255, 255, 0.08)';
    roundRect(ctx, sx, sy, 106, 34, 6);
    ctx.fill();
    ctx.strokeStyle = state.selected === id ? COLORS.hot : 'rgba(255,255,255,0.25)';
    ctx.lineWidth = state.selected === id ? 2 : 1;
    ctx.stroke();
    if (state.inventory.includes(id)) {
      // Small painted icon: a key, or an oil can.
      ctx.strokeStyle = COLORS.hot;
      ctx.fillStyle = COLORS.hot;
      ctx.lineWidth = 2;
      if (id === 'key') {
        ctx.beginPath();
        ctx.arc(sx + 16, sy + 17, 5, 0, 6.283);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(sx + 21, sy + 17);
        ctx.lineTo(sx + 30, sy + 17);
        ctx.moveTo(sx + 27, sy + 17);
        ctx.lineTo(sx + 27, sy + 22);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.rect(sx + 8, sy + 12, 16, 14);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(sx + 24, sy + 14);
        ctx.lineTo(sx + 30, sy + 10);
        ctx.stroke();
      }
      ctx.fillStyle = COLORS.text;
      ctx.font = 'bold 14px Georgia, serif';
      ctx.fillText(id === 'key' ? 'Brass key' : 'Oil can', sx + 36, sy + 22);
    } else {
      ctx.fillStyle = 'rgba(255,255,255,0.3)';
      ctx.font = '13px Georgia, serif';
      ctx.fillText('— empty —', sx + 14, sy + 22);
    }
  });
  // Hint line, bottom right — hidden while a dialogue is open, so the two
  // never print on top of each other.
  if (!state.dialogue) {
    ctx.fillStyle = 'rgba(24, 16, 10, 0.6)';
    ctx.font = '13px Georgia, serif';
    ctx.fillText('Click to walk · click a glowing thing to use it · 1/2 pick a satchel item · M mute', 560, 694);
  }
}

function drawTitle(ctx, state, t) {
  ctx.fillStyle = 'rgba(20, 12, 30, 0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = COLORS.hot;
  ctx.font = 'bold 54px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText("The Lantern Keeper's Door", 640, 250);
  ctx.fillStyle = COLORS.text;
  ctx.font = '20px Georgia, serif';
  ctx.fillText('Dusk is falling on the cove. Light the lighthouse before full dark.', 640, 300);
  ctx.font = '17px Georgia, serif';
  ctx.fillText('Click to walk. Click glowing things to use them. Talk to Old Tomas.', 640, 336);
  const pulse = 0.6 + 0.4 * Math.sin(t * 3);
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#fff2c0';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText('— click anywhere to begin —', 640, 420);
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
}

function drawEnd(ctx, state) {
  ctx.fillStyle = 'rgba(20, 12, 30, 0.6)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.hot;
  ctx.font = 'bold 52px Georgia, serif';
  ctx.fillText('The lighthouse shines again!', 640, 280);
  ctx.fillStyle = COLORS.text;
  ctx.font = '20px Georgia, serif';
  ctx.fillText('The boats steer home by your light. The cove is safe tonight.', 640, 326);
  if (state.endStats) {
    ctx.font = '17px Georgia, serif';
    ctx.fillText(`Finished in ${state.endStats.seconds} seconds · both puzzles solved`, 640, 362);
  }
  ctx.fillStyle = '#c0392b';
  roundRect(ctx, 540, 400, 200, 56, 12);
  ctx.fill();
  ctx.strokeStyle = COLORS.hot;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#fff2c0';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText('PLAY AGAIN', 640, 436);
  ctx.fillStyle = COLORS.textDim;
  ctx.font = '15px Georgia, serif';
  ctx.fillText('press R or click the button', 640, 480);
  ctx.textAlign = 'left';
}

// Fireflies drifting over the path at dusk.
function drawFireflies(ctx, sky, t) {
  for (const f of sky.fireflies) {
    const a = 0.25 + 0.55 * Math.abs(Math.sin(t * f.sp + f.ph));
    ctx.globalAlpha = a;
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.arc(f.x + Math.sin(t * 0.5 + f.ph) * 12, f.y + Math.cos(t * 0.4 + f.ph) * 8, 2.2, 0, 6.283);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

export function render(ctx, state, sky) {
  const t = state.time;
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  drawSky(ctx, sky, t);
  drawSea(ctx, t);
  drawGround(ctx);
  drawShed(ctx, state, t);
  drawCottage(ctx, state);
  drawLighthouse(ctx, state, t);
  drawTomas(ctx, t);
  drawMira(ctx, state);
  drawFireflies(ctx, sky, t);
  drawHotspotMarks(ctx, state, t);
  if (state.screen === SCREENS.PLAY) {
    drawHud(ctx, state);
    drawToast(ctx, state);
    drawDialogue(ctx, state);
  }
  if (state.screen === SCREENS.TITLE) {
    drawHud(ctx, state);
    drawTitle(ctx, state, t);
  }
  if (state.screen === SCREENS.END) {
    drawHud(ctx, state);
    drawEnd(ctx, state);
  }
}
