// Every pixel the player sees, drawn with canvas paths — no image files.
// Autumn palette throughout: cream sky, amber fields, brown barn wood,
// the warm red glow of the kitchen. The turkey, the farmer, the oven and
// the carving knife are all drawn here, frame by frame.
import { FARMER, RUN, VIEW } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_CAUGHT = 'caught';
export const SCREEN_ESCAPED = 'escaped';

const SKIES = {
  farm: ['#ffe9b8', '#ffd28a', '#f7a94b'],
  barn: ['#ffe3a1', '#f9b968', '#e07f3d'],
  kitchen: ['#f6d9a0', '#e8a35c', '#c96a2e'],
};

function roundedRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
}

function drawSky(ctx, hue, time) {
  const colours = SKIES[hue];
  const gradient = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  gradient.addColorStop(0, colours[0]);
  gradient.addColorStop(0.55, colours[1]);
  gradient.addColorStop(1, colours[2]);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  // Low autumn sun.
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath();
  ctx.arc(1080, 120, 52, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 243, 196, 0.45)';
  ctx.beginPath();
  ctx.arc(1080, 120, 78, 0, Math.PI * 2);
  ctx.fill();
  // Drifting clouds.
  ctx.fillStyle = 'rgba(255, 250, 235, 0.85)';
  for (let i = 0; i < 4; i += 1) {
    const cx = ((i * 340 + time * 12) % (VIEW.width + 260)) - 130;
    const cy = 70 + i * 42;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 64, 22, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 44, cy + 8, 46, 18, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawHills(ctx, scroll, hue) {
  ctx.fillStyle = hue === 'kitchen' ? '#b96a35' : '#c98a3f';
  ctx.beginPath();
  ctx.moveTo(0, 520);
  for (let x = 0; x <= VIEW.width; x += 40) {
    ctx.lineTo(x, 500 + Math.sin((x + scroll * 0.3) / 180) * 26);
  }
  ctx.lineTo(VIEW.width, VIEW.height);
  ctx.lineTo(0, VIEW.height);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = hue === 'kitchen' ? '#a55a2c' : '#a86f2e';
  ctx.beginPath();
  ctx.moveTo(0, 560);
  for (let x = 0; x <= VIEW.width; x += 40) {
    ctx.lineTo(x, 545 + Math.sin((x + scroll * 0.6) / 140 + 2) * 20);
  }
  ctx.lineTo(VIEW.width, VIEW.height);
  ctx.lineTo(0, VIEW.height);
  ctx.closePath();
  ctx.fill();
}

function drawGround(ctx, scroll, hue) {
  ctx.fillStyle = hue === 'kitchen' ? '#8a5a30' : '#7c4a21';
  ctx.fillRect(0, VIEW.groundY, VIEW.width, VIEW.height - VIEW.groundY);
  ctx.fillStyle = hue === 'kitchen' ? '#6e4524' : '#5f3a18';
  ctx.fillRect(0, VIEW.groundY, VIEW.width, 6);
  // Ground texture dashes scrolling past.
  ctx.fillStyle = 'rgba(255, 220, 160, 0.35)';
  for (let i = 0; i < 24; i += 1) {
    const x = ((i * 137 - scroll) % (VIEW.width + 80) + VIEW.width + 80) % (VIEW.width + 80) - 40;
    ctx.fillRect(x, VIEW.groundY + 34 + (i % 3) * 22, 34, 5);
  }
}

function drawStageProps(ctx, hue, scroll) {
  if (hue === 'farm') {
    // Fence posts marching past.
    ctx.fillStyle = '#8a5a2b';
    for (let i = 0; i < 10; i += 1) {
      const x = ((i * 190 - scroll * 0.85) % (VIEW.width + 190) + VIEW.width + 190) % (VIEW.width + 190) - 95;
      ctx.fillRect(x, 520, 12, 100);
      ctx.fillRect(x - 30, 540, 72, 8);
      ctx.fillRect(x - 30, 570, 72, 8);
    }
    // A red barn on the horizon.
    ctx.fillStyle = '#a63a2a';
    ctx.fillRect(980, 420, 180, 120);
    ctx.fillStyle = '#7e2a1e';
    ctx.beginPath();
    ctx.moveTo(960, 420);
    ctx.lineTo(1070, 350);
    ctx.lineTo(1180, 420);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffe9b8';
    ctx.fillRect(1040, 470, 60, 70);
  } else if (hue === 'barn') {
    // Barn planks and hanging lanterns.
    ctx.fillStyle = 'rgba(90, 45, 20, 0.55)';
    for (let x = 0; x < VIEW.width; x += 90) ctx.fillRect(x, 300, 4, 220);
    ctx.fillStyle = '#ffb347';
    for (let i = 0; i < 5; i += 1) {
      const x = ((i * 300 - scroll * 0.4) % (VIEW.width + 120) + VIEW.width + 120) % (VIEW.width + 120) - 60;
      ctx.beginPath();
      ctx.arc(x, 340, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 179, 71, 0.25)';
      ctx.beginPath();
      ctx.arc(x, 340, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffb347';
    }
  } else {
    // Kitchen: tiled wall, a window, a hanging pot.
    ctx.fillStyle = 'rgba(255, 235, 200, 0.25)';
    for (let x = 0; x < VIEW.width; x += 64) {
      for (let y = 120; y < 480; y += 64) ctx.fillRect(x + ((y / 64) % 2) * 32, y, 30, 3);
    }
    ctx.fillStyle = '#7a4a22';
    ctx.fillRect(120, 180, 150, 150);
    ctx.fillStyle = '#bfe3ff';
    ctx.fillRect(132, 192, 126, 126);
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.arc(200, 240, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5f3a18';
    ctx.beginPath();
    ctx.arc(980, 220, 34, 0, Math.PI, false);
    ctx.fill();
    ctx.fillRect(972, 220, 16, 40);
  }
}

function drawTurkey(ctx, turkey, time) {
  const t = turkey;
  const blink = t.invulnerable > 0 && Math.floor(time * 14) % 2 === 0;
  if (blink) ctx.globalAlpha = 0.35;
  const legSwing = t.grounded ? Math.sin(t.runPhase) * 12 : 6;
  const bodyY = t.y + (t.grounded ? Math.abs(Math.sin(t.runPhase)) * -4 : 0);
  ctx.save();
  ctx.translate(t.x, bodyY);
  if (t.sliding) {
    // Low slide: body flattened, head forward.
    ctx.fillStyle = '#8a5a2e';
    ctx.beginPath();
    ctx.ellipse(34, 52, 38, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#a06a35';
    ctx.beginPath();
    ctx.arc(72, 44, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8862e';
    ctx.beginPath();
    ctx.moveTo(86, 42);
    ctx.lineTo(100, 47);
    ctx.lineTo(86, 51);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(74, 38, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c0392b';
    ctx.beginPath();
    ctx.ellipse(80, 54, 5, 9, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.globalAlpha = 1;
    return;
  }
  // Tail feathers fanned behind.
  ctx.fillStyle = '#7a4a22';
  for (let i = -2; i <= 2; i += 1) {
    ctx.save();
    ctx.rotate(-0.5 + i * 0.32);
    ctx.beginPath();
    ctx.ellipse(-26, -6, 26, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = i === 0 ? '#c98a3f' : '#7a4a22';
    ctx.restore();
  }
  // Legs.
  ctx.strokeStyle = '#e8862e';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(24, 62);
  ctx.lineTo(24 + legSwing, 72);
  ctx.moveTo(42, 62);
  ctx.lineTo(42 - legSwing, 72);
  ctx.stroke();
  // Body.
  ctx.fillStyle = '#8a5a2e';
  ctx.beginPath();
  ctx.ellipse(32, 40, 34, 28, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#a06a35';
  ctx.beginPath();
  ctx.ellipse(36, 46, 24, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  // Wing.
  ctx.fillStyle = '#6e4520';
  ctx.beginPath();
  ctx.ellipse(28, 42, 18, 12, -0.4, 0, Math.PI * 2);
  ctx.fill();
  // Head and neck.
  ctx.fillStyle = '#a06a35';
  ctx.fillRect(56, 2, 12, 26);
  ctx.fillStyle = '#c98a3f';
  ctx.beginPath();
  ctx.arc(62, 2, 14, 0, Math.PI * 2);
  ctx.fill();
  // Beak, eye, wattle.
  ctx.fillStyle = '#e8862e';
  ctx.beginPath();
  ctx.moveTo(74, 0);
  ctx.lineTo(88, 4);
  ctx.lineTo(74, 8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(64, -4, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#222';
  ctx.beginPath();
  ctx.arc(65, -4, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c0392b';
  ctx.beginPath();
  ctx.ellipse(70, 12, 4.5, 8, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.globalAlpha = 1;
}

function drawFarmer(ctx, farmerX, time, speed) {
  const bob = Math.abs(Math.sin(time * 9)) * -6;
  ctx.save();
  ctx.translate(farmerX, VIEW.groundY - 108 + bob);
  const legSwing = Math.sin(time * 9) * 14;
  // Legs.
  ctx.strokeStyle = '#3a3a55';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(28, 66);
  ctx.lineTo(28 + legSwing, 106);
  ctx.moveTo(46, 66);
  ctx.lineTo(46 - legSwing, 106);
  ctx.stroke();
  // Overalls.
  ctx.fillStyle = '#3a5a8c';
  ctx.fillRect(18, 46, 38, 42);
  ctx.fillStyle = '#e8b64c';
  ctx.fillRect(18, 46, 38, 8);
  // Shirt arms reaching forward.
  ctx.strokeStyle = '#c0392b';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(30, 52);
  ctx.lineTo(58, 44 + Math.sin(time * 9) * 4);
  ctx.stroke();
  // Head with straw hat.
  ctx.fillStyle = '#f0c8a0';
  ctx.beginPath();
  ctx.arc(36, 26, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8b64c';
  ctx.beginPath();
  ctx.ellipse(36, 14, 30, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(22, 2, 28, 12);
  // Beard and angry eye.
  ctx.fillStyle = '#eee';
  ctx.beginPath();
  ctx.ellipse(40, 38, 12, 7, 0, 0, Math.PI);
  ctx.fill();
  ctx.fillStyle = '#222';
  ctx.beginPath();
  ctx.arc(46, 22, 2.5, 0, Math.PI * 2);
  ctx.fill();
  // Pitchfork held high.
  ctx.strokeStyle = '#8a5a2b';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(58, 44);
  ctx.lineTo(74, -18);
  ctx.stroke();
  ctx.strokeStyle = '#bbb';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(74, -18);
  ctx.lineTo(66, -34);
  ctx.moveTo(74, -18);
  ctx.lineTo(74, -36);
  ctx.moveTo(74, -18);
  ctx.lineTo(82, -34);
  ctx.stroke();
  ctx.restore();
}

function drawHay(ctx, item) {
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.ellipse(item.x + item.width / 2, item.y + item.height / 2, item.width / 2, item.height / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#a67c2e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(item.x + item.width / 2, item.y + item.height / 2, item.width / 2 - 8, item.height / 2 - 8, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(item.x + 14, item.y + 12);
  ctx.lineTo(item.x + item.width - 14, item.y + item.height - 12);
  ctx.moveTo(item.x + item.width - 14, item.y + 12);
  ctx.lineTo(item.x + 14, item.y + item.height - 12);
  ctx.stroke();
}

function drawFence(ctx, item) {
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(item.x, item.y, 10, item.height);
  ctx.fillRect(item.x + item.width - 10, item.y, 10, item.height);
  ctx.fillRect(item.x - 6, item.y + 14, item.width + 12, 9);
  ctx.fillRect(item.x - 6, item.y + 40, item.width + 12, 9);
}

function drawPumpkin(ctx, item) {
  ctx.fillStyle = '#e8862e';
  ctx.beginPath();
  ctx.ellipse(item.x + item.width / 2, item.y + item.height / 2, item.width / 2, item.height / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c96a1e';
  ctx.lineWidth = 3;
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath();
    ctx.ellipse(item.x + item.width / 2 + i * 12, item.y + item.height / 2, 10, item.height / 2 - 4, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#3f7a2e';
  ctx.fillRect(item.x + item.width / 2 - 3, item.y - 8, 6, 12);
}

function drawOven(ctx, item, time) {
  // A squat brick oven with a roaring mouth of fire.
  ctx.fillStyle = '#8a4a2a';
  roundedRect(ctx, item.x, item.y, item.width, item.height, 8);
  ctx.fill();
  ctx.fillStyle = '#5f3a18';
  ctx.fillRect(item.x, item.y, item.width, 10);
  ctx.fillStyle = '#2b1a10';
  ctx.beginPath();
  ctx.ellipse(item.x + item.width / 2, item.y + item.height - 18, 34, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  const flicker = Math.sin(time * 13 + item.x) * 4;
  ctx.fillStyle = '#ff7a1a';
  ctx.beginPath();
  ctx.ellipse(item.x + item.width / 2, item.y + item.height - 20, 24, 16 + flicker, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd23e';
  ctx.beginPath();
  ctx.ellipse(item.x + item.width / 2, item.y + item.height - 16, 13, 10 + flicker * 0.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#eee';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('HOT!', item.x + item.width / 2, item.y - 8);
}

function drawKnife(ctx, item) {
  // A carving knife swinging from a hook, blade down. The drawn blade tip
  // reaches the bottom of the hitbox, so what you see is what can hit you.
  const pivotX = item.x + item.width / 2;
  const pivotY = item.y - 60;
  const angle = Math.sin(item.swing) * 0.55;
  ctx.strokeStyle = '#5f3a18';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(pivotX, pivotY);
  ctx.lineTo(pivotX + Math.sin(angle) * 70, pivotY + Math.cos(angle) * 70);
  ctx.stroke();
  ctx.save();
  ctx.translate(pivotX + Math.sin(angle) * 70, pivotY + Math.cos(angle) * 70);
  ctx.rotate(angle);
  ctx.fillStyle = '#6e4520';
  ctx.fillRect(-5, -34, 10, 26);
  ctx.fillStyle = '#dfe6ee';
  ctx.beginPath();
  ctx.moveTo(-6, -8);
  ctx.lineTo(6, -8);
  ctx.lineTo(0, 86);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#9aa5b1';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-4, 0);
  ctx.lineTo(0, 76);
  ctx.stroke();
  ctx.restore();
}

function drawCorn(ctx, item, time) {
  const bob = Math.sin(time * 6 + item.x) * 3;
  ctx.save();
  ctx.translate(item.x + 17, item.y + 17 + bob);
  ctx.fillStyle = '#f7c948';
  ctx.beginPath();
  ctx.ellipse(0, 0, 12, 16, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8a90c';
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath();
    ctx.arc(i * 6, -6, 2.5, 0, Math.PI * 2);
    ctx.arc(i * 6, 2, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#3f7a2e';
  ctx.beginPath();
  ctx.ellipse(-8, 8, 6, 12, 0.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawFeather(ctx, item, time) {
  const bob = Math.sin(time * 5 + item.x) * 4;
  ctx.save();
  ctx.translate(item.x + 18, item.y + 18 + bob);
  ctx.rotate(0.4);
  ctx.fillStyle = '#e8b64c';
  ctx.beginPath();
  ctx.ellipse(0, 0, 10, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c0392b';
  ctx.beginPath();
  ctx.ellipse(0, -4, 6, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8a5a2e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 14);
  ctx.lineTo(0, 20);
  ctx.stroke();
  ctx.restore();
}

function drawItem(ctx, item, time) {
  switch (item.kind) {
    case 'hay': drawHay(ctx, item); break;
    case 'fence': drawFence(ctx, item); break;
    case 'pumpkin': drawPumpkin(ctx, item); break;
    case 'oven': drawOven(ctx, item, time); break;
    case 'knife': drawKnife(ctx, item); break;
    case 'corn': drawCorn(ctx, item, time); break;
    case 'feather': drawFeather(ctx, item, time); break;
    default: break;
  }
}

function drawHearts(ctx, lives) {
  for (let i = 0; i < RUN.startLives; i += 1) {
    const x = 24 + i * 40;
    const y = 100;
    ctx.fillStyle = i < lives ? '#c0392b' : 'rgba(60, 30, 10, 0.25)';
    ctx.beginPath();
    ctx.moveTo(x + 12, y + 10);
    ctx.bezierCurveTo(x, y, x, y - 10, x + 12, y - 4);
    ctx.bezierCurveTo(x + 24, y - 10, x + 24, y, x + 12, y + 10);
    ctx.fill();
  }
  ctx.fillStyle = '#fff3d6';
  ctx.font = '16px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('LIVES', 150, 108);
}

export function drawHud(ctx, state, stageName) {
  // Top-left panel: score, distance and hearts, one line each, no overlaps.
  ctx.fillStyle = 'rgba(60, 30, 10, 0.55)';
  roundedRect(ctx, 14, 12, 580, 140, 14);
  ctx.fill();
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(`SCORE  ${state.score}`, 28, 46);
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(stageName, 580, 46);
  ctx.textAlign = 'left';
  ctx.fillText(`DISTANCE  ${Math.floor(state.metres)} m / ${RUN.escapeMetres} m`, 28, 78);
  drawHearts(ctx, state.lives);
  // Farmer proximity bar, top right.
  ctx.fillStyle = 'rgba(60, 30, 10, 0.55)';
  roundedRect(ctx, VIEW.width - 334, 12, 320, 92, 14);
  ctx.fill();
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('THE FARMER', VIEW.width - 318, 38);
  const gapRatio = Math.max(0, Math.min(1, state.farmerGap / FARMER.maxGap));
  ctx.fillStyle = 'rgba(255, 243, 214, 0.35)';
  roundedRect(ctx, VIEW.width - 318, 50, 288, 18, 9);
  ctx.fill();
  ctx.fillStyle = gapRatio > 0.45 ? '#7fb069' : gapRatio > 0.2 ? '#f7c948' : '#c0392b';
  roundedRect(ctx, VIEW.width - 318, 50, 288 * gapRatio, 18, 9);
  ctx.fill();
  ctx.font = '16px Georgia, serif';
  ctx.fillText(
    gapRatio > 0.45 ? 'He is way behind — keep running!' : gapRatio > 0.2 ? 'He is closing in!' : 'RUN! He is right behind you!',
    VIEW.width - 318, 92,
  );
  // Dash cooldown pip, on its own dark pill so it reads on any sky.
  const dashReady = state.turkey.dashCooldown <= 0;
  ctx.fillStyle = 'rgba(60, 30, 10, 0.55)';
  roundedRect(ctx, VIEW.width - 334, 116, 320, 36, 12);
  ctx.fill();
  ctx.fillStyle = dashReady ? '#ffd23e' : 'rgba(255, 243, 214, 0.55)';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(dashReady ? 'DASH READY  [Shift]' : 'DASH …', VIEW.width - 174, 140);
  ctx.textAlign = 'left';
}

export function drawWorld(ctx, state, stageName, time, showHud = true) {
  const hue = state.stageIndex === 0 ? 'farm' : state.stageIndex === 1 ? 'barn' : 'kitchen';
  const scroll = state.distance;
  drawSky(ctx, hue, time);
  drawStageProps(ctx, hue, scroll);
  drawHills(ctx, scroll, hue);
  drawGround(ctx, scroll, hue);
  for (const item of state.items) drawItem(ctx, item, time);
  // The farmer stays on screen: the gap maps to a visible chase distance,
  // close behind the turkey when the gap closes, far left when it is wide.
  const farmerX = state.turkey.x - 70 - state.farmerGap * 0.55;
  drawFarmer(ctx, farmerX, time, state.speed);
  drawTurkey(ctx, state.turkey, time);
  if (showHud) drawHud(ctx, state, stageName);
}

function overlay(ctx, title, lines, accent) {
  ctx.fillStyle = 'rgba(40, 20, 8, 0.62)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = 'rgba(255, 243, 214, 0.96)';
  roundedRect(ctx, 240, 130, 800, 460, 22);
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 5;
  roundedRect(ctx, 240, 130, 800, 460, 22);
  ctx.stroke();
  ctx.fillStyle = '#5f3a18';
  ctx.font = 'bold 54px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, VIEW.width / 2, 210);
  ctx.font = '22px Georgia, serif';
  ctx.fillStyle = '#3a2a18';
  lines.forEach((line, index) => {
    ctx.fillText(line, VIEW.width / 2, 268 + index * 36);
  });
  ctx.textAlign = 'left';
}

export function drawTitle(ctx, state, time) {
  drawWorld(ctx, state, 'THE FARMYARD', time, false);
  ctx.fillStyle = 'rgba(40, 20, 8, 0.45)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 84px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('GOBBLE DASH', VIEW.width / 2, 190);
  ctx.font = 'italic 30px Georgia, serif';
  ctx.fillStyle = '#ffd23e';
  ctx.fillText('The Great Turkey Escape', VIEW.width / 2, 238);
  ctx.font = '22px Georgia, serif';
  ctx.fillStyle = '#fff3d6';
  ctx.fillText('Thanksgiving is coming. The farmer is coming faster.', VIEW.width / 2, 300);
  ctx.fillText('Outrun him 1,500 m from the farmyard to the woods.', VIEW.width / 2, 334);
  ctx.fillStyle = 'rgba(255, 243, 214, 0.92)';
  roundedRect(ctx, 390, 372, 500, 150, 16);
  ctx.fill();
  ctx.fillStyle = '#3a2a18';
  ctx.font = 'bold 21px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('SPACE / ↑  —  jump (press twice to double-jump)', 414, 408);
  ctx.fillText('↓  —  slide under the carving knife', 414, 440);
  ctx.fillText('SHIFT  —  dash away from the farmer', 414, 472);
  ctx.fillText('Grab corn (+10) and golden feathers (+50)', 414, 504);
  ctx.fillStyle = '#ffd23e';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.textAlign = 'center';
  const pulse = 0.7 + Math.sin(time * 4) * 0.3;
  ctx.globalAlpha = pulse;
  ctx.fillText('Press SPACE or CLICK to run!', VIEW.width / 2, 590);
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
}

export function drawCaught(ctx, state) {
  drawWorld(ctx, state, 'THE FARMYARD', state.time);
  overlay(ctx, 'CAUGHT!', [
    state.reason || 'The farmer caught up with you.',
    `You ran ${Math.floor(state.metres)} m and scored ${state.score}.`,
    `Corn eaten: ${state.cornEaten}   •   Hazards dodged: ${state.hazardsDodged}`,
    'The oven was already warm. So close — run again!',
    '',
    'Press R or CLICK to try again',
  ], '#c0392b');
}

export function drawEscaped(ctx, state) {
  drawWorld(ctx, state, 'THE WOODS', state.time);
  overlay(ctx, 'ESCAPED!', [
    state.reason || 'You made it to the woods!',
    `1,500 m run in ${Math.floor(state.time)} seconds — score ${state.score}.`,
    `Corn eaten: ${state.cornEaten}   •   Golden feathers: ${state.feathersEaten}`,
    'The farmer is still looking. The turkey is long gone.',
    '',
    'Press R or CLICK to run again',
  ], '#7fb069');
}
