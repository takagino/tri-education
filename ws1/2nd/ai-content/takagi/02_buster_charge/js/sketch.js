// ダンボールバズーカ（ADXL335）× チャージショット
let stageBg;
let heroBody;
let heroArm;
let shotSheet;

let shots = [];
let particles = [];

const HERO_X = 200;
const HERO_Y = 356; // 足元を床ライン(y=416)に合わせる (356 + 60 = 416)
const SHOULDER_X = HERO_X + 16;
const SHOULDER_Y = HERO_Y + 6;
const MUZZLE_DIST = 66;

const HORIZONTAL_TOLERANCE = 12; // 水平とみなす角度範囲 (-12° 〜 +12°)
const FIRE_ANGLE = 18;           // 腕を上げて発射する角度 (+18° 以上)
const CHARGE_RATE = 0.0095;       // 約1.8秒でフルチャージ
const FULL_CHARGE_HOLD_MS = 1000; // フルチャージ後、水平解除から解除までの猶予（1秒）

let charge = 0; // 0.0 〜 1.0
let nonHorizontalSince = null;
let wasFullCharge = false;
let muzzleFlash = 0;
let shakeTimer = 0;
let speechTimer = 0;
let showHud = true;
let soundEnabled = true;
let audioCtx = null;
let lastChargeTick = 0;

function preload() {
  stageBg = loadImage('assets/stage_bg.png');
  heroBody = loadImage('assets/hero_body.png');
  heroArm = loadImage('assets/hero_arm.png');
  shotSheet = loadImage('assets/shot_sheet.png');
}

function setup() {
  new Canvas(960, 540);
  angleMode(RADIANS);
  noSmooth();
}

function draw() {
  Sensor.update();
  const angle = Sensor.angle; // +で上向き、-で下向き

  // X・Yが500に近ければチャージ、未完了かつ水平から外れたら少しずつ減衰
  // フルチャージ到達後は水平解除から1秒間は維持し、1秒経過でチャージ解除する
  const isHorizontal = Sensor.isChargingReady;
  const isFireTriggered = Sensor.isFireTriggered;
  if (isHorizontal) {
    nonHorizontalSince = null;
    charge = min(1.0, charge + CHARGE_RATE);
  } else if (charge >= 1.0) {
    if (nonHorizontalSince === null) {
      nonHorizontalSince = millis();
    } else if (millis() - nonHorizontalSince >= FULL_CHARGE_HOLD_MS) {
      charge = 0;
      nonHorizontalSince = null;
    }
  } else {
    nonHorizontalSince = null;
    if (!isFireTriggered) {
      charge = max(0.0, charge - 0.004);
    }
  }

  // バズーカの銃口位置を計算（p5の回転は時計回りが正なので -angle）
  const rad = radians(-angle);
  const muzzleX = SHOULDER_X + cos(rad) * MUZZLE_DIST;
  const muzzleY = SHOULDER_Y + sin(rad) * MUZZLE_DIST;

  // チャージ中のエネルギー粒子＆効果音
  if (charge >= 1.0 && !wasFullCharge) {
    playChargeReady();
    speakLine('準備オッケー！');
    wasFullCharge = true;
  } else if (charge < 1.0) {
    wasFullCharge = false;
  }

  if (isHorizontal && charge > 0.05) {
    spawnChargeParticles(muzzleX, muzzleY, charge);
    if (frameCount - lastChargeTick > (charge >= 1.0 ? 12 : 10)) {
      playChargeTick(charge);
      lastChargeTick = frameCount;
    }
  }

  // フルチャージ状態でZ軸（腕を振り上げる）に反応したら水平まっすぐ発射！
  if (charge >= 1.0 && isFireTriggered) {
    fireChargeShot(muzzleX, muzzleY);
    charge = 0;
    nonHorizontalSince = null;
    wasFullCharge = false;
  }

  // 画面描画（発射時は少し揺らす）
  push();
  if (shakeTimer > 0) {
    translate(random(-5, 5), random(-4, 4));
    shakeTimer--;
  }

  image(stageBg, 0, 0, width, height);

  // 回転するバズーカ腕（体の奥に描画）
  imageMode(CENTER);
  push();
  translate(SHOULDER_X, SHOULDER_Y);
  rotate(rad);
  // 肩のピボット位置に合わせて描画
  image(heroArm, 24, 0);
  pop();

  // キャラクター本体（腕の手前に描画）
  image(heroBody, HERO_X, HERO_Y);
  imageMode(CORNER);

  // 銃口のチャージオーラ
  if (charge > 0.05) {
    drawChargeAura(muzzleX, muzzleY, charge);
  }

  // 発射時のマズルフラッシュ
  if (muzzleFlash > 0) {
    drawMuzzleFlash(muzzleX, muzzleY, muzzleFlash);
    muzzleFlash--;
  }

  // パーティクル更新・描画
  updateParticles();

  // 弾スプライトの更新
  for (let i = shots.length - 1; i >= 0; i--) {
    const s = shots[i];
    if (frameCount % 2 === 0) {
      spawnTrailParticle(s.x, s.y);
    }
    if (s.x > width + 80 || s.y < -80 || s.y > height + 80) {
      s.remove();
      shots.splice(i, 1);
    }
  }

  allSprites.draw();

  // ドット吹き出しセリフ（発射時は「くらえっ！」、チャージ完了中は「準備OK!」）
  if (speechTimer > 0) {
    const popOffset = speechTimer > 49 ? (speechTimer - 49) * 2 : 0;
    drawSpeechBubble(HERO_X - 18, HERO_Y - 118, 'くらえっ！', popOffset);
    speechTimer--;
  } else if (charge >= 1.0) {
    drawSpeechBubble(HERO_X - 18, HERO_Y - 118, '準備OK！', 0);
  }

  pop();

  // 足元のチャージゲージ（キャラクターの頭上または右下）
  drawChargeMeter(angle, isHorizontal);

  if (showHud) {
    drawHud(angle);
  }
}

