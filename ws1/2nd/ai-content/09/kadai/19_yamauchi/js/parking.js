const board = document.getElementById('parking-board');
const playArea = board.closest('.play-area');
const gameAction = document.getElementById('game-action');
const gameStatus = document.getElementById('game-status');
const resultBanner = document.getElementById('result-banner');
const resultMark = document.getElementById('result-mark');
const resultTitle = document.getElementById('result-title');
const resultDetail = document.getElementById('result-detail');
const roundClock = document.getElementById('round-time');
const timer = roundClock.closest('[role="timer"]');
const notificationStatus = document.getElementById('notification-status');
const holdMeter = document.getElementById('hold-meter');
const holdTime = document.getElementById('hold-time');
const slider = document.getElementById('manual-input');
const activeInput = document.getElementById('active-input');
const connectArduino = document.getElementById('connect-arduino');
const serialStatus = document.getElementById('serial-status');
const rawValue = document.getElementById('raw-value');
const sensorValue = document.getElementById('sensor-value');
const calibrationNote = document.getElementById('calibration-note');
const farValue = document.getElementById('far-value');
const nearValue = document.getElementById('near-value');
// Chrome にも同名の組み込み Sensor があるので、教材の API を確認する。
const distanceSensor = typeof Sensor !== 'undefined' && typeof Sensor.update === 'function'
  ? Sensor
  : null;

const scene = { width: 800, height: 480 };
const bay = { x: 126, y: 173, width: 224, height: 134 };
const frameWidth = 4;
const car = { width: 128, height: 64, y: 240 };
const frontX = 605;
const backX = 110;
const holdDuration = 1000;
const roundDuration = 10000;
const parkingGuides = {
  ahead: '枠の手前です。バック。',
  inside: '枠内です。キープ。',
  past: '行きすぎです。前進。'
};
const results = {
  won: {
    mark: '✓',
    title: '駐車成功！',
    detail: '枠の中で1秒キープ',
    notification: '車を枠の中に1秒キープできました。'
  },
  timeout: {
    mark: '!',
    title: '時間切れ！',
    detail: '10秒以内に駐車できませんでした。',
    notification: '10秒以内に駐車できませんでした。もう一度挑戦できます。'
  }
};
const yellow = '#ffd451';
const green = '#7ae0a3';

let asphalt;
let state = 'ready';
let carX = frontX;
let insideSince = null;
let parkingPosition = null;
let usingSensor = false;
let roundDeadline;
let timeoutId;
let desktopNotification;

function setup() {
  const canvas = createCanvas(scene.width, scene.height);
  canvas.parent(board);
  canvas.elt.setAttribute('role', 'img');
  canvas.elt.setAttribute('aria-label', '真上から見た駐車場。赤い車が左の枠にバックします。');
  asphalt = createAsphalt();
  renderParkingLot();
  gameAction.disabled = false;
}

function draw() {
  if (document.hidden) return;
  distanceSensor?.update();
  updateInputDisplay();
  updateGame(performance.now());
  renderParkingLot();
}

function updateInputDisplay() {
  const connected = Boolean(distanceSensor?.isConnected);
  if (connected !== usingSensor) {
    usingSensor = connected;
    insideSince = null;
    slider.disabled = connected;
    activeInput.textContent = connected ? 'Arduino で操作' : 'スライダーで操作';
  }
  const raw = connected ? String(distanceSensor.rawValue) : '—';
  const normalized = connected ? distanceSensor.value.toFixed(3) : '—';
  if (rawValue.value !== raw) rawValue.value = raw;
  if (sensorValue.value !== normalized) sensorValue.value = normalized;
}

function updateGame(now) {
  if (state !== 'playing') return;

  const remaining = Math.max(0, roundDeadline - now);
  setRoundClock(remaining);
  if (remaining === 0) {
    finishAtDeadline();
    return;
  }

  const proximity = usingSensor ? distanceSensor.value : Number(slider.value) / 100;
  carX = frontX + (backX - frontX) * proximity;

  const position = getParkingPosition();
  updateParkingGuide(position);
  if (position !== 'inside') {
    insideSince = null;
    setHold(0);
    return;
  }

  insideSince ??= now;
  const elapsed = Math.min(now - insideSince, holdDuration);
  setHold(elapsed);
  if (elapsed >= holdDuration) finishRound('won');
}

function getParkingPosition() {
  if (carIsInsideBay()) return 'inside';
  // 車は横方向だけに移動する。枠の右側が手前、左側が行きすぎ。
  return carX > bay.x + bay.width / 2 ? 'ahead' : 'past';
}

function updateParkingGuide(position) {
  if (position === parkingPosition) return;
  parkingPosition = position;
  const message = parkingGuides[position];
  setStatus(message);

  const speech = window.speechSynthesis;
  if (!speech || typeof window.SpeechSynthesisUtterance !== 'function') return;
  const utterance = new window.SpeechSynthesisUtterance(message);
  utterance.lang = 'ja-JP';
  // 現在の位置と合わなくなった案内を止めてから読み上げる。
  speech.cancel();
  speech.speak(utterance);
}

