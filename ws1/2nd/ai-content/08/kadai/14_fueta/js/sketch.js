// キャラクター表示・移動・アニメーション
const CANVAS_W = 640;
const CANVAS_H = 360;
const CHARACTER_SIZE = 144;           // 元画像48pxを3倍で表示
const FLOOR_Y = CANVAS_H - 42;        // 床の上端
const NEAR_THRESHOLD = 0.55;          // これ以上で「近い」
const FAR_THRESHOLD = 0.42;           // これ以下で「遠い」
const WALK_SPEED = 1.8;
const WALK_FRAME_MS = 150;

let sprites = {};
let characterX = CANVAS_W / 2;
let facing = -1;      // -1 = 左向き（元画像の向き） / 1 = 右向き（反転して表示）
let targetX = CANVAS_W / 2;
let isNear = false;
let walkFrame = 0;
let lastWalkFrameAt = 0;
let nextBlinkAt = 0;
let blinkUntil = 0;
let keyNear = false;  // スペースキーで近づいた状態を擬似的に作る（動作確認用）

function preload() {
  sprites.idle = loadImage('assets/character_idle.png');
  sprites.smile = loadImage('assets/character_smile.png');               // 使い道未定
  sprites.smileStretch = loadImage('assets/character_smile_stretch.png'); // 使い道未定
  sprites.blink = loadImage('assets/character_blink.png');
  sprites.walkMid = loadImage('assets/walk_mid.png');
  sprites.walkRightFoot = loadImage('assets/walk_rightfoot.png');
  sprites.walkLeftFoot = loadImage('assets/walk_leftfoot.png');
}

function setup() {
  createCanvas(CANVAS_W, CANVAS_H);
  pixelDensity(1);
  imageMode(CENTER);
  noSmooth(); // ドット絵をぼかさない
  nextBlinkAt = millis() + random(2500, 5500);
  pickNewTarget();

  const button = document.getElementById('connectButton');
  button.addEventListener('click', async () => {
    button.disabled = true;
    button.textContent = '接続中...';
    const connected = await Sensor.connect();
    button.textContent = connected ? 'Arduino接続中' : 'もう一度接続';
    button.disabled = false;
  });
}

function keyPressed() {
  if (key === ' ') keyNear = !keyNear; // スペースで 近い/遠い 切り替え
  return false;
}

function draw() {
  background('#1a1f36');
  drawFloor();

  Sensor.update();

  if (Sensor.isConnected) {
    // 少し幅を持たせた閾値で、境界付近のガタつきを抑える
    if (!isNear && Sensor.value >= NEAR_THRESHOLD) isNear = true;
    if (isNear && Sensor.value <= FAR_THRESHOLD) isNear = false;
  } else {
    // 未接続時はスペースキーで近い/遠いを試せる
    isNear = keyNear;
  }

  if (isNear) {
    drawStandingCharacter();
  } else {
    moveAndDrawWalkingCharacter();
  }

  drawSensorInfo();
}

// 歩き回る先をランダムに決める
function pickNewTarget() {
  const margin = CHARACTER_SIZE * 0.55;
  do {
    targetX = random(margin, CANVAS_W - margin);
  } while (abs(targetX - characterX) < 120);
}

function moveAndDrawWalkingCharacter() {
  const margin = CHARACTER_SIZE * 0.55;
  characterX = constrain(characterX, margin, CANVAS_W - margin);

  if (abs(targetX - characterX) <= WALK_SPEED) {
    pickNewTarget(); // 目的地に着いたら次の場所へ
  }
  facing = targetX < characterX ? -1 : 1;
  characterX += facing * WALK_SPEED;

  if (millis() - lastWalkFrameAt > WALK_FRAME_MS) {
    walkFrame = (walkFrame + 1) % 4;
    lastWalkFrameAt = millis();
  }

  // 中割りを挟み、右足・左足を交互に見せる
  const frames = [sprites.walkMid, sprites.walkRightFoot, sprites.walkMid, sprites.walkLeftFoot];
  drawCharacter(frames[walkFrame], facing);
}

function drawStandingCharacter() {
  const now = millis();
  walkFrame = 0;
  targetX = characterX; // 立ち止まった位置から、次に遠くなったとき新しく歩き出す

  // たまに瞬き（ときどき2回続けて）
  if (now >= nextBlinkAt && now >= blinkUntil) {
    blinkUntil = now + 160;
    nextBlinkAt = now + (random() < 0.25 ? 320 : random(2600, 5200));
  }

  const isBlinking = now < blinkUntil;
  // 正面向きなので左右反転しない
  drawCharacter(isBlinking ? sprites.blink : sprites.idle, -1);
}

function drawCharacter(sprite, direction) {
  push();
  // 画像の足元(48px中47px目)が床の線に乗るように配置
  const footOffset = CHARACTER_SIZE * (47 / 48) - CHARACTER_SIZE / 2;
  translate(characterX, FLOOR_Y - footOffset);
  // 歩き画像は左向き。右へ進むときだけ左右反転する
  scale(direction === 1 ? -1 : 1, 1);
  image(sprite, 0, 0, CHARACTER_SIZE, CHARACTER_SIZE);
  pop();
}

function drawFloor() {
  noStroke();
  fill('#252c49');
  rect(0, FLOOR_Y, CANVAS_W, CANVAS_H - FLOOR_Y);
  stroke('#414968');
  strokeWeight(2);
  line(0, FLOOR_Y, CANVAS_W, FLOOR_Y);
}

function drawSensorInfo() {
  noStroke();
  fill(255);
  textSize(13);
  textAlign(LEFT, TOP);
  const status = Sensor.isConnected
    ? `接続中 / 値: ${Sensor.rawValue} / 近さ: ${Sensor.value.toFixed(2)}`
    : '未接続（スペースキーで 近い/遠い を切り替えて確認できます）';
  text(status, 16, 14);
  text(isNear ? '待機中（近い）' : '歩行中（遠い）', 16, 34);
}
