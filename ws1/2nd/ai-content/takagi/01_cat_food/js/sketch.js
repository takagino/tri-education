// 町並みと猫のえさやり（左右2つの距離センサー連携）
let townBg;
let catSheet;
let foodSheet;
let cloudSheet;
let cat;
let leftFood;
let rightFood;
let clouds = [];

const CENTER_X = 480;
const CAT_Y = 428;
const FOOD_Y = 456;
const LEFT_FOOD_X = 180;
const RIGHT_FOOD_X = 780;
const WALK_SPEED = 3.2;
const HAPPY_LINES = [
  { label: 'お腹いっぱい🎵', speech: 'おなかいっぱい！' },
  { label: 'ありがとう❤️', speech: 'ありがとう！' },
  { label: '美味しかった❤️', speech: 'おいしかった！' },
  { label: 'もっと欲しい🥺', speech: 'もっとほしい！' },
  { label: 'ふわふわー❤️', speech: 'ふわふわー！' },
  { label: 'シェフを呼んでくれ', speech: 'シェフをよんでくれ！' }
];

let prevHasLeft = false;
let prevHasRight = false;
let activeSide = null; // 'left' | 'right' | null（後から置いた側を優先）
let eatTimer = 0;
let isHappy = false;
let speechTimer = 0;
let speechText = '';
let showHud = true;
let soundEnabled = true;
let audioCtx = null;

function preload() {
  townBg = loadImage('assets/town_bg.png');
  catSheet = loadImage('assets/cat_sheet.png');
  foodSheet = loadImage('assets/food_sheet.png');
  cloudSheet = loadImage('assets/cloud_sheet.png');
}

function setup() {
  new Canvas(960, 540);
  noSmooth(); // ドット絵をくっきり表示

  // ぷかぷか流れる雲スプライト
  createClouds();

  // 左のえさスプライト
  leftFood = createFoodSprite(LEFT_FOOD_X, FOOD_Y);
  // 右のえさスプライト
  rightFood = createFoodSprite(RIGHT_FOOD_X, FOOD_Y);

  // 猫スプライト
  cat = new Sprite(CENTER_X, CAT_Y, 64, 64);
  cat.collider = 'none';
  cat.anis.frameDelay = 10;
  cat.addAnis(catSheet, {
    idle: { row: 0, frames: 4, frameDelay: 14 },
    walk: { row: 1, frames: 4, frameDelay: 8 },
    eat: { row: 2, frames: 4, frameDelay: 9 },
    happy: { row: 3, frames: 4, frameDelay: 12 }
  });
  cat.scale = 1.8;
  cat.changeAni('idle');
}

function createClouds() {
  const configs = [
    { x: 120, y: 68, type: 'c0', scale: 1.05, speed: 0.32, phase: 0.0 },
    { x: 340, y: 105, type: 'c2', scale: 0.90, speed: 0.22, phase: 1.4 },
    { x: 540, y: 58, type: 'c1', scale: 1.15, speed: 0.42, phase: 2.7 },
    { x: 760, y: 95, type: 'c0', scale: 0.85, speed: 0.28, phase: 4.1 },
    { x: 930, y: 62, type: 'c1', scale: 1.00, speed: 0.36, phase: 5.3 }
  ];

  for (const cfg of configs) {
    const c = new Sprite(cfg.x, cfg.y, 128, 64);
    c.collider = 'none';
    c.addAnis(cloudSheet, {
      c0: { row: 0, col: 0, frames: 1 },
      c1: { row: 0, col: 1, frames: 1 },
      c2: { row: 0, col: 2, frames: 1 }
    });
    c.scale = cfg.scale;
    c.changeAni(cfg.type);
    c.baseY = cfg.y;
    c.speed = cfg.speed;
    c.phase = cfg.phase;
    clouds.push(c);
  }
}

function updateClouds() {
  for (const c of clouds) {
    c.x += c.speed;
    c.y = c.baseY + sin(frameCount * 0.02 + c.phase) * 3;
    if (c.x > width + 90) {
      c.x = -90;
    }
  }
}