function carIsInsideBay() {
  // 枠線の内側に車体の四辺が収まっているか。
  const inset = frameWidth / 2;
  return carX - car.width / 2 >= bay.x + inset
    && carX + car.width / 2 <= bay.x + bay.width - inset
    && car.y - car.height / 2 >= bay.y + inset
    && car.y + car.height / 2 <= bay.y + bay.height - inset;
}

function setHold(elapsed) {
  holdMeter.value = elapsed;
  const remaining = Math.ceil((holdDuration - elapsed) / 100) / 10;
  const label = `残り ${remaining.toFixed(1)} 秒`;
  if (holdTime.value !== label) holdTime.value = label;
}

function setRoundClock(remaining) {
  const seconds = (Math.ceil(remaining / 100) / 10).toFixed(1);
  const label = `${seconds} 秒`;
  if (roundClock.textContent !== label) roundClock.textContent = label;
  timer.toggleAttribute('data-urgent', remaining <= 3000);
}

function setStatus(message) {
  if (gameStatus.textContent !== message) gameStatus.textContent = message;
}

function finishAtDeadline() {
  if (state !== 'playing') return;
  setRoundClock(0);
  // 最後の描画から締切までに、枠内での1秒が成立する場合も判定する。
  const parkedInTime = !document.hidden && insideSince !== null
    && insideSince + holdDuration <= roundDeadline;
  if (parkedInTime) setHold(holdDuration);
  finishRound(parkedInTime ? 'won' : 'timeout');
}

function finishRound(outcome) {
  state = outcome;
  clearTimeout(timeoutId);
  if (outcome === 'timeout') {
    setHold(0);
    window.speechSynthesis?.cancel();
  }

  const result = results[outcome];
  playArea.dataset.result = outcome;
  resultMark.textContent = result.mark;
  resultTitle.textContent = result.title;
  resultDetail.textContent = result.detail;
  resultBanner.hidden = false;
  setStatus(result.title);
  gameAction.textContent = 'もう一度';
  gameAction.disabled = false;

  if (window.Notification?.permission === 'granted') {
    try {
      desktopNotification = new window.Notification(result.title, {
        body: result.notification,
        lang: 'ja',
        requireInteraction: true
      });
    } catch {
      // OS 通知に対応していない場合も画面上には結果を表示する。
    }
  }
}

function updateNotificationStatus() {
  const messages = {
    granted: 'デスクトップ通知：許可済み',
    denied: 'デスクトップ通知：ブロック中。サイト設定から許可できます。',
    default: 'デスクトップ通知：ゲーム開始時に許可を確認します。'
  };
  notificationStatus.textContent = messages[window.Notification?.permission]
    ?? 'このブラウザではゲーム画面に結果を表示します。';
}

async function requestNotification() {
  try {
    if (window.Notification?.permission === 'default') {
      await window.Notification.requestPermission();
    }
  } catch {
    // 通知の許可を要求できない環境でもゲームを始める。
  }
  updateNotificationStatus();
}

updateNotificationStatus();
window.addEventListener('focus', updateNotificationStatus);

gameAction.addEventListener('click', async () => {
  if (state === 'won' || state === 'timeout') {
    state = 'ready';
    desktopNotification?.close();
    desktopNotification = undefined;
    insideSince = null;
    parkingPosition = null;
    window.speechSynthesis?.cancel();
    carX = frontX;
    slider.value = '0';
    delete playArea.dataset.result;
    resultBanner.hidden = true;
    setRoundClock(roundDuration);
    setHold(0);
    setStatus('車体全体を枠に入れて、1秒キープ。');
    gameAction.textContent = 'ゲーム開始';
  } else if (state === 'ready') {
    gameAction.disabled = true;
    state = 'starting';
    await requestNotification();

    state = 'playing';
    const now = performance.now();
    roundDeadline = now + roundDuration;
    timeoutId = setTimeout(finishAtDeadline, roundDuration);
    updateGame(now);
  }
});

slider.addEventListener('input', () => {
  if (!document.hidden && !usingSensor) updateGame(performance.now());
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden && state === 'playing') {
    insideSince = null;
    setHold(0);
  }
});

function updateCalibration() {
  const far = farValue.valueAsNumber;
  const near = nearValue.valueAsNumber;
  if (!Number.isSafeInteger(far) || !Number.isSafeInteger(near) || far === near) {
    calibrationNote.textContent = '異なる整数を入力してください。直前の設定で操作できます。';
    return;
  }
  distanceSensor.minVal = far;
  distanceSensor.maxVal = near;
  if (usingSensor) insideSince = null;
  calibrationNote.textContent = '手を離したときと近づけたときの生値を入力。';
}

