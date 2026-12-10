// だるまさんがころんだ（鬼：ひよこ / プレイヤー：モンスター）

const MOVE_TH = 0.25;      // この値より手が近いと「動いている」
const TIME_LIMIT = 60000;  // 制限時間（ミリ秒）
const GRACE = 500;         // 鬼が振り向いてから判定するまでの猶予（ミリ秒）
const START_X = 60;
const GOAL_X = 460;
const COUNT_FROM = 3;      // スタート前のカウントダウン（秒）

// 難易度（変わるのはモンスターの移動速度だけ）
const LEVELS = {
  '1': { name: 'かんたん',   speed: 1.5 },
  '2': { name: 'ふつう',     speed: 1.0 },
  '3': { name: 'むずかしい', speed: 0.6 }
};

let level = LEVELS['2'];   // 選択中の難易度
let oni, monster;
let state = 'title';       // title / countdown / calling / watching / out / win / timeup
let value = 0;             // 手の近さ 0.0〜1.0
let startTime = 0;
let stateTime = 0;
let watchLength = 0;
let turn = 0;              // 何回目の掛け声か
let hasNotified = false;   // 残り時間の通知を出したか
let remain = TIME_LIMIT;
let currentUttr;
let lastCount = 0;         // 直前に読み上げた数字
let bg;                    // 背景画像

function preload() {
  bg = loadImage('assets/mori.svg');
}

function setup() {
  new Canvas(600, 300);

  oni = new Sprite(530, 160, 64, 64, 'none');
  oni.anis.frameSize = [64, 64];
  oni.anis.frameDelay = 10;
  oni.addAnis('assets/hiyoko_talk_sheet.png', {
    idle:   { row: 0, frames: 4 },
    talk:   { row: 1, frames: 4, frameDelay: 6 },
    hungry: { row: 2, frames: 4 },
    eat:    { row: 3, frames: 4 }
  });
  oni.changeAni('idle');
  oni.scale = 1.5;

  monster = new Sprite(START_X, 175, 128, 128, 'none');
  monster.anis.frameSize = [128, 128];
  monster.anis.frameDelay = 8;
  monster.addAnis('assets/monster.png', {
    stop: { row: 1, frames: 1 },
    walk: { row: 0, frames: 4 },
    win:  { row: 1, frames: 4 },
    out:  { row: 2, frames: 4 }
  });
  monster.changeAni('stop');
  monster.scale = 0.6;
}

function draw() {
  clear();
  image(bg, 0, 0, width, height);

  // 鬼が見ている間は赤くする
  if (state === 'watching') {
    noStroke();
    fill(255, 0, 0, 70);
    rect(0, 0, width, height);
  }
  readSensor();

  if (state === 'countdown') {
    updateCountdown();
  } else if (state === 'calling' || state === 'watching') {
    updateGame();
  }

  drawScreen();
}

// センサー未接続のときは、マウスの左右で代用する（右ほど手が近い）
function readSensor() {
  if (Sensor.isConnected) {
    Sensor.update();
    value = Sensor.value;
  } else {
    value = constrain(mouseX / width, 0, 1);
  }
}

function updateGame() {
  remain = TIME_LIMIT - (millis() - startTime);

  // 残り時間が少なくなったら1回だけ通知
  if (remain < TIME_LIMIT * 0.3 && !hasNotified) {
    notify('⏰ いそいで！', 'のこり時間が少ないよ！');
    hasNotified = true;
  }

  if (remain <= 0) {
    remain = 0;
    finish('timeup', '時間切れ！ぼくの勝ちだね！', 1.5, 1.0);
    return;
  }

  const moving = value > MOVE_TH;

  // 鬼が見ているときに動いたらアウト
  if (state === 'watching' && millis() - stateTime > GRACE && moving) {
    finish('out', 'あ！動いた！アウトー！', 1.9, 1.3);
    return;
  }

  // 手が近いほど速く進む
  if (moving) {
    monster.x += map(value, MOVE_TH, 1, 0.3, 1.5) * level.speed;
    monster.changeAni('walk');
  } else {
    monster.changeAni('stop');
  }

  if (monster.x >= GOAL_X) {
    monster.x = GOAL_X;
    finish('win', 'タッチされた！まけたー！', 0.8, 0.9);
    return;
  }

  // 見ている時間が終わったら次の掛け声
  if (state === 'watching' && millis() - stateTime > watchLength) {
    startCalling();
  }

  // 読み上げ終了が届かない場合の保険
  if (state === 'calling' && millis() - stateTime > 8000) {
    startWatching();
  }
}

// スペースキーが押されたら、位置と時間を戻してカウントダウンを始める
function startCountdown() {
  state = 'countdown';
  stateTime = millis();
  lastCount = 0;
  turn++; // 前の回の読み上げ終了を無効にする
  monster.x = START_X;
  monster.changeAni('stop');
  oni.mirror.x = true;
  oni.changeAni('idle');
  remain = TIME_LIMIT;
  hasNotified = false;
}