function createFoodSprite(x, y) {
  const food = new Sprite(x, y, 64, 64);
  food.collider = 'none';
  food.anis.frameDelay = 12;
  food.addAnis(foodSheet, {
    full: { row: 0, frames: 4, frameDelay: 12 },
    eating: { row: 1, frames: 4, frameDelay: 22 }
  });
  food.scale = 1.35;
  food.anis.eating.looping = false;
  food.changeAni('full');
  food.visible = false;
  return food;
}

function draw() {
  image(townBg, 0, 0, width, height);
  updateClouds();

  Sensor.update();
  const hasLeft = Sensor.hasLeft;
  const hasRight = Sensor.hasRight;

  // お皿を新しく置いた瞬間は、その側を優先し「full」にリセット（反対側は非表示）
  if (hasLeft && !prevHasLeft) {
    activeSide = 'left';
    leftFood.changeAni('full');
    leftFood.ani.frame = 0;
    leftFood.ani.play();
    isHappy = false;
    eatTimer = 0;
    speechText = 'わーい🎵';
    speechTimer = 55;
    speakLine('わーい！');
  } else if (!hasLeft && prevHasLeft && activeSide === 'left') {
    activeSide = hasRight ? 'right' : null;
    isHappy = false;
    eatTimer = 0;
  }

  if (hasRight && !prevHasRight) {
    activeSide = 'right';
    rightFood.changeAni('full');
    rightFood.ani.frame = 0;
    rightFood.ani.play();
    isHappy = false;
    eatTimer = 0;
    speechText = 'わーい🎵';
    speechTimer = 55;
    speakLine('わーい！');
  } else if (!hasRight && prevHasRight && activeSide === 'right') {
    activeSide = hasLeft ? 'left' : null;
    isHappy = false;
    eatTimer = 0;
  }

  prevHasLeft = hasLeft;
  prevHasRight = hasRight;

  // 優先側のお皿だけを表示し、猫のターゲットにする
  const showLeft = activeSide === 'left' && hasLeft;
  const showRight = activeSide === 'right' && hasRight;
  leftFood.visible = showLeft;
  rightFood.visible = showRight;

  let targetFood = null;
  if (showLeft) {
    targetFood = leftFood;
  } else if (showRight) {
    targetFood = rightFood;
  }

  if (targetFood) {
    const dx = targetFood.x - cat.x;
    const eatStopDist = 36;

    if (abs(dx) > eatStopDist) {
      // えさに近づく
      const dir = dx > 0 ? 1 : -1;
      cat.x += dir * WALK_SPEED;
      cat.mirror.x = dir < 0;
      cat.changeAni('walk');
      isHappy = false;
      eatTimer = 0;
    } else {
      // えさに重なったら食べる
      cat.mirror.x = dx < 0;
      if (!isHappy) {
        cat.changeAni('eat');
        if (targetFood.ani.name !== 'eating') {
          targetFood.changeAni('eating');
          targetFood.ani.frame = 0;
          targetFood.ani.play();
        }
        eatTimer++;
        if (eatTimer % 14 === 1) {
          playMunchSound();
        }
        if (eatTimer > 95) {
          isHappy = true;
          playCuteCrySound();
          const line = random(HAPPY_LINES);
          speechText = line.label;
          speechTimer = 55;
          speakLine(line.speech);
        }
      } else {
        cat.changeAni('happy');
      }
    }
  } else {
    // お皿がどかされたら真ん中に移動して待機
    const dx = CENTER_X - cat.x;
    if (abs(dx) > WALK_SPEED) {
      const dir = dx > 0 ? 1 : -1;
      cat.x += dir * WALK_SPEED;
      cat.mirror.x = dir < 0;
      cat.changeAni('walk');
    } else {
      cat.x = CENTER_X;
      cat.mirror.x = false;
      cat.changeAni('idle');
    }
  }

  allSprites.draw();

  if (speechTimer > 0) {
    const popOffset = speechTimer > 49 ? (speechTimer - 49) * 2 : 0;
    const bx = constrain(cat.x - 18, 12, width - 148);
    drawSpeechBubble(bx, cat.y - 110, speechText, popOffset);
    speechTimer--;
  }

  if (showHud) {
    drawHud(hasLeft, hasRight);
  }
}

