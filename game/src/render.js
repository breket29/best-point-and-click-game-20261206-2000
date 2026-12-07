// Breakwater Light — everything the eye sees: three painted scenes, Wren,
// Tobin and the sailor, the dialogue box, the inventory strip and the win
// banner. All art is drawn at run time on one canvas; no image ever loads.
import { VIEW, FLOOR_Y, PALETTE, SCENE_TITLE, OBJECTIVE } from './config.js';
import { ITEM_DEFS } from './state.js';
import { visibleHotspots } from './puzzles.js';
import { STRIP } from './inventory.js';

const P = PALETTE;

function rr(ctx, x, y, w, h, r) {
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
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export function drawGame(ctx, state, input, now) {
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  if (state.scene === 'cottage') drawCottage(ctx, state, now);
  else if (state.scene === 'cliff') drawCliff(ctx, state, now);
  else drawLampRoom(ctx, state, now);
  drawWren(ctx, state, now);
  drawHotspotMarks(ctx, state, input);
  drawHud(ctx, state, input, now);
}

function drawWren(ctx, state, now) {
  const x = state.playerX;
  const y = FLOOR_Y;
  const bob = state.walking ? Math.sin(now / 90) * 3 : Math.sin(now / 700) * 1.2;
  const legSwing = state.walking ? Math.sin(now / 90) * 8 : 0;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(state.facing, 1);
  // shadow
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 26, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // cloak
  ctx.fillStyle = P.cloak;
  ctx.beginPath();
  ctx.moveTo(-16, -58);
  ctx.quadraticCurveTo(-20, -10, -14, 0);
  ctx.lineTo(14, 0);
  ctx.quadraticCurveTo(20, -10, 16, -58);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = P.cloakDark;
  ctx.fillRect(-16, -58, 32, 8);
  // legs
  ctx.fillStyle = '#241a12';
  ctx.fillRect(-10 + legSwing * 0.4, -8, 7, 9);
  ctx.fillRect(3 - legSwing * 0.4, -8, 7, 9);
  // head + hair + hood
  ctx.fillStyle = P.skin;
  ctx.beginPath();
  ctx.arc(0, -70, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = P.hair;
  ctx.beginPath();
  ctx.arc(0, -74, 13, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-13, -76, 5, 16);
  // satchel
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(10, -42, 12, 14);
  ctx.restore();
}

function drawTobin(ctx, x, y, asleep, now) {
  ctx.save();
  ctx.translate(x, y);
  // armchair
  ctx.fillStyle = '#5a2e1e';
  rr(ctx, -52, -96, 104, 100, 14);
  ctx.fill();
  ctx.fillStyle = '#7a3f28';
  rr(ctx, -44, -88, 88, 60, 10);
  ctx.fill();
  // body
  ctx.fillStyle = '#4a3a52';
  ctx.beginPath();
  ctx.moveTo(-30, -40);
  ctx.quadraticCurveTo(-34, -84, 0, -86);
  ctx.quadraticCurveTo(34, -84, 30, -40);
  ctx.closePath();
  ctx.fill();
  // head + white beard + cap
  ctx.fillStyle = P.skin;
  ctx.beginPath();
  ctx.arc(0, -102, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8e4da';
  ctx.beginPath();
  ctx.moveTo(-14, -96);
  ctx.quadraticCurveTo(0, -62, 14, -96);
  ctx.quadraticCurveTo(0, -88, -14, -96);
  ctx.fill();
  ctx.fillStyle = '#2e4a2e';
  ctx.beginPath();
  ctx.arc(0, -114, 17, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-17, -116, 34, 5);
  // closed eyes when asleep
  ctx.strokeStyle = '#241a12';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-10, -104);
  ctx.lineTo(-4, -104);
  ctx.moveTo(4, -104);
  ctx.lineTo(10, -104);
  ctx.stroke();
  if (asleep) {
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText('z', 24, -128 - Math.sin(now / 500) * 3);
    ctx.fillText('z', 32, -140 - Math.sin(now / 500 + 1) * 3);
  }
  ctx.restore();
}

function drawSailor(ctx, x, y, helped, now) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 30, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // hunched body
  ctx.fillStyle = '#5a4a35';
  ctx.beginPath();
  ctx.moveTo(-24, 0);
  ctx.quadraticCurveTo(-28, -52, 0, -56);
  ctx.quadraticCurveTo(28, -52, 24, 0);
  ctx.closePath();
  ctx.fill();
  // head + hat
  ctx.fillStyle = P.skin;
  ctx.beginPath();
  ctx.arc(0, -66, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2e1e';
  ctx.beginPath();
  ctx.arc(0, -74, 14, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-20, -76, 40, 5);
  // blanket over shoulders when helped
  if (helped) {
    ctx.fillStyle = '#a33d2e';
    ctx.beginPath();
    ctx.moveTo(-26, -50);
    ctx.quadraticCurveTo(0, -62, 26, -50);
    ctx.lineTo(20, -30);
    ctx.quadraticCurveTo(0, -38, -20, -30);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawCottage(ctx, state, now) {
  const flick = Math.sin(now / 130) * 0.5 + Math.sin(now / 47) * 0.5;
  // walls + floor
  const wall = ctx.createLinearGradient(0, 0, 0, 560);
  wall.addColorStop(0, P.cottageWall);
  wall.addColorStop(1, P.cottageWallDark);
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, 1280, 560);
  ctx.fillStyle = P.woodDark;
  ctx.fillRect(0, 556, 1280, 164);
  ctx.fillStyle = 'rgba(255,255,255,0.04)';
  for (let x = 0; x < 1280; x += 90) ctx.fillRect(x, 560, 3, 160);
  // window + storm
  ctx.fillStyle = '#0e1a2e';
  rr(ctx, 70, 110, 180, 180, 8);
  ctx.fill();
  ctx.strokeStyle = P.woodMid;
  ctx.lineWidth = 10;
  rr(ctx, 70, 110, 180, 180, 8);
  ctx.stroke();
  ctx.strokeStyle = '#31435f';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(160, 110);
  ctx.lineTo(160, 290);
  ctx.moveTo(70, 200);
  ctx.lineTo(250, 200);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(157,184,214,0.7)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 10; i++) {
    const rx = 82 + ((i * 37 + Math.floor(now / 60)) % 160);
    const ry = 120 + ((i * 53) % 160);
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 5, ry + 16);
    ctx.stroke();
  }
  // hearth
  ctx.fillStyle = '#2a1a10';
  rr(ctx, 300, 360, 130, 180, 6);
  ctx.fill();
  ctx.fillStyle = '#1a0f08';
  ctx.fillRect(315, 420, 100, 100);
  const glow = ctx.createRadialGradient(365, 480, 8, 365, 480, 90);
  glow.addColorStop(0, 'rgba(255,154,60,0.85)');
  glow.addColorStop(1, 'rgba(255,154,60,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(275, 390, 180, 150);
  ctx.fillStyle = P.hearthDeep;
  ctx.beginPath();
  ctx.moveTo(330, 520);
  ctx.quadraticCurveTo(345, 450 + flick * 6, 365, 470);
  ctx.quadraticCurveTo(385, 450 + flick * 6, 400, 520);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = P.hearthGlow;
  ctx.beginPath();
  ctx.moveTo(345, 520);
  ctx.quadraticCurveTo(355, 475 + flick * 5, 365, 485);
  ctx.quadraticCurveTo(375, 475 + flick * 5, 385, 520);
  ctx.closePath();
  ctx.fill();
  // Tobin in his chair
  drawTobin(ctx, 545, 556, !state.flags.tobinAwake, now);
  // coat on its hook
  ctx.strokeStyle = P.woodLight;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(697, 180);
  ctx.lineTo(697, 200);
  ctx.stroke();
  ctx.fillStyle = '#3d2f45';
  ctx.beginPath();
  ctx.moveTo(680, 205);
  ctx.quadraticCurveTo(697, 195, 714, 205);
  ctx.lineTo(726, 320);
  ctx.lineTo(668, 320);
  ctx.closePath();
  ctx.fill();
  // store cupboard
  ctx.fillStyle = P.woodMid;
  rr(ctx, 775, 170, 150, 330, 6);
  ctx.fill();
  ctx.strokeStyle = P.woodDark;
  ctx.lineWidth = 3;
  ctx.strokeRect(785, 180, 130, 310);
  ctx.beginPath();
  ctx.moveTo(850, 180);
  ctx.lineTo(850, 490);
  ctx.stroke();
  ctx.fillStyle = P.brass;
  ctx.beginPath();
  ctx.arc(838, 340, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(862, 340, 6, 0, Math.PI * 2);
  ctx.fill();
  if (!state.flags.cupboardOpen) {
    ctx.fillStyle = '#d8b23a';
    ctx.fillRect(846, 330, 8, 18);
  }
  // drawer
  ctx.fillStyle = P.woodLight;
  rr(ctx, 945, 420, 115, 80, 5);
  ctx.fill();
  ctx.fillStyle = P.brass;
  ctx.beginPath();
  ctx.arc(1002, 460, 6, 0, Math.PI * 2);
  ctx.fill();
  // lens cloth on its hook
  if (!hasItem(state, 'lens-cloth') && !state.flags.lensClean) {
    ctx.fillStyle = P.clothBlue;
    ctx.beginPath();
    ctx.moveTo(1060, 155);
    ctx.lineTo(1130, 155);
    ctx.lineTo(1122, 245);
    ctx.lineTo(1068, 245);
    ctx.closePath();
    ctx.fill();
  }
  // tool chest
  ctx.fillStyle = P.woodDark;
  rr(ctx, 1055, 465, 130, 95, 5);
  ctx.fill();
  ctx.fillStyle = P.brass;
  ctx.fillRect(1105, 465, 30, 12);
  // blanket chest
  ctx.fillStyle = '#6e3b2a';
  rr(ctx, 55, 465, 140, 95, 5);
  ctx.fill();
  ctx.fillStyle = P.brass;
  ctx.fillRect(110, 465, 30, 12);
  // storm lantern by the door
  if (!hasItem(state, 'lantern') && !hasItem(state, 'lit-lantern')) {
    drawLanternIcon(ctx, 1182, 295, false, 1.4);
  }
  // door
  ctx.fillStyle = P.woodDark;
  rr(ctx, 1205, 210, 65, 330, 6);
  ctx.fill();
  ctx.fillStyle = P.brass;
  ctx.beginPath();
  ctx.arc(1222, 380, 6, 0, Math.PI * 2);
  ctx.fill();
  // rug
  ctx.fillStyle = '#7a2e2e';
  ctx.beginPath();
  ctx.ellipse(640, 620, 220, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c9a227';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(640, 620, 190, 20, 0, 0, Math.PI * 2);
  ctx.stroke();
}

function drawCliff(ctx, state, now) {
  // storm sky + sea
  const sky = ctx.createLinearGradient(0, 0, 0, 560);
  sky.addColorStop(0, P.stormSky);
  sky.addColorStop(1, P.nightSky);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1280, 560);
  const sea = ctx.createLinearGradient(0, 380, 0, 560);
  sea.addColorStop(0, P.seaLight);
  sea.addColorStop(1, P.seaDark);
  ctx.fillStyle = sea;
  ctx.fillRect(0, 380, 620, 180);
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 4; i++) {
    const wy = 410 + i * 38;
    ctx.beginPath();
    for (let x = 0; x <= 620; x += 40) {
      ctx.lineTo(x, wy + Math.sin(x / 60 + now / 400 + i * 2) * 6);
    }
    ctx.stroke();
  }
  // rocks
  ctx.fillStyle = '#2c2f36';
  ctx.beginPath();
  ctx.moveTo(0, 560);
  ctx.lineTo(0, 470);
  ctx.lineTo(120, 430);
  ctx.lineTo(260, 480);
  ctx.lineTo(340, 560);
  ctx.closePath();
  ctx.fill();
  // path + tower
  ctx.fillStyle = '#4a4038';
  ctx.fillRect(0, 556, 1280, 164);
  ctx.fillStyle = '#5d5348';
  ctx.fillRect(700, 556, 580, 164);
  // tower
  const tower = ctx.createLinearGradient(860, 0, 1070, 0);
  tower.addColorStop(0, '#6a6258');
  tower.addColorStop(1, '#4a443c');
  ctx.fillStyle = tower;
  ctx.fillRect(860, 60, 210, 500);
  ctx.fillStyle = '#3a352e';
  ctx.fillRect(850, 40, 230, 30);
  ctx.fillStyle = P.lampGold;
  ctx.fillRect(890, 90, 34, 44);
  ctx.fillRect(1006, 90, 34, 44);
  ctx.strokeStyle = '#2e2a24';
  ctx.lineWidth = 4;
  ctx.strokeRect(890, 90, 34, 44);
  ctx.strokeRect(1006, 90, 34, 44);
  // rusted gate
  ctx.fillStyle = '#1e1a16';
  ctx.fillRect(880, 240, 170, 320);
  ctx.strokeStyle = state.flags.gateOpen ? '#8a7a5a' : '#c46a2e';
  ctx.lineWidth = 6;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(895 + i * 35, 245);
    ctx.lineTo(895 + i * 35, 555);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(880, 320);
  ctx.lineTo(1050, 320);
  ctx.moveTo(880, 470);
  ctx.lineTo(1050, 470);
  ctx.stroke();
  if (state.flags.gateOpen) {
    ctx.fillStyle = 'rgba(255,215,106,0.25)';
    ctx.fillRect(880, 240, 170, 320);
  }
  // sailor under the overhang
  ctx.fillStyle = '#3a3630';
  ctx.beginPath();
  ctx.moveTo(280, 420);
  ctx.lineTo(470, 420);
  ctx.lineTo(430, 360);
  ctx.lineTo(320, 360);
  ctx.closePath();
  ctx.fill();
  drawSailor(ctx, 380, 556, state.flags.sailorHelped, now);
  // path-back sign
  ctx.fillStyle = P.woodMid;
  ctx.fillRect(88, 150, 10, 90);
  ctx.fillStyle = '#d8c9a3';
  rr(ctx, 35, 150, 130, 44, 5);
  ctx.fill();
  ctx.fillStyle = '#2a1a10';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('COTTAGE', 100, 169);
  ctx.fillText('\u2190 DOWN', 100, 186);
  ctx.textAlign = 'left';
  // rain
  drawRain(ctx, now, 0.9);
  // lantern glow when lit
  if (state.flags.lanternLit) {
    const glow = ctx.createRadialGradient(state.playerX, 500, 10, state.playerX, 500, 190);
    glow.addColorStop(0, 'rgba(255,215,106,0.30)');
    glow.addColorStop(1, 'rgba(255,215,106,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(state.playerX - 200, 300, 400, 260);
  }
}

function drawLampRoom(ctx, state, now) {
  // night sea through the great windows
  const sky = ctx.createLinearGradient(0, 0, 0, 560);
  sky.addColorStop(0, '#0d1526');
  sky.addColorStop(1, '#1e3a5c');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1280, 560);
  ctx.fillStyle = '#274b63';
  ctx.beginPath();
  ctx.arc(180, 130, 60, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,243,176,0.9)';
  ctx.beginPath();
  ctx.arc(180, 130, 46, 0, Math.PI * 2);
  ctx.fill();
  // walls + floor
  ctx.fillStyle = '#3a3230';
  ctx.fillRect(0, 420, 1280, 140);
  ctx.fillStyle = '#2a2422';
  ctx.fillRect(0, 556, 1280, 164);
  // the great lens assembly
  ctx.fillStyle = '#241d18';
  ctx.fillRect(560, 500, 160, 60);
  ctx.fillStyle = P.brass;
  ctx.fillRect(550, 490, 180, 16);
  // reservoir
  ctx.fillStyle = state.flags.reservoirFull ? '#8a6a2a' : '#5a4a2a';
  rr(ctx, 560, 420, 160, 80, 8);
  ctx.fill();
  ctx.fillStyle = '#c9a227';
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.flags.reservoirFull ? 'RESERVOIR — FULL' : 'RESERVOIR — EMPTY', 640, 466);
  ctx.textAlign = 'left';
  // lens
  const lensX = 640;
  const lensY = 270;
  const lensR = 130;
  ctx.fillStyle = '#1a140f';
  ctx.beginPath();
  ctx.arc(lensX, lensY, lensR + 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = P.brass;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(lensX, lensY, lensR + 12, 0, Math.PI * 2);
  ctx.stroke();
  if (state.flags.won) {
    const beam = ctx.createRadialGradient(lensX, lensY, 10, lensX, lensY, lensR);
    beam.addColorStop(0, '#fffbe0');
    beam.addColorStop(0.6, P.lampBright);
    beam.addColorStop(1, P.lampGold);
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.arc(lensX, lensY, lensR, 0, Math.PI * 2);
    ctx.fill();
  } else if (state.flags.lensClean) {
    const clean = ctx.createRadialGradient(lensX - 30, lensY - 40, 10, lensX, lensY, lensR);
    clean.addColorStop(0, 'rgba(190,220,255,0.75)');
    clean.addColorStop(1, 'rgba(90,130,170,0.55)');
    ctx.fillStyle = clean;
    ctx.beginPath();
    ctx.arc(lensX, lensY, lensR, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#7a7a68';
    ctx.beginPath();
    ctx.arc(lensX, lensY, lensR, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    for (let i = 0; i < 14; i++) {
      ctx.beginPath();
      ctx.arc(lensX - 90 + (i * 37) % 180, lensY - 100 + (i * 53) % 200, 8 + (i % 3) * 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // rotating beam when lit
  if (state.flags.won) {
    const angle = (now / 2400) % (Math.PI * 2);
    ctx.save();
    ctx.translate(lensX, lensY);
    ctx.rotate(angle);
    const beamGrad = ctx.createLinearGradient(0, 0, 560, 0);
    beamGrad.addColorStop(0, 'rgba(255,243,176,0.55)');
    beamGrad.addColorStop(1, 'rgba(255,243,176,0)');
    ctx.fillStyle = beamGrad;
    ctx.beginPath();
    ctx.moveTo(0, -26);
    ctx.lineTo(560, -90);
    ctx.lineTo(560, 90);
    ctx.lineTo(0, 26);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  // workbench + flint
  ctx.fillStyle = P.woodMid;
  rr(ctx, 930, 420, 190, 100, 6);
  ctx.fill();
  ctx.fillStyle = P.woodDark;
  ctx.fillRect(930, 420, 190, 12);
  if (!hasItem(state, 'flint')) {
    ctx.fillStyle = '#9a9a9a';
    ctx.beginPath();
    ctx.moveTo(1000, 405);
    ctx.lineTo(1030, 395);
    ctx.lineTo(1045, 410);
    ctx.lineTo(1010, 418);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#c9a227';
    ctx.fillRect(1048, 398, 26, 8);
  }
  // stairs down
  ctx.fillStyle = '#4a4038';
  for (let i = 0; i < 5; i++) {
    ctx.fillRect(55 + i * 8, 380 + i * 36, 150 - i * 16, 34);
  }
  ctx.fillStyle = '#d8c9a3';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('DOWN', 130, 372);
  ctx.textAlign = 'left';
}

function drawRain(ctx, now, density) {
  ctx.strokeStyle = 'rgba(157,184,214,0.55)';
  ctx.lineWidth = 2;
  const n = Math.floor(60 * density);
  for (let i = 0; i < n; i++) {
    const rx = (i * 97 + Math.floor(now / 24)) % 1280;
    const ry = (i * 61 + Math.floor(now / 14)) % 620;
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 6, ry + 22);
    ctx.stroke();
  }
}

function drawLanternIcon(ctx, x, y, lit, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.strokeStyle = '#8a6a2a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, -14, 9, Math.PI, 0);
  ctx.stroke();
  ctx.fillStyle = '#2a2a2a';
  ctx.fillRect(-11, -6, 22, 5);
  ctx.fillRect(-11, 22, 22, 5);
  ctx.fillStyle = lit ? 'rgba(255,215,106,0.95)' : 'rgba(180,200,220,0.5)';
  ctx.fillRect(-8, -1, 16, 23);
  ctx.fillStyle = lit ? '#ff9a3c' : '#5a6a7a';
  ctx.beginPath();
  ctx.moveTo(0, 2);
  ctx.quadraticCurveTo(6, 12, 0, 19);
  ctx.quadraticCurveTo(-6, 12, 0, 2);
  ctx.fill();
  ctx.restore();
}

function drawItemIcon(ctx, id, x, y) {
  ctx.save();
  ctx.translate(x + 28, y + 26);
  ctx.scale(0.85, 0.85);
  // draw each item centred on (0,0) in a 56px slot
  if (id === 'brass-key') {
    ctx.strokeStyle = '#d8b23a';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(-8, -8, 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-2, -2);
    ctx.lineTo(14, 14);
    ctx.moveTo(8, 8);
    ctx.lineTo(8, 15);
    ctx.moveTo(13, 13);
    ctx.lineTo(13, 19);
    ctx.stroke();
  } else if (id === 'oil-can') {
    ctx.fillStyle = '#a33d2e';
    rr(ctx, -14, -6, 24, 20, 4);
    ctx.fill();
    ctx.fillStyle = '#7a2e22';
    ctx.beginPath();
    ctx.moveTo(10, -2);
    ctx.lineTo(20, -14);
    ctx.lineTo(24, -12);
    ctx.lineTo(12, 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#d8b23a';
    ctx.fillRect(-6, -12, 8, 6);
  } else if (id === 'matches') {
    ctx.fillStyle = '#7a2e2e';
    rr(ctx, -16, -10, 32, 20, 3);
    ctx.fill();
    ctx.strokeStyle = '#e8d8a0';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-10, -2);
    ctx.lineTo(10, -2);
    ctx.moveTo(-10, 4);
    ctx.lineTo(6, 4);
    ctx.stroke();
  } else if (id === 'lantern' || id === 'lit-lantern') {
    drawLanternIcon(ctx, 0, 6, id === 'lit-lantern', 1.1);
  } else if (id === 'wrench') {
    ctx.strokeStyle = '#b8bcc2';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-12, 12);
    ctx.lineTo(10, -10);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(13, -13, 8, 0.6, 4.6);
    ctx.stroke();
  } else if (id === 'lens-cloth') {
    ctx.fillStyle = P.clothBlue;
    ctx.beginPath();
    ctx.moveTo(-16, -10);
    ctx.lineTo(16, -12);
    ctx.lineTo(12, 12);
    ctx.lineTo(-14, 10);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-12, -2);
    ctx.lineTo(12, -4);
    ctx.stroke();
  } else if (id === 'blanket') {
    ctx.fillStyle = '#a33d2e';
    rr(ctx, -17, -12, 34, 24, 5);
    ctx.fill();
    ctx.fillStyle = '#e8d8a0';
    ctx.fillRect(-17, -4, 34, 5);
    ctx.fillRect(-17, 4, 34, 5);
  } else if (id === 'flint') {
    ctx.fillStyle = '#8a8a8a';
    ctx.beginPath();
    ctx.moveTo(-14, 8);
    ctx.lineTo(-4, -12);
    ctx.lineTo(12, -8);
    ctx.lineTo(14, 8);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#ffd76a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(2, -14);
    ctx.lineTo(10, -22);
    ctx.stroke();
  }
  ctx.restore();
}

function drawHotspotMarks(ctx, state, input) {
  const hotspots = visibleHotspots(state);
  for (const h of hotspots) {
    const r = h.rect;
    const isHover = input.hover === h;
    if (isHover) {
      ctx.strokeStyle = P.gold;
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
      rr(ctx, r.x, r.y, r.w, r.h, 8);
      ctx.stroke();
      ctx.setLineDash([]);
    } else {
      ctx.fillStyle = 'rgba(255,215,106,0.85)';
      ctx.beginPath();
      ctx.moveTo(r.x + r.w - 8, r.y + 4);
      ctx.lineTo(r.x + r.w + 2, r.y + 14);
      ctx.lineTo(r.x + r.w - 8, r.y + 24);
      ctx.lineTo(r.x + r.w - 18, r.y + 14);
      ctx.closePath();
      ctx.fill();
    }
  }
  // hover label near the cursor
  if (input.hover) {
    const label = input.hover.label(state);
    ctx.font = 'bold 15px sans-serif';
    const w = ctx.measureText(label).width + 24;
    const x = Math.max(8, Math.min(VIEW.width - w - 8, input.mouseX + 14));
    const y = Math.max(50, input.mouseY - 34);
    ctx.fillStyle = 'rgba(20,14,10,0.92)';
    rr(ctx, x, y, w, 30, 6);
    ctx.fill();
    ctx.strokeStyle = P.gold;
    ctx.lineWidth = 1.5;
    rr(ctx, x, y, w, 30, 6);
    ctx.stroke();
    ctx.fillStyle = P.text;
    ctx.fillText(label, x + 12, y + 20);
  }
}

function drawHud(ctx, state, input, now) {
  // title bar
  ctx.fillStyle = 'rgba(16,12,8,0.82)';
  ctx.fillRect(0, 0, VIEW.width, 46);
  ctx.fillStyle = P.gold;
  ctx.font = 'bold 19px sans-serif';
  ctx.fillText('BREAKWATER LIGHT', 20, 29);
  ctx.fillStyle = P.textDim;
  ctx.font = '15px sans-serif';
  ctx.fillText(SCENE_TITLE[state.scene] + '  —  ' + OBJECTIVE[state.scene], 250, 29);
  // win banner
  if (state.flags.won) {
    ctx.fillStyle = 'rgba(20,14,8,0.88)';
    rr(ctx, 340, 56, 600, 64, 10);
    ctx.fill();
    ctx.strokeStyle = P.gold;
    ctx.lineWidth = 2;
    rr(ctx, 340, 56, 600, 64, 10);
    ctx.stroke();
    ctx.fillStyle = P.lampBright;
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('THE LAMP IS LIT', 640, 84);
    ctx.fillStyle = P.text;
    ctx.font = '15px sans-serif';
    ctx.fillText('The ships see the light. Press R to play again.', 640, 108);
    ctx.textAlign = 'left';
  }
  // narrator message
  if (state.message && now < state.messageUntil && !state.dialogue) {
    ctx.font = 'italic 17px sans-serif';
    const w = ctx.measureText(state.message).width + 36;
    const x = (VIEW.width - w) / 2;
    ctx.fillStyle = 'rgba(16,12,8,0.85)';
    rr(ctx, x, 596, w, 38, 8);
    ctx.fill();
    ctx.fillStyle = P.text;
    ctx.fillText(state.message, x + 18, 621);
  }
  // dialogue box
  if (state.dialogue) drawDialogue(ctx, state);
  // inventory strip
  ctx.fillStyle = 'rgba(16,12,8,0.9)';
  ctx.fillRect(0, 640, VIEW.width, 80);
  ctx.fillStyle = P.panelEdge;
  ctx.fillRect(0, 640, VIEW.width, 2);
  ctx.fillStyle = P.textDim;
  ctx.font = '12px sans-serif';
  ctx.fillText('Click an object, then click where to use it. Keys 1–8 select. Esc puts it away.', 40, 713);
  if (state.selected) {
    ctx.fillStyle = P.gold;
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('Holding: ' + ITEM_DEFS[state.selected].name, 940, 713);
  }
  state.inventory.forEach((id, i) => {
    const sx = STRIP.x + i * (STRIP.slot + STRIP.gap);
    const sy = STRIP.y;
    const selected = state.selected === id;
    const hovered = input.hoverSlot === i;
    ctx.fillStyle = selected ? 'rgba(255,215,106,0.28)' : hovered ? 'rgba(255,255,255,0.10)' : 'rgba(255,255,255,0.06)';
    rr(ctx, sx, sy, STRIP.slot, STRIP.height, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? P.gold : 'rgba(138,106,63,0.8)';
    ctx.lineWidth = selected ? 3 : 1.5;
    rr(ctx, sx, sy, STRIP.slot, STRIP.height, 8);
    ctx.stroke();
    drawItemIcon(ctx, id, sx + 10, sy);
    ctx.fillStyle = P.text;
    ctx.font = '11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(ITEM_DEFS[id].name, sx + STRIP.slot / 2, sy + STRIP.height - 6);
    ctx.textAlign = 'left';
  });
  if (state.inventory.length === 0) {
    ctx.fillStyle = P.textDim;
    ctx.font = 'italic 14px sans-serif';
    ctx.fillText('(empty — click things in the world to pick them up)', 130, 680);
  }
}

function drawDialogue(ctx, state) {
  const d = state.dialogue;
  const boxX = 260;
  const boxY = 470;
  const boxW = 760;
  const boxH = 170;
  ctx.fillStyle = 'rgba(20,14,10,0.95)';
  rr(ctx, boxX, boxY, boxW, boxH, 12);
  ctx.fill();
  ctx.strokeStyle = P.panelEdge;
  ctx.lineWidth = 2;
  rr(ctx, boxX, boxY, boxW, boxH, 12);
  ctx.stroke();
  ctx.fillStyle = P.gold;
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText(d.speaker, boxX + 24, boxY + 30);
  ctx.font = '17px sans-serif';
  ctx.fillStyle = P.text;
  const line = d.lines[d.index];
  const wrapped = wrapText(ctx, line, boxW - 48);
  wrapped.forEach((ln, i) => ctx.fillText(ln, boxX + 24, boxY + 58 + i * 24));
  if (d.choices && d.index >= d.lines.length - 1) {
    d.choices.forEach((choice, i) => {
      const by = boxY + 74 + i * 52;
      ctx.fillStyle = 'rgba(255,215,106,0.16)';
      rr(ctx, 360, by, 560, 44, 8);
      ctx.fill();
      ctx.strokeStyle = P.gold;
      ctx.lineWidth = 1.5;
      rr(ctx, 360, by, 560, 44, 8);
      ctx.stroke();
      ctx.fillStyle = P.text;
      ctx.font = '15px sans-serif';
      ctx.fillText(choice.label, 376, by + 28);
    });
  } else {
    ctx.fillStyle = P.textDim;
    ctx.font = 'italic 13px sans-serif';
    ctx.fillText('Click to continue…', boxX + 24, boxY + boxH - 14);
  }
}

function hasItem(state, id) {
  return state.inventory.includes(id);
}