if (distanceSensor) {
  farValue.value = distanceSensor.minVal;
  nearValue.value = distanceSensor.maxVal;
  farValue.addEventListener('input', updateCalibration);
  nearValue.addEventListener('input', updateCalibration);
} else {
  document.getElementById('calibration').hidden = true;
}

if (!distanceSensor || !('serial' in navigator)) {
  connectArduino.disabled = true;
  serialStatus.textContent = distanceSensor
    ? '接続するには Chrome または Edge で localhost を開いてください'
    : 'js/sensor.js が見つかりません。スライダーで遊べます';
} else {
  connectArduino.addEventListener('click', async () => {
    connectArduino.disabled = true;
    try {
      await distanceSensor.connect(serialStatus);
    } finally {
      connectArduino.disabled = false;
    }
  });
}

function createAsphalt() {
  const surface = createGraphics(scene.width, scene.height);
  surface.pixelDensity(1);
  surface.background('#303331');
  surface.noStroke();
  // 固定した粒でアスファルトの質感を描く。
  let grain = 21;
  for (let i = 0; i < 18000; i++) {
    grain = (Math.imul(grain, 1664525) + 1013904223) >>> 0;
    const x = grain % scene.width;
    const y = (grain >>> 12) % scene.height;
    surface.fill(i % 3 === 0 ? '#a5a9a333' : '#15181666');
    surface.rect(x, y, i % 3 + 1, 1);
  }
  return surface;
}

function renderParkingLot() {
  image(asphalt, 0, 0);
  drawRoadMarkings();
  drawBay();
  drawCar(236, 104, '#677f89', '#889ca2');
  drawCar(236, 376, '#757c6c', '#9da48e');
  drawCar(carX, car.y, '#e33d34', '#ff6655');
}

function drawRoadMarkings() {
  noStroke();
  fill('#202320');
  rect(0, 0, 88, scene.height);
  rect(752, 0, 48, scene.height);
  for (let y = 0; y < scene.height; y += 20) {
    fill(y % 40 === 0 ? '#b1b0a4' : '#575b53');
    rect(80, y, 8, 20);
  }

  stroke('#70746b');
  strokeWeight(2);
  line(126, 35, 350, 35);
  line(126, 445, 350, 445);
  line(126, 35, 126, 445);
  line(350, 35, 350, bay.y);
  line(350, bay.y + bay.height, 350, 445);

  noStroke();
  fill('#ffffff0b');
  rect(364, 188, 388, 104);
  fill('#b6baac42');
  for (let x = 376; x <= 723; x += 39) {
    rect(x, 191, 20, 2);
    rect(x, 287, 20, 2);
  }
  drawLaneArrow(551, 129);
  drawLaneArrow(682, 353);
}

function drawLaneArrow(x, y) {
  noFill();
  stroke('#c2c4b659');
  strokeWeight(5);
  strokeCap(SQUARE);
  line(x - 29, y - 16, x + 13, y - 16);
  line(x + 13, y - 16, x + 13, y + 16);
  line(x + 13, y + 16, x + 2, y + 5);
  line(x + 13, y + 16, x + 24, y + 5);
}

function drawBay() {
  const won = state === 'won';
  const color = won ? green : yellow;
  fill(won ? '#7ae0a328' : '#ffd45119');
  stroke(color);
  strokeWeight(frameWidth);
  rect(bay.x, bay.y, bay.width, bay.height);

  noStroke();
  fill(color);
  rect(140, bay.y + 23, 5, bay.height - 46, 2);
  textAlign(CENTER, CENTER);
  textFont('system-ui');
  textStyle(BOLD);
  textSize(38);
  text('P', 174, car.y);
}

function drawCar(x, y, body, highlight) {
  push();
  translate(x, y);
  noStroke();
  fill('#15181599');
  rect(-car.width / 2 + 4, -car.height / 2 + 5, car.width, car.height, 17);

  fill('#151816');
  for (const wheelX of [-44, 32]) {
    rect(wheelX, -32, 17, 11, 3);
    rect(wheelX, 21, 17, 11, 3);
  }

  fill(body);
  rect(-car.width / 2, -29, car.width, 58, 15);
  fill(highlight);
  rect(-55, -25, 110, 6, 4);
  rect(-48, 20, 98, 4, 3);

  fill('#202d2e');
  quad(-32, -18, 24, -18, 35, 0, 24, 18);
  triangle(-32, -18, 24, 18, -32, 18);
  fill('#91a7a6');
  quad(16, -15, 23, -15, 31, 0, 23, 15);
  triangle(16, -15, 23, 15, 16, 15);
  fill(highlight);
  rect(-23, -15, 37, 30, 5);

  fill('#fff5cb');
  rect(52, -19, 8, 10, 3);
  rect(52, 9, 8, 10, 3);
  fill('#ffb4a1');
  rect(-60, -18, 5, 9, 2);
  rect(-60, 9, 5, 9, 2);
  pop();
}