function updateCountdown() {
  const count = COUNT_FROM - floor((millis() - stateTime) / 1000);

  if (count <= 0) {
    startGame();
  } else if (count !== lastCount) {
    // 数字が変わったときだけ読み上げる
    lastCount = count;
    speak(String(count), 1.3, 1.2);
  }
}

// 制限時間はここから数える
function startGame() {
  startTime = millis();
  startCalling();
}

// 鬼は後ろ（右）を向いて掛け声
function startCalling() {
  state = 'calling';
  stateTime = millis();
  turn++;
  const thisTurn = turn;
  oni.mirror.x = false;
  oni.changeAni('talk');

  // 速さを毎回変えて、振り向くタイミングを読みにくくする
  speak('だるまさんがころんだ', 1.5, random(0.7, 2.0), () => {
    if (thisTurn === turn && state === 'calling') startWatching();
  });
}

// 鬼がプレイヤー（左）の方を向く
function startWatching() {
  state = 'watching';
  stateTime = millis();
  watchLength = random(2000, 3500);
  oni.mirror.x = true;
  oni.changeAni('idle');
}

function finish(result, message, pitch, rate) {
  state = result;
  oni.mirror.x = true;

  if (result === 'win') {
    oni.changeAni('hungry');
    monster.changeAni('win');
    notify('🎉 クリア！', '鬼にタッチできたよ！');
  } else {
    oni.changeAni('eat');
    monster.changeAni('out');
    notify(result === 'out' ? '👀 アウト！' : '⏰ 時間切れ！', 'スペースキーでもう一度あそぼう！');
  }
  speak(message, pitch, rate);
}

function drawScreen() {
  // 地面とゴールライン
  noStroke();
  fill('#2ed573');
  rect(0, 210, width, 6);
  fill('#ffffff');
  rect(GOAL_X + 35, 120, 3, 90);

  // 残り時間ゲージ
  fill('#57606f');
  rect(150, 15, 300, 16, 8);
  fill(remain < TIME_LIMIT * 0.3 ? '#ff4757' : '#2ed573');
  rect(150, 15, map(remain, 0, TIME_LIMIT, 0, 300), 16, 8);

  // 手の近さゲージ（線を超えると動く）
  fill('#57606f');
  rect(150, 270, 300, 12, 6);
  fill(value > MOVE_TH ? '#ffa502' : '#70a1ff');
  rect(150, 270, 300 * value, 12, 6);
  fill('#ffffff');
  rect(150 + 300 * MOVE_TH, 266, 2, 20);

  const messages = {
    title:    'スペースキーでスタート！\n手を近づけると進むよ',
    calling:  '今のうちに進め！',
    watching: '👀 見てる！手を離して！',
    out:      'アウト！ スペースキーでもう一度',
    win:      '🎉 クリア！ スペースキーでもう一度',
    timeup:   '時間切れ！ スペースキーでもう一度'
  };
  // ここから下の文字はすべて黒で縁取り
  push();
  stroke(0);
  strokeWeight(4);
  strokeJoin(ROUND);
  fill('#ffffff');
  textAlign(CENTER, CENTER);
  textSize(18);
  if (state !== 'countdown') {
    text(messages[state], width / 2, 75);
  }

  // 難易度の選択（プレイしていないときだけ表示）
  if (!isPlaying()) {
    textSize(14);
    fill('#ffd32a');
    text(`難易度：${level.name}\n[1]かんたん  [2]ふつう  [3]むずかしい`, width / 2, 120);
    fill('#ffffff');
  }

  // カウントダウンの数字と「スタート！」を大きく表示
  const isStartMoment = state === 'calling' && millis() - startTime < 800;
  if (state === 'countdown' || isStartMoment) {
    strokeWeight(8);
    textSize(64);
    text(state === 'countdown' ? lastCount : 'スタート！', width / 2, 120);
    strokeWeight(4);
  }
  textSize(12);
  text(`のこり ${ceil(remain / 1000)} 秒 ／ ${level.name}`, width / 2, 42);
  text(Sensor.isConnected ? '🟢 センサー接続中' : '[C]キーでセンサー接続（未接続時はマウスの左右）', width / 2, 250);
  pop();
}

function keyPressed() {
  if (key === ' ') {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
    // プレイ中は無視する
    if (!isPlaying()) {
      startCountdown();
    }
  }

  // 難易度はプレイしていないときだけ変えられる
  if (LEVELS[key] && !isPlaying()) {
    level = LEVELS[key];
  }

  if ((key === 'c' || key === 'C') && !Sensor.isConnected) {
    Sensor.connect();
  }
}

function isPlaying() {
  return state === 'countdown' || state === 'calling' || state === 'watching';
}

function notify(title, body) {
  if ('Notification' in window && Notification.permission === 'granted') {
    new Notification(title, { body: body });
  }
}

function speak(message, pitch = 1.0, rate = 1.0, onDone) {
  speechSynthesis.cancel();
  currentUttr = new SpeechSynthesisUtterance(message);
  currentUttr.lang = 'ja-JP';
  currentUttr.pitch = pitch;
  currentUttr.rate = rate;
  if (onDone) {
    currentUttr.onend = onDone;
    currentUttr.onerror = onDone;
  }
  speechSynthesis.speak(currentUttr);
}
