let proximity = 0;
let manualValue = 0;
let level = 0;
let previousLevel = -1;
let logs = [];
let started = false;
let scanAngle = 0;
let countdownStart = null;
let isLockdown = false;
let connectButton;
let incidentType = null;
let incidentStart = 0;
let entityImage;

const LOCKDOWN_TIME = 5000;

const colors = ["#A0B6A6", "#C6C18B", "#D9A054", "#E65850"];

const statuses = [
  "SYSTEM OPERATIONAL",
  "SUBJECT DETECTED",
  "UNAUTHORIZED ACCESS",
  "FACILITY LOCKDOWN",
];

const messages = [
  "全収容区画、正常。監視を継続します。",
  "未登録の生命反応を検知しました。",
  "警告。これ以上近づかないでください。",
  "緊急警告。5秒後に第7区画を封鎖します。",
];

function preload() {
  entityImage = loadImage("assets/entity.png");
}

function setup() {
  createCanvas(windowWidth, windowHeight);
  textFont("monospace");
  frameRate(60);

  connectButton = createButton("CONNECT ARDUINO");

  connectButton.position(40, 125);

  connectButton.style("background", "#0B100E");
  connectButton.style("color", "#A0B6A6");
  connectButton.style("border", "1px solid #A0B6A6");
  connectButton.style("padding", "12px 20px");
  connectButton.style("font-family", "monospace");
  connectButton.style("cursor", "pointer");
  connectButton.style("z-index", "100");

  connectButton.mousePressed(() => {
    if (!Sensor.isConnected) {
      Sensor.connect();
    }
  });
}
function draw() {
  background("#0B100E");

  if (!started) {
    drawStartScreen();
    return;
  }

  updateSensor();
  updateLevel();

  // 緊急封鎖画面
  if (level === 3) {
    updateConnectButton();
    drawLockdown();
    return;
  }

  // 安全圏に戻ったらリセット
  countdownStart = null;
  isLockdown = false;
  incidentType = null;
  incidentStart = 0;

  updateConnectButton();

  // 通常の監視画面
  const c = colors[level];

  drawGrid(c);
  drawHeader(c);
  drawRadar(c);
  drawInformation(c);
  drawStatus(c);
  drawLogs(c);
  drawConnection(c);
  drawScanlines();
}

// センサーの値を取得
function updateSensor() {
  Sensor.update();

  if (Sensor.isConnected) {
    proximity = Sensor.value * 1023;
  } else {
    proximity = lerp(proximity, manualValue, 0.08);
  }
}
// 警戒レベル
function updateLevel() {
  if (proximity >= 750) {
    level = 3;
  } else if (proximity >= 500) {
    level = 2;
  } else if (proximity >= 250) {
    level = 1;
  } else {
    level = 0;
  }

  // 状態が変化したときだけ実行
  if (level !== previousLevel) {
    speak(messages[level]);
    addLog(statuses[level]);

    previousLevel = level;
  }
}

// 音声読み上げ
function speak(message) {
  if (!("speechSynthesis" in window)) return;

  speechSynthesis.cancel();

  const voice = new SpeechSynthesisUtterance(message);

  voice.lang = "ja-JP";
  voice.rate = 0.85;
  voice.pitch = 0.65;
  voice.volume = 1;

  speechSynthesis.speak(voice);
}

// 緊急通知
function sendNotification() {
  if ("Notification" in window && Notification.permission === "granted") {
    new Notification("AREA 07 / 緊急警報", {
      body: "未登録の生命反応を検知。第7区画を封鎖しました。",
    });
  }
}

// 背景グリッド
function drawGrid(c) {
  stroke(c + "12");
  strokeWeight(1);

  for (let x = 0; x < width; x += 40) {
    line(x, 0, x, height);
  }

  for (let y = 0; y < height; y += 40) {
    line(0, y, width, y);
  }
}

// ヘッダー
function drawHeader(c) {
  noStroke();
  fill(c);
  textAlign(LEFT, TOP);

  textSize(36);
  text("AREA / 07", 40, 30);

  textSize(12);
  text("DEPARTMENT OF ANOMALOUS RESEARCH", 42, 80);

  textAlign(RIGHT, TOP);
  text("CLASSIFIED // LEVEL 5", width - 40, 40);
  text("INTERNAL NETWORK", width - 40, 65);

  stroke(c + "66");
  line(40, 110, width - 40, 110);
}

