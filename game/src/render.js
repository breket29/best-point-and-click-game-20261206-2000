// Gull Rock Light — renderer: paints the lighthouse room, its people and its HUD.
// One job: what the player sees. Every shape is drawn here from the palette in
// config.js and the facts in state.js; nothing here decides what happens next.
import { FLOOR_Y, HOTSPOTS, INVENTORY_SLOTS, PALETTE, VIEW_HEIGHT, VIEW_WIDTH } from './config.js';
import { ITEMS, isUsed } from './inventory.js';

const RAIN = [];
for (let i = 0; i < 26; i += 1) {
  RAIN.push({ x: 500 + ((i * 53) % 220), y: 110 + ((i * 37) % 150), len: 14 + (i % 3) * 5 });
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(test).width > maxWidth && line !== '') {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line !== '') lines.push(line);
  return lines;
}

function drawRoom(ctx, state) {
  // Plaster wall and wainscot.
  const wall = ctx.createLinearGradient(0, 0, 0, FLOOR_Y);
  wall.addColorStop(0, PALETTE.wallTop);
  wall.addColorStop(1, PALETTE.wallBottom);
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, VIEW_WIDTH, FLOOR_Y);
  ctx.fillStyle = PALETTE.wainscot;
  ctx.fillRect(0, 470, VIEW_WIDTH, 96);
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(0, 470, VIEW_WIDTH, 4);
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.fillRect(0, 474, VIEW_WIDTH, 2);
  // Wooden floor.
  for (let i = 0; i < 6; i += 1) {
    ctx.fillStyle = i % 2 === 0 ? PALETTE.floorA : PALETTE.floorB;
    ctx.fillRect(0, FLOOR_Y + i * 26, VIEW_WIDTH, 26);
  }
  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  for (let i = 1; i < 6; i += 1) ctx.fillRect(0, FLOOR_Y + i * 26, VIEW_WIDTH, 2);
  // Rug under the lamp's light.
  ctx.fillStyle = PALETTE.rug;
  ctx.beginPath();
  ctx.ellipse(640, 612, 240, 34, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.rugTrim;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(640, 612, 218, 26, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(640, 612, 120, 14, 0, 0, Math.PI * 2);
  ctx.stroke();
  // Framed tide chart on the wall, right of the window.
  ctx.fillStyle = '#3a2c20';
  ctx.fillRect(760, 120, 120, 150);
  ctx.fillStyle = PALETTE.parchment;
  ctx.fillRect(768, 128, 104, 134);
  ctx.strokeStyle = '#5a7a9a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(778, 240);
  ctx.bezierCurveTo(800, 200, 820, 250, 842, 205);
  ctx.bezierCurveTo(852, 190, 860, 210, 864, 200);
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('TIDE CHART', 786, 152);
  ctx.font = '11px Georgia, serif';
  ctx.fillText('Gull Rock Bay', 788, 252);
  // A shelf with jars, left of the window.
  ctx.fillStyle = '#4c382c';
  ctx.fillRect(330, 330, 130, 10);
  ctx.fillStyle = '#7a8a6a';
  ctx.beginPath();
  ctx.ellipse(360, 322, 14, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#9a7a4a';
  ctx.beginPath();
  ctx.ellipse(400, 322, 14, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#6a5a7a';
  ctx.beginPath();
  ctx.ellipse(440, 322, 14, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  void state;
}

function drawWindow(ctx, state) {
  const cx = 582;
  const cy = 194;
  const r = 105;
  // Dusk sky and sea through the round window.
  const sky = ctx.createLinearGradient(0, cy - r, 0, cy + r);
  sky.addColorStop(0, PALETTE.skyDusk);
  sky.addColorStop(0.7, PALETTE.skyHorizon);
  sky.addColorStop(1, PALETTE.sea);
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = sky;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  // Low sun, half sunk.
  ctx.fillStyle = '#e8a34a';
  ctx.beginPath();
  ctx.arc(cx + 52, cy + 34, 22, 0, Math.PI * 2);
  ctx.fill();
  // Sea with a ship waiting for the light.
  ctx.fillStyle = PALETTE.sea;
  ctx.fillRect(cx - r, cy + 48, r * 2, r);
  ctx.fillStyle = '#1c2836';
  ctx.beginPath();
  ctx.moveTo(cx - 58, cy + 62);
  ctx.lineTo(cx - 6, cy + 62);
  ctx.lineTo(cx - 16, cy + 76);
  ctx.lineTo(cx - 48, cy + 76);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(cx - 34, cy + 34, 4, 30);
  ctx.fillStyle = '#ffd97a';
  ctx.beginPath();
  ctx.arc(cx - 32, cy + 30, 3, 0, Math.PI * 2);
  ctx.fill();
  // Rain streaks.
  ctx.strokeStyle = 'rgba(200,220,255,0.5)';
  ctx.lineWidth = 2;
  for (const drop of RAIN) {
    const slide = (state.time * 260 + drop.y) % 170;
    ctx.beginPath();
    ctx.moveTo(drop.x, cy - r + slide);
    ctx.lineTo(drop.x - 4, cy - r + slide + drop.len);
    ctx.stroke();
  }
  ctx.restore();
  // Brass frame and crossbars.
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(cx - r, cy);
  ctx.lineTo(cx + r, cy);
  ctx.moveTo(cx, cy - r);
  ctx.lineTo(cx, cy + r);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brassDark;
  ctx.beginPath();
  ctx.arc(cx, cy, 8, 0, Math.PI * 2);
  ctx.fill();
}

function drawLamp(ctx, state) {
  const lit = state.flags.lit;
  const oiled = state.flags.oiled;
  const x = 1041;
  // Warm glow spilling over the room when lit.
  if (lit) {
    const glow = ctx.createRadialGradient(x, 260, 20, x, 260, 560);
    glow.addColorStop(0, 'rgba(255,217,122,0.55)');
    glow.addColorStop(1, 'rgba(255,217,122,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  }
  // Brass stand and base.
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(x - 58, 480, 116, 16);
  ctx.fillRect(x - 46, 452, 92, 30);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(x - 10, 330, 20, 126);
  ctx.beginPath();
  ctx.moveTo(x - 34, 340);
  ctx.lineTo(x + 34, 340);
  ctx.lineTo(x + 22, 300);
  ctx.lineTo(x - 22, 300);
  ctx.closePath();
  ctx.fill();
  // Glass lens: dark, glossy when oiled, blazing when lit.
  const lens = ctx.createLinearGradient(x - 52, 190, x + 52, 190);
  if (lit) {
    lens.addColorStop(0, '#fff3c4');
    lens.addColorStop(0.5, '#ffd94a');
    lens.addColorStop(1, '#ffb52e');
  } else if (oiled) {
    lens.addColorStop(0, '#5a7086');
    lens.addColorStop(0.5, '#7a94a8');
    lens.addColorStop(1, '#3a4a5e');
  } else {
    lens.addColorStop(0, PALETTE.glassDark);
    lens.addColorStop(0.5, '#4a5e74');
    lens.addColorStop(1, '#2c3a4a');
  }
  ctx.fillStyle = lens;
  ctx.beginPath();
  ctx.ellipse(x, 246, 54, 58, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.ellipse(x, 246, 54, 58, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x - 30, 214);
  ctx.lineTo(x - 8, 206);
  ctx.stroke();
  // Cap and finial.
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.moveTo(x - 40, 192);
  ctx.lineTo(x + 40, 192);
  ctx.lineTo(x + 24, 168);
  ctx.lineTo(x - 24, 168);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.brassDark;
  ctx.beginPath();
  ctx.arc(x, 160, 8, 0, Math.PI * 2);
  ctx.fill();
  // Golden light rays beaming from the lamp across the room when lit.
  // Five wide wedges fan left from the lens, over the window and Maren's
  // chair and out to the far wall, with a bright core in each — the light
  // the ships will see. Drawn with 'lighter' so they wash gold over the
  // room instead of painting over it.
  if (lit) {
    const shimmer = 1 + Math.sin(state.time * 1.6) * 0.06;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 5; i += 1) {
      const a = Math.PI - 0.62 + i * 0.31;
      const reach = 1020 * shimmer;
      const ox = x - 44;
      const oy = 246;
      const dx = Math.cos(a);
      const dy = Math.sin(a);
      const ex = ox + dx * reach;
      const ey = oy + dy * reach;
      const px = -dy;
      const py = dx;
      const half = 38;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,214,110,0.09)' : 'rgba(255,214,110,0.05)';
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      ctx.lineTo(ex + px * half, ey + py * half);
      ctx.lineTo(ex - px * half, ey - py * half);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,232,150,0.35)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      ctx.lineTo(ex, ey);
      ctx.stroke();
    }
    ctx.restore();
  }
}

function drawMaren(ctx, state) {
  const bob = Math.sin(state.time * 1.4) * 2;
  const x = 190;
  const y = 470 + bob;
  // Rocking chair.
  ctx.strokeStyle = '#4c382c';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(x - 62, y + 96);
  ctx.quadraticCurveTo(x, y + 116, x + 62, y + 96);
  ctx.stroke();
  ctx.fillStyle = '#5a4632';
  ctx.fillRect(x - 58, y - 60, 10, 130);
  ctx.fillRect(x + 48, y - 60, 10, 130);
  ctx.fillRect(x - 58, y - 66, 116, 12);
  // Maren: shawl, skirt, head with grey bun.
  ctx.fillStyle = PALETTE.marenShawl;
  ctx.beginPath();
  ctx.moveTo(x - 44, y + 96);
  ctx.quadraticCurveTo(x - 52, y - 10, x, y - 22);
  ctx.quadraticCurveTo(x + 52, y - 10, x + 44, y + 96);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#3a2c4a';
  ctx.beginPath();
  ctx.ellipse(x, y + 96, 52, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.pipSkin;
  ctx.beginPath();
  ctx.arc(x, y - 44, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#cfcfcf';
  ctx.beginPath();
  ctx.arc(x, y - 62, 20, Math.PI, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x + 18, y - 66, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2e2118';
  ctx.beginPath();
  ctx.arc(x - 8, y - 46, 2.5, 0, Math.PI * 2);
  ctx.arc(x + 8, y - 46, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2e2118';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y - 36, 7, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  // Her hand rests on a walking stick.
  ctx.strokeStyle = '#6b4c31';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x + 46, y + 10);
  ctx.lineTo(x + 58, y + 92);
  ctx.stroke();
}

function drawPip(ctx, state) {
  const walking = state.walking;
  const swing = walking ? Math.sin(state.time * 11) * 7 : 0;
  const bob = walking ? Math.abs(Math.sin(state.time * 11)) * 3 : 0;
  const x = state.pipX;
  const y = FLOOR_Y - bob;
  const dir = state.facing;
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(x, FLOOR_Y + 4, 26, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // Legs.
  ctx.strokeStyle = '#2c2c34';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(x - 4, y - 34);
  ctx.lineTo(x - 6 + swing, y);
  ctx.moveTo(x + 6, y - 34);
  ctx.lineTo(x + 8 - swing, y);
  ctx.stroke();
  // Coat.
  ctx.fillStyle = PALETTE.pipCoat;
  ctx.beginPath();
  ctx.moveTo(x - 16, y - 34);
  ctx.quadraticCurveTo(x - 20, y - 78, x, y - 82);
  ctx.quadraticCurveTo(x + 20, y - 78, x + 16, y - 34);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.gold;
  ctx.fillRect(x - 16, y - 40, 32, 4);
  // Head and cap.
  ctx.fillStyle = PALETTE.pipSkin;
  ctx.beginPath();
  ctx.arc(x, y - 96, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#274d4d';
  ctx.beginPath();
  ctx.arc(x, y - 100, 15, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(x - 15 + (dir > 0 ? 8 : -8), y - 102, 22, 5);
  ctx.fillStyle = '#2e2118';
  ctx.beginPath();
  ctx.arc(x + dir * 5, y - 97, 2, 0, Math.PI * 2);
  ctx.fill();
  // Arm pointing toward what he is facing.
  ctx.strokeStyle = PALETTE.pipCoat;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x + dir * 12, y - 70);
  ctx.lineTo(x + dir * 24, y - 56);
  ctx.stroke();
}

function drawHotspotGlow(ctx, state) {
  const hover = state.hover;
  if (!hover) return;
  const box = HOTSPOTS[hover];
  if (!box) return;
  const pulse = 0.6 + Math.sin(state.time * 4) * 0.25;
  ctx.save();
  ctx.strokeStyle = `rgba(232,178,63,${pulse})`;
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 8]);
  roundRect(ctx, box.x - 6, box.y - 6, box.w + 12, box.h + 12, 18);
  ctx.stroke();
  ctx.restore();
  // Floating verb label by the cursor.
  const label = hoverLabel(state);
  if (label && state.mouseX > 0) {
    ctx.font = 'bold 15px Georgia, serif';
    const w = ctx.measureText(label).width + 24;
    const lx = Math.min(Math.max(8, state.mouseX + 16), VIEW_WIDTH - w - 8);
    const ly = Math.min(Math.max(52, state.mouseY - 34), VIEW_HEIGHT - 40);
    ctx.fillStyle = 'rgba(30,20,12,0.92)';
    roundRect(ctx, lx, ly, w, 28, 8);
    ctx.fill();
    ctx.fillStyle = '#ffd97a';
    ctx.fillText(label, lx + 12, ly + 19);
  }
}

export function hoverLabel(state) {
  const hover = state.hover;
  if (hover === 'maren') return 'Talk to Maren';
  if (hover === 'window') return 'Look out the window';
  if (hover === 'lamp') {
    if (state.selected === 'oil') return state.flags.oiled ? 'The wick is already oiled' : 'Oil the lamp';
    if (state.selected === 'flint') return state.flags.oiled ? 'Strike the flint — light the lamp!' : 'Strike the flint';
    return 'Examine the lamp';
  }
  return null;
}

function drawTitleBar(ctx, state) {
  ctx.fillStyle = 'rgba(20,14,10,0.85)';
  ctx.fillRect(0, 0, VIEW_WIDTH, 44);
  ctx.fillStyle = '#e8b23f';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText('GULL ROCK LIGHT', 24, 30);
  ctx.fillStyle = '#f2e3c2';
  ctx.font = '15px Georgia, serif';
  const goal = state.won ? 'The light is back — the ships are safe.' : 'Relight the lamp before the ships pass.';
  ctx.fillText(goal, 560, 29);
}

function drawDialogue(ctx, state) {
  ctx.fillStyle = PALETTE.parchment;
  roundRect(ctx, 40, 596, 1200, 64, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.parchmentEdge;
  ctx.lineWidth = 3;
  roundRect(ctx, 40, 596, 1200, 64, 10);
  ctx.stroke();
  ctx.fillStyle = '#7a3b2e';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.fillText(`${state.dialogue.speaker.toUpperCase()}`, 60, 620);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '19px Georgia, serif';
  const lines = wrapText(ctx, state.dialogue.text, 1150);
  lines.slice(0, 2).forEach((line, i) => ctx.fillText(line, 60, 644 + i * 20));
}

function drawOilCanIcon(ctx, x, y, used) {
  ctx.save();
  if (used) ctx.globalAlpha = 0.45;
  ctx.fillStyle = PALETTE.brass;
  roundRect(ctx, x, y + 6, 22, 20, 4);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 22, y + 10);
  ctx.lineTo(x + 32, y + 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + 2, y + 16, 7, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawFlintIcon(ctx, x, y) {
  ctx.fillStyle = '#8a8f96';
  ctx.beginPath();
  ctx.moveTo(x, y + 22);
  ctx.lineTo(x + 12, y + 4);
  ctx.lineTo(x + 26, y + 12);
  ctx.lineTo(x + 20, y + 28);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#c9ccd2';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + 4, y + 8);
  ctx.lineTo(x + 30, y + 26);
  ctx.stroke();
}

function drawInventory(ctx, state) {
  ctx.fillStyle = 'rgba(20,14,10,0.9)';
  ctx.fillRect(0, 668, VIEW_WIDTH, 52);
  ctx.fillStyle = '#e8b23f';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.fillText('SATCHEL', 24, 699);
  for (const slot of INVENTORY_SLOTS) {
    const item = ITEMS.find((entry) => entry.id === slot.id);
    const selected = state.selected === slot.id;
    const used = isUsed(state, slot.id);
    ctx.fillStyle = selected ? '#3a2c14' : '#241a10';
    roundRect(ctx, slot.x, slot.y, slot.w, slot.h, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.gold : '#6b5a3c';
    ctx.lineWidth = selected ? 3 : 2;
    roundRect(ctx, slot.x, slot.y, slot.w, slot.h, 8);
    ctx.stroke();
    if (slot.id === 'oil') drawOilCanIcon(ctx, slot.x + 12, slot.y + 8, used);
    else drawFlintIcon(ctx, slot.x + 12, slot.y + 6);
    ctx.fillStyle = used ? '#8a7a5c' : '#f2e3c2';
    ctx.font = 'bold 14px Georgia, serif';
    ctx.fillText(item.name + (used ? ' (empty)' : ''), slot.x + 52, slot.y + 18);
    ctx.fillStyle = '#b09a72';
    ctx.font = '12px Georgia, serif';
    ctx.fillText(item.detail, slot.x + 52, slot.y + 34);
  }
  ctx.fillStyle = '#b09a72';
  ctx.font = '13px Georgia, serif';
  ctx.fillText('Click an object to hold it, then click the lamp. Keys 1 / 2 select, Esc puts it away.', 830, 699);
}

function drawWinBanner(ctx, state) {
  if (!state.won) return;
  ctx.fillStyle = 'rgba(20,14,10,0.8)';
  roundRect(ctx, 380, 56, 520, 56, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 2;
  roundRect(ctx, 380, 56, 520, 56, 12);
  ctx.stroke();
  ctx.fillStyle = '#ffd97a';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText('✦ The light is back! ✦', 470, 80);
  ctx.fillStyle = '#f2e3c2';
  ctx.font = '14px Georgia, serif';
  ctx.fillText('Press R to play again', 540, 102);
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  function draw(state) {
    ctx.clearRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
    drawRoom(ctx, state);
    drawWindow(ctx, state);
    drawMaren(ctx, state);
    drawLamp(ctx, state);
    drawPip(ctx, state);
    drawHotspotGlow(ctx, state);
    drawTitleBar(ctx, state);
    drawDialogue(ctx, state);
    drawInventory(ctx, state);
    drawWinBanner(ctx, state);
  }
  return { draw };
}