function fireChargeShot(mx, my) {
  const shot = new Sprite(mx, my, 64, 64);
  shot.collider = 'none';
  shot.addAnis(shotSheet, {
    fly: { row: 0, frames: 4, frameDelay: 4 }
  });
  shot.changeAni('fly');
  shot.scale = 1.45;
  shot.rotation = 0;
  const speed = 15;
  shot.vel.x = speed;
  shot.vel.y = 0;
  shots.push(shot);

  muzzleFlash = 8;
  shakeTimer = 10;
  speechTimer = 55;
  playFireSound();
  speakLine('くらえっ！');

  for (let i = 0; i < 18; i++) {
    const a = random(-0.7, 0.7);
    const spd = random(3, 9);
    particles.push({
      x: mx,
      y: my,
      vx: cos(a) * spd,
      vy: sin(a) * spd,
      size: random(6, 12),
      life: 20,
      maxLife: 20,
      color: i % 2 === 0 ? [255, 232, 84] : [110, 235, 255]
    });
  }
}

function spawnChargeParticles(mx, my, level) {
  const count = level >= 1.0 ? 3 : 1;
  for (let i = 0; i < count; i++) {
    const a = random(TWO_PI);
    const dist = random(28, 56);
    const px = mx + cos(a) * dist;
    const py = my + sin(a) * dist;
    particles.push({
      x: px,
      y: py,
      vx: (mx - px) * 0.14,
      vy: (my - py) * 0.14,
      size: level >= 1.0 ? random(6, 10) : random(4, 7),
      life: 10,
      maxLife: 10,
      color: level >= 1.0 ? [255, 232, 84] : [60, 210, 255]
    });
  }
}

function spawnTrailParticle(x, y) {
  particles.push({
    x: x + random(-8, 8),
    y: y + random(-8, 8),
    vx: random(-1.5, 0),
    vy: random(-0.6, 0.6),
    size: random(6, 11),
    life: 14,
    maxLife: 14,
    color: [120, 235, 255]
  });
}