// レーダー
function drawRadar(c) {
  push();

  translate(width * 0.35, height * 0.45);

  const r = min(width * 0.22, height * 0.25);

  noFill();
  strokeWeight(1);

  // 同心円
  for (let i = 1; i <= 4; i++) {
    stroke(c + "55");
    circle(0, 0, (r * 2 * i) / 4);
  }

  // 放射状の線
  for (let i = 0; i < 12; i++) {
    const a = (TWO_PI / 12) * i;

    line(0, 0, cos(a) * r, sin(a) * r);
  }

  // 回転するスキャンライン
  scanAngle += 0.025;

  for (let i = 0; i < 60; i++) {
    const a = scanAngle - i * 0.015;
    const col = color(c);

    col.setAlpha(map(i, 0, 60, 180, 0));

    stroke(col);

    line(0, 0, cos(a) * r, sin(a) * r);
  }

  // 検知対象
  if (level > 0) {
    const targetR = map(proximity, 0, 1023, r, 10);

    const tx = cos(-PI / 3) * targetR;
    const ty = sin(-PI / 3) * targetR;

    noStroke();
    fill(c);
    circle(tx, ty, 8);

    noFill();
    stroke(c);

    const pulse = 20 + sin(frameCount * 0.1) * 8;
    circle(tx, ty, pulse);

    rectMode(CENTER);
    rect(tx, ty, 24, 24);
  }

  noStroke();
  fill(c);
  textAlign(CENTER);
  textSize(12);
  text("PROXIMITY MONITOR", 0, r + 30);

  pop();
}

// 右側の監視情報
function drawInformation(c) {
  const x = width * 0.65;
  const y = height * 0.25;

  noStroke();
  fill(c);
  textAlign(LEFT, TOP);

  textSize(12);
  text("SECTOR IDENTIFICATION", x, y);

  textSize(42);
  text("B-07", x, y + 25);

  textSize(12);
  text("SENSOR INPUT", x, y + 95);

  textSize(36);
  text(nf(proximity, 4, 0), x, y + 120);

  textSize(12);
  text("ALERT LEVEL", x, y + 180);

  for (let i = 0; i < 4; i++) {
    fill(i <= level ? c : c + "22");
    rect(x + i * 45, y + 205, 36, 12);
  }

  fill(c);
  textSize(12);
  text("CONTAINMENT STATUS", x, y + 245);

  textSize(20);
  text(level === 3 ? "LOCKDOWN" : "SECURED", x, y + 270);
}

// 下部のステータス
function drawStatus(c) {
  const y = height * 0.73;

  stroke(c);
  strokeWeight(1);
  fill(c + "10");
  rect(40, y, width - 80, 85);

  noStroke();
  fill(c);
  textAlign(CENTER, CENTER);

  textSize(min(28, width / 30));
  text(statuses[level], width / 2, y + 28);

  textSize(12);
  text("SECURITY PROTOCOL / 0" + (level + 1), width / 2, y + 60);
}

// ログの追加
function addLog(message) {
  const time = new Date().toLocaleTimeString("ja-JP");

  logs.unshift(`[${time}] ${message}`);

  if (logs.length > 3) {
    logs.pop();
  }
}

// ログ表示
function drawLogs(c) {
  noStroke();
  fill(c);
  textAlign(LEFT, TOP);
  textSize(11);

  const y = height * 0.73 + 100;

  text("SYSTEM EVENT LOG", 40, y);

  logs.forEach((log, i) => {
    text(log, 40, y + 22 + i * 17);
  });
}

// ブラウン管風の走査線
function drawScanlines() {
  noStroke();
  fill(0, 35);

  for (let y = 0; y < height; y += 4) {
    rect(0, y, width, 1);
  }
}

// 緊急時の画面演出
function drawEmergency(c) {
  noFill();
  stroke(c);
  strokeWeight(4);
  rect(3, 3, width - 6, height - 6);

  noStroke();
  fill(c + "0A");
  rect(0, 0, width, height);
}