function drawHud(hasLeft, hasRight) {
  push();
  noStroke();
  fill(20, 26, 44, 180);
  rect(14, 14, 520, 56, 10);

  fill('#ffffff');
  textAlign(LEFT, TOP);
  textSize(13);
  if (Sensor.isConnected) {
    text(
      `Arduino接続中  |  左センサー: ${Sensor.leftRaw} (${hasLeft ? 'お皿あり' : 'なし'})  /  右センサー: ${Sensor.rightRaw} (${hasRight ? 'お皿あり' : 'なし'})`,
      26, 24
    );
  } else {
    text(
      'クリックでArduino接続  |  テスト操作: [1] 左のお皿  [2] 右のお皿  [H] 表示切替',
      26, 24
    );
  }
  fill('#cbd5e1');
  textSize(11);
  text('※ 撮影時は [H] キーでこの案内を非表示にできます', 26, 45);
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

// 餌を食べている時の「もぐもぐ」効果音
function playMunchSound() {
  const ctx = ensureAudio();
  if (!ctx) return;
  const now = ctx.currentTime;
  const pitchScale = 0.92 + Math.random() * 0.16;

  // 柔らかい咀嚼のぽこっという音
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(190 * pitchScale, now);
  osc.frequency.exponentialRampToValueAtTime(280 * pitchScale, now + 0.035);
  osc.frequency.exponentialRampToValueAtTime(135 * pitchScale, now + 0.09);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.14, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.095);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.10);

  // 軽い食べ応えのノイズ（ローパス）
  const duration = 0.06;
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
  filter.frequency.setValueAtTime(750, now);

  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(0.07, now);
  noiseGain.gain.exponentialRampToValueAtTime(0.001, now + duration);

  noise.connect(filter);
  filter.connect(noiseGain);
  noiseGain.connect(ctx.destination);
  noise.start(now);
  noise.stop(now + duration);
}

// 食べた後の可愛い「キュー♪」という鳴き声
function playCuteCrySound() {
  const ctx = ensureAudio();
  if (!ctx) return;
  const now = ctx.currentTime;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(700, now);
  osc.frequency.exponentialRampToValueAtTime(1260, now + 0.11);
  osc.frequency.exponentialRampToValueAtTime(1020, now + 0.34);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.22, now + 0.03);
  gain.gain.setValueAtTime(0.20, now + 0.16);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.37);

  // ほんのり倍音を重ねて可愛らしさを足す
  const sub = ctx.createOscillator();
  const subGain = ctx.createGain();
  sub.type = 'triangle';
  sub.frequency.setValueAtTime(1400, now);
  sub.frequency.exponentialRampToValueAtTime(2520, now + 0.11);
  sub.frequency.exponentialRampToValueAtTime(2040, now + 0.34);

  subGain.gain.setValueAtTime(0.001, now);
  subGain.gain.linearRampToValueAtTime(0.05, now + 0.03);
  subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);

  sub.connect(subGain);
  subGain.connect(ctx.destination);
  sub.start(now);
  sub.stop(now + 0.35);
}

function drawSpeechBubble(x, y, label, popOffset = 0) {
  push();
  noStroke();
  textAlign(CENTER, CENTER);
  textStyle(BOLD);
  textSize(20);

  const px = 4; // ドット単位
  const bw = Math.max(136, Math.ceil((textWidth(label) + px * 8) / px) * px);
  const bh = 44;  // 11ドット
  const bx = Math.round(constrain(x, 12, width - bw - 12));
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
  text(label, bx + bw / 2 + 2, by + bh / 2 - 1);
  pop();
}

function speakLine(text) {
  if (!soundEnabled || !('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = 'ja-JP';
  utter.rate = 2.2;  // かなり早口
  utter.pitch = 1.6; // 高い声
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
  if (key === '1' || keyCode === 49 || key === 'a' || key === 'A') {
    Sensor.simLeft = !Sensor.simLeft;
    if (Sensor.simLeft) Sensor.simRight = false;
  } else if (key === '2' || keyCode === 50 || key === 'd' || key === 'D') {
    Sensor.simRight = !Sensor.simRight;
    if (Sensor.simRight) Sensor.simLeft = false;
  } else if (key === 'h' || key === 'H') {
    showHud = !showHud;
  } else if (key === 'm' || key === 'M') {
    soundEnabled = !soundEnabled;
  }
}
