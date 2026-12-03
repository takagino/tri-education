let ghost;
let ghostSheet;
let currentIndex = 0;

const animations = ["idle", "active", "special"];
const moveSpeed = 3;

function preload() {
  ghostSheet = loadImage("assets/ghost_sheet.png");
}

function setup() {
  new Canvas(500, 300);
  noSmooth();
  world.gravity.y = 0;

  ghost = new Sprite(250, 150, 100, 100);
  ghost.collider = "none";

  // スプライトシートを個別に切り出す
  for (let row = 0; row < 3; row++) {
    let frames = [];

    for (let col = 0; col < 4; col++) {
      let img = ghostSheet.get(9 + col * 100, 9 + row * 100, 100, 100);

      frames.push(img);
    }

    // 0 → 1 → 2 → 3 → 2 → 1
    ghost.addAni(
      animations[row],
      frames[0],
      frames[1],
      frames[2],
      frames[3],
      frames[2],
      frames[1],
    );
  }

  ghost.anis.frameDelay = 8;
  ghost.changeAni("idle");
}

function mousePressed() {
  if (!Sensor.isConnected) {
    Sensor.connect();
  }
}

function draw() {
  clear();
  drawBackground();

  let index = currentIndex;
  let mode = "KEYBOARD";
  let raw = "--";

  // Arduino接続時
  if (Sensor.isConnected) {
    Sensor.update();

    let v = Number(Sensor.rawValue);

    mode = "ARDUINO";
    raw = v;

    if (v > 500) {
      index = 2;
    } else if (v > 300) {
      index = 1;
    } else {
      index = 0;
    }

    ghost.mirror.x = false;
  } else {
    // キーボード操作
    if (kb.pressing("right")) {
      index = 2;
      ghost.mirror.x = false;
      ghost.x += moveSpeed;
    } else if (kb.pressing("left")) {
      index = 2;
      ghost.mirror.x = true;
      ghost.x -= moveSpeed;
    } else if (kb.pressing("up")) {
      index = 0;
      ghost.mirror.x = false;
    } else if (kb.pressing("down")) {
      index = 1;
      ghost.mirror.x = false;
    }
  }

  // 画面外に出ないようにする
  ghost.x = constrain(ghost.x, 50, width - 50);

  // アニメーションの切り替え
  if (currentIndex !== index) {
    ghost.changeAni(animations[index]);
    currentIndex = index;
  }

  drawUI(mode, raw, index);
}

// 背景
function drawBackground() {
  // 夜空のグラデーション
  for (let y = 0; y < height; y++) {
    let c = lerpColor(color("#29233f"), color("#b2a3cf"), y / height);

    stroke(c);
    line(0, y, width, y);
  }

  noStroke();

  // 月の光
  for (let i = 120; i > 0; i -= 10) {
    fill(255, 245, 210, 5);
    circle(400, 70, i);
  }

  // 月
  fill("#fff2ce");
  circle(400, 70, 55);

  // 星
  for (let i = 0; i < 35; i++) {
    let x = (i * 137 + 20) % width;
    let y = (i * 53 + 10) % 180;

    let alpha = map(sin(frameCount * 0.03 + i), -1, 1, 80, 220);

    fill(255, 255, 230, alpha);
    circle(x, y, (i % 3) + 1);
  }

  // 奥の丘
  fill("#75668f");
  ellipse(100, 300, 350, 150);
  ellipse(420, 300, 400, 180);

  // 手前の地面
  fill("#30283f");
  ellipse(250, 340, 800, 190);

  // 墓石
  drawGrave(65, 260, 0.8);
  drawGrave(145, 275, 0.6);
  drawGrave(355, 265, 0.7);
  drawGrave(440, 255, 1);

  // ゆっくり流れる霧
  for (let i = 0; i < 6; i++) {
    let x = ((frameCount * 0.3 + i * 110) % (width + 200)) - 100;

    fill(220, 210, 240, 18);
    ellipse(x, 240 + (i % 3) * 18, 200, 35);
  }
}

// 墓石
function drawGrave(x, y, s) {
  push();

  translate(x, y);
  scale(s);

  noStroke();
  fill("#51465f");
  rect(-14, -42, 28, 42, 14, 14, 0, 0);

  stroke("#30283f");
  strokeWeight(2);
  line(0, -32, 0, -15);
  line(-6, -26, 6, -26);

  pop();
}

// 画面表示
function drawUI(mode, raw, index) {
  noStroke();
  fill("#ffffff");

  textAlign(LEFT, TOP);
  textSize(10);
  text("GHOST NIGHT", 16, 14);

  fill(255, 255, 255, 160);
  textSize(9);
  text(`MODE : ${mode}`, 16, 32);
  text(`RAW  : ${raw}`, 16, 45);
  text(`STATE: ${animations[index]}`, 16, 58);

  textAlign(CENTER, CENTER);
  textSize(10);

  if (!Sensor.isConnected) {
    text("← → MOVE    ↑ IDLE    ↓ ACTIVE", width / 2, height - 28);

    text("CLICK TO CONNECT ARDUINO", width / 2, height - 13);
  } else {
    text("ARDUINO CONNECTED", width / 2, height - 15);
  }
}