// 起動画面
function drawStartScreen() {
  const c = colors[0];

  drawGrid(c);

  noStroke();
  fill(c);
  textAlign(CENTER, CENTER);

  textSize(14);
  text("DEPARTMENT OF ANOMALOUS RESEARCH", width / 2, height / 2 - 100);

  textSize(64);
  text("AREA / 07", width / 2, height / 2 - 35);

  textSize(14);
  text("CLASSIFIED SECURITY TERMINAL", width / 2, height / 2 + 25);

  noFill();
  stroke(c);
  rectMode(CENTER);
  rect(width / 2, height / 2 + 100, 240, 48);
  rectMode(CORNER);

  noStroke();
  fill(c);
  text("INITIALIZE SYSTEM", width / 2, height / 2 + 100);

  textSize(11);
  text("CLICK TO START", width / 2, height / 2 + 150);
}

function drawConnection(c) {
  noStroke();
  textAlign(RIGHT, BOTTOM);
  textSize(12);

  fill(Sensor.isConnected ? "#8FE3A1" : c);

  text(
    Sensor.isConnected ? "● SENSOR ONLINE" : "○ SIMULATION MODE",
    width - 40,
    height - 45,
  );

  fill(c);
  textSize(10);

  text(
    Sensor.isConnected
      ? "ARDUINO / SERIAL 9600"
      : "[C] CONNECT ARDUINO / [↑↓] TEST",
    width - 40,
    height - 25,
  );
}

// クリックでシステム起動
function mousePressed() {
  if (!started) {
    started = true;

    speak("セキュリティシステムを起動します。");

    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }
  }
}

// Arduino未接続時のテスト操作
function keyPressed() {
  // Arduino接続
  if (key === "c" || key === "C") {
    if (!Sensor.isConnected) {
      Sensor.connect();
    }
    return false;
  }

  // Arduino未接続時のテスト操作
  if (Sensor.isConnected) return;

  if (keyCode === UP_ARROW) {
    manualValue = min(manualValue + 100, 1023);
    return false;
  }

  if (keyCode === DOWN_ARROW) {
    manualValue = max(manualValue - 100, 0);
    return false;
  }

  if (key === "1") manualValue = 0;
  if (key === "2") manualValue = 350;
  if (key === "3") manualValue = 600;
  if (key === "4") manualValue = 900;
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}

function drawLockdown() {
  push();

  const c = "#E65850";

  if (countdownStart === null) {
    countdownStart = millis();
  }

  const elapsed = millis() - countdownStart;
  const remaining = max(0, LOCKDOWN_TIME - elapsed);
  const seconds = ceil(remaining / 1000);

  // 封鎖完了時に一度だけ実行
  if (remaining <= 0 && !isLockdown) {
    isLockdown = true;
    incidentStart = millis();

    const chance = random();

    if (chance < 0.4) {
      incidentType = "signalLost";

      speak("通信エラー。接続が失われました。");
    } else if (chance < 0.8) {
      incidentType = "breach";

      speak("収容違反発生。直ちに避難してください。");
    } else {
      incidentType = "entity";

      // 音声を停止して不気味な静寂を演出
      window.speechSynthesis.cancel();
    }

    addLog("INCIDENT: " + incidentType);
    sendNotification();
  }

  // 異常事態の専用画面に切り替え
  if (isLockdown) {
    switch (incidentType) {
      case "signalLost":
        drawSignalLost();
        break;

      case "breach":
        drawContainmentBreach();
        break;

      case "entity":
        drawUnknownEntity();
        break;
    }

    pop();
    return;
  }

  // 背景
  background("#160909");
  drawGrid(c);

  // 外枠
  noFill();
  stroke(c);
  strokeWeight(2);
  rect(15, 15, width - 30, height - 30);

  // ヘッダー
  noStroke();
  fill(c);
  textAlign(LEFT, TOP);

  textSize(30);
  text("AREA / 07", 40, 35);

  textSize(12);
  text("CLASSIFIED SECURITY TERMINAL", 42, 75);

  // 右上
  textAlign(RIGHT, TOP);
  text("EMERGENCY PROTOCOL / 07", width - 40, 40);

  // メイン表示
  textAlign(CENTER, CENTER);

  textSize(min(width * 0.025, 24));

  text(
    isLockdown ? "FACILITY LOCKDOWN" : "EMERGENCY PROTOCOL INITIATED",
    width / 2,
    height * 0.28,
  );

  // 巨大なカウントダウン
  textSize(min(width * 0.2, height * 0.3));

  text("00:" + nf(seconds, 2), width / 2, height * 0.46);

  // サブテキスト
  textSize(min(width * 0.025, 22));

  text(
    isLockdown ? "ALL ACCESS RESTRICTED" : "UNTIL FACILITY LOCKDOWN",
    width / 2,
    height * 0.62,
  );

  // プログレスバー
  const barWidth = width * 0.6;
  const barX = (width - barWidth) / 2;
  const barY = height * 0.69;

  noStroke();
  fill(c + "22");
  rect(barX, barY, barWidth, 8);

  fill(c);
  rect(barX, barY, barWidth * (remaining / LOCKDOWN_TIME), 8);

  // 警告メッセージ
  textSize(16);

  text(
    isLockdown ? "RETREAT TO SAFE ZONE" : "STEP BACK IMMEDIATELY",
    width / 2,
    height * 0.8,
  );

  // 下部の日本語
  textSize(13);

  text(
    isLockdown
      ? "安全区域まで離れてください"
      : "警告：直ちにセンサーから離れてください",
    width / 2,
    height * 0.85,
  );

  drawScanlines();

  pop();
}