function updateParticles() {
  noStroke();
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.life--;
    const alpha = map(p.life, 0, p.maxLife, 0, 255);
    fill(p.color[0], p.color[1], p.color[2], alpha);
    rect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
    if (p.life <= 0) {
      particles.splice(i, 1);
    }
  }
}

function drawChargeAura(mx, my, level) {
  push();
  noStroke();
  const pulse = sin(frameCount * 0.4) * 5;
  const r = 14 + level * 26 + pulse;
  if (level >= 1.0) {
    fill(255, 230, 80, 120);
    circle(mx, my, r * 1.4);
    fill(255, 255, 255, 210);
    circle(mx, my, r * 0.65);
  } else {
    fill(60, 200, 255, 110);
    circle(mx, my, r * 1.3);
    fill(200, 248, 255, 190);
    circle(mx, my, r * 0.55);
  }
  pop();
}

function drawMuzzleFlash(mx, my, timer) {
  push();
  noStroke();
  fill(255, 255, 255, timer * 30);
  circle(mx, my, timer * 12);
  fill(255, 230, 80, timer * 24);
  circle(mx, my, timer * 18);
  pop();
}

function drawSpeechBubble(x, y, label, popOffset = 0) {
  push();
  noStroke();
  const px = 4; // ドット単位
  const bw = 136; // 34ドット
  const bh = 44;  // 11ドット
  const bx = Math.round(x);
  const by = Math.round(y + popOffset);

  // 外枠（濃い紺）
  fill('#0f172a');
  rect(bx + px, by, bw - px * 2, bh);
  rect(bx, by + px, bw, bh - px * 2);

  // 内側（白）
  fill('#ffffff');
  rect(bx + px, by + px, bw - px * 2, bh - px * 2);

  // 下段のドット影
  fill('#dbeafe');
  rect(bx + px, by + bh - px * 2, bw - px * 2, px);

  // 吹き出しのしっぽ（左下向き・階段状ドット）
  const tx = bx + px * 5;
  const ty = by + bh;
  fill('#0f172a');
  rect(tx - px, ty, px * 4, px);
  rect(tx - px, ty + px, px * 3, px);
  rect(tx - px, ty + px * 2, px * 2, px);
  fill('#ffffff');
  rect(tx, ty - px, px * 2, px * 2);
  rect(tx, ty + px, px, px);

  // セリフ文字
  fill('#0f172a');
  textAlign(CENTER, CENTER);
  textStyle(BOLD);
  textSize(20);
  text(label, bx + bw / 2 + 2, by + bh / 2 - 1);
  pop();
}

function drawChargeMeter(angle, isHorizontal) {
  push();
  const bx = 64;
  const by = 468;
  const bw = 280;
  const bh = 20;

  noStroke();
  fill(12, 18, 38, 210);
  rect(bx - 4, by - 4, bw + 8, bh + 8, 6);

  fill(35, 50, 82);
  rect(bx, by, bw, bh, 4);

  if (charge > 0) {
    fill(charge >= 1.0 ? '#fde047' : '#38bdf8');
    rect(bx, by, bw * charge, bh, 4);
  }

  fill('#ffffff');
  textAlign(LEFT, BOTTOM);
  textSize(14);
  let msg = Sensor.isConnected
    ? 'X・Yを500付近（水平）にしてチャージ！'
    : 'バズーカを水平（-12°〜+12°）にしてチャージ！';
  if (charge >= 1.0) {
    fill('#fde047');
    msg = Sensor.isConnected
      ? 'MAX CHARGE! 腕を振り上げて発射！（Z反応）'
      : 'MAX CHARGE! 腕を上げると発射！（角度 +18°以上）';
  } else if (isHorizontal && charge > 0) {
    fill('#7dd3fc');
    msg = `CHARGING... ${Math.floor(charge * 100)}%`;
  }
  text(msg, bx, by - 8);
  pop();
}

