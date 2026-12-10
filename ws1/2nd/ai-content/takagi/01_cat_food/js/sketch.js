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

let prevHasLeft = false;
let prevHasRight = false;
let activeSide = null; // 'left' | 'right' | null（後から置いた側を優先）
let eatTimer = 0;
let isHappy = false;
let showHud = true;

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
    idle:  { row: 0, frames: 4, frameDelay: 14 },
    walk:  { row: 1, frames: 4, frameDelay: 8 },
    eat:   { row: 2, frames: 4, frameDelay: 9 },
    happy: { row: 3, frames: 4, frameDelay: 12 }
  });
  cat.scale = 1.8;
  cat.changeAni('idle');
}

function createClouds() {
  const configs = [
    { x: 120, y: 68,  type: 'c0', scale: 1.05, speed: 0.32, phase: 0.0 },
    { x: 340, y: 105, type: 'c2', scale: 0.90, speed: 0.22, phase: 1.4 },
    { x: 540, y: 58,  type: 'c1', scale: 1.15, speed: 0.42, phase: 2.7 },
    { x: 760, y: 95,  type: 'c0', scale: 0.85, speed: 0.28, phase: 4.1 },
    { x: 930, y: 62,  type: 'c1', scale: 1.00, speed: 0.36, phase: 5.3 }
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
    full:   { row: 0, frames: 4, frameDelay: 12 },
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
        if (eatTimer > 95) {
          isHappy = true;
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

function mousePressed() {
  if (!Sensor.isConnected) {
    Sensor.connect();
  }
}

function keyPressed() {
  if (key === '1' || keyCode === 49 || key === 'a' || key === 'A') {
    Sensor.simLeft = !Sensor.simLeft;
    if (Sensor.simLeft) Sensor.simRight = false;
  } else if (key === '2' || keyCode === 50 || key === 'd' || key === 'D') {
    Sensor.simRight = !Sensor.simRight;
    if (Sensor.simRight) Sensor.simLeft = false;
  } else if (key === 'h' || key === 'H') {
    showHud = !showHud;
  }
}