function updateConnectButton() {
  // カウントダウン中・異常事態発生中は非表示
  if (level === 3 || isLockdown) {
    connectButton.hide();
    return;
  }

  // 通常監視画面では表示
  connectButton.show();

  const c = colors[level];

  connectButton.style("color", c);
  connectButton.style("border", `1px solid ${c}`);
  connectButton.style("background", c + "10");

  connectButton.html(
    Sensor.isConnected ? "● ARDUINO ONLINE" : "CONNECT ARDUINO",
  );
}

function drawSignalLost() {
  push();

  background("#080808");

  // 砂嵐
  noStroke();

  for (let i = 0; i < 400; i++) {
    fill(255, random(10, 70));

    rect(random(width), random(height), random(5, 100), random(1, 4));
  }

  // 横方向のグリッチ
  for (let i = 0; i < 5; i++) {
    fill(255, random(10, 30));
    rect(0, random(height), width, random(2, 12));
  }

  fill("#BBBBBB");
  textAlign(CENTER, CENTER);

  textSize(14);
  text("SYSTEM ERROR / 0701", width / 2, height * 0.2);

  textSize(min(width * 0.09, 100));
  text("SIGNAL LOST", width / 2, height * 0.45);

  textSize(18);
  text("CONNECTION TERMINATED", width / 2, height * 0.57);

  textSize(12);
  text("AWAITING SYSTEM RECOVERY", width / 2, height * 0.85);

  drawScanlines();

  pop();
}

function drawContainmentBreach() {
  push();

  const c = "#E65850";
  const pulse = map(sin(millis() * 0.004), -1, 1, 15, 40);

  background(pulse, 5, 5);

  drawGrid(c);

  // 外枠
  noFill();
  stroke(c);
  strokeWeight(3);
  rect(15, 15, width - 30, height - 30);

  // 警告マーク
  const x = width / 2;
  const y = height * 0.23;
  const s = min(width, height) * 0.09;

  triangle(x, y - s, x - s, y + s, x + s, y + s);

  noStroke();
  fill(c);
  textAlign(CENTER, CENTER);

  textSize(s);
  text("!", x, y + s * 0.25);

  textSize(min(width * 0.07, 80));
  text("CONTAINMENT", x, height * 0.43);

  textSize(min(width * 0.12, 120));
  text("BREACH", x, height * 0.57);

  textSize(18);
  text("SUBJECT 007 / LOCATION UNKNOWN", x, height * 0.73);

  textSize(14);
  text("EVACUATION REQUIRED", x, height * 0.82);

  drawScanlines();

  pop();
}

function drawUnknownEntity() {
  push();

  background(0);

  const elapsed = millis() - incidentStart;

  // 最初の1.5秒は完全に暗転
  if (elapsed < 1500) {
    pop();
    return;
  }

  // 画面全体に画像を表示
  const scale = max(width / entityImage.width, height / entityImage.height);

  const w = entityImage.width * scale;
  const h = entityImage.height * scale;

  imageMode(CENTER);

  // 微細な画面の揺れ
  image(
    entityImage,
    width / 2 + random(-2, 2),
    height / 2 + random(-2, 2),
    w,
    h,
  );

  // 映像ノイズ
  noStroke();

  for (let i = 0; i < 15; i++) {
    fill(255, random(5, 30));

    rect(random(width), random(height), random(20, 200), random(1, 3));
  }

  drawScanlines();

  pop();
}