function drawHud(angle) {
  push();
  noStroke();
  fill(12, 18, 38, 200);
  rect(14, 14, 590, 58, 10);

  fill('#ffffff');
  textAlign(LEFT, TOP);
  textSize(13);
  const degStr = (angle >= 0 ? '+' : '') + Math.round(angle) + '°';
  if (Sensor.isConnected) {
    text(
      `ADXL335接続中  |  角度: ${degStr}  (X:${Sensor.rawX} Y:${Sensor.rawY} Z:${Sensor.rawZ})  |  [C]水平リセット [I]上下反転`,
      26, 24
    );
  } else {
    text(
      `クリックでArduino接続  |  テスト: [↑/↓] 腕の角度(${degStr})  [H] HUD表示切替  [M] 音ON/OFF`,
      26, 24
    );
  }
  fill('#94a3b8');
  textSize(11);
  text('※ バズーカを水平にして [C] キーで0°を合わせられます ／ 撮影時は [H] キーで非表示', 26, 46);
  pop();
}

function ensureAudio() {
  if (!soundEnabled) return null;
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (Ctx) audioCtx = new Ctx();
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

function playChargeTick(level) {
  const ctx = ensureAudio();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = level >= 1.0 ? 'sine' : 'triangle';
  const baseFreq = level >= 1.0 ? 920 : 240 + level * 560;
  osc.frequency.setValueAtTime(baseFreq, now);
  osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.18, now + 0.09);
  gain.gain.setValueAtTime(level >= 1.0 ? 0.08 : 0.11, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.10);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.10);
}

function playChargeReady() {
  const ctx = ensureAudio();
  if (!ctx) return;
  const now = ctx.currentTime;
  [880, 1320].forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now + i * 0.05);
    gain.gain.setValueAtTime(0.16, now + i * 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.05 + 0.22);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + i * 0.05);
    osc.stop(now + i * 0.05 + 0.22);
  });
}

function playFireSound() {
  const ctx = ensureAudio();
  if (!ctx) return;
  const now = ctx.currentTime;

  // 重低音の砲撃スイープ
  const osc = ctx.createOscillator();
  const oscGain = ctx.createGain();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(240, now);
  osc.frequency.exponentialRampToValueAtTime(42, now + 0.38);
  oscGain.gain.setValueAtTime(0.28, now);
  oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
  osc.connect(oscGain);
  oscGain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.38);

  // 爆発ノイズ（ローパスフィルタ付き）
  const duration = 0.42;
  const sampleCount = Math.floor(ctx.sampleRate * duration);
  const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < sampleCount; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  const noise = ctx.createBufferSource();
  noise.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(1600, now);
  filter.frequency.exponentialRampToValueAtTime(180, now + duration);

  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(0.32, now);
  noiseGain.gain.exponentialRampToValueAtTime(0.001, now + duration);

  noise.connect(filter);
  filter.connect(noiseGain);
  noiseGain.connect(ctx.destination);
  noise.start(now);
  noise.stop(now + duration);
}

function speakLine(text) {
  if (!soundEnabled || !('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = 'ja-JP';
  utter.rate = 2.2;  // かなり早口（必要に応じて調整可）
  utter.pitch = 1.6;  // 高い声
  utter.volume = 1.0;
  window.speechSynthesis.speak(utter);
}

function mousePressed() {
  ensureAudio();
  if (!Sensor.isConnected) {
    Sensor.connect();
  }
}

function keyPressed() {
  ensureAudio();
  if (key === 'c' || key === 'C') {
    Sensor.calibrateHorizontal();
  } else if (key === 'i' || key === 'I') {
    Sensor.invertAngle = !Sensor.invertAngle;
  } else if (key === 'h' || key === 'H') {
    showHud = !showHud;
  } else if (key === 'm' || key === 'M') {
    soundEnabled = !soundEnabled;
  }
}
