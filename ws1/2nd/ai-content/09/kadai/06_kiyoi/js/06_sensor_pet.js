// ぴよっとお世話！ - Arduino赤外線距離センサー + SpeechSynthesis + Notification
let hiyoko;
let hunger = 100;
let affection = 35;
let carePoints = 0;
let playCount = 0;
let eatUntil = 0;
let actionCooldown = 0;
let sensorNearSince = 0;
let hasNotified = false;
let isSpeaking = false;
let currentMessage = '画面をクリックしてArduinoに接続してね！';
let currentMood = 'idle';
let lastState = 'far';
let wasNear = false;
let lastFeedAt = 0;
let lastHungerTick = 0;
let feedCount = 0;
let level = 1;
let lastLevelUpAt = 0;
let sensorThreshold = 260; // 「手を近づけた」と判定する生の値。画面のスライダーで調整可能
let sensorDirection = 1; // 1: rawが大きいほど近い / -1: rawが小さいほど近い
let voices = [];

function setup() {
  new Canvas(540, 450);
  hiyoko = makeHiyoko(145);
  lastHungerTick = millis();
  loadJapaneseVoices();
}

function draw() {
  clear();
  background('#1a1f36');

  // フレームレートに依存せず、時間経過で満腹度が減る
  const now = millis();
  const elapsed = (now - lastHungerTick) / 1000;
  hunger = max(0, hunger - elapsed * 0.7);
  lastHungerTick = now;
  if (currentMood === 'eat' && now >= eatUntil) setMood(hunger <= 30 ? 'hungry' : 'idle');

  if (hunger <= 30 && !hasNotified) {
    currentMessage = '⚠ おなかがすいてきたよ！ごはんをちょうだい！';
    setMood('hungry');
    speak(currentMessage, 1.9, 0.88);
    notify('🐣 ピヨ！おなかすいたよ！', 'センサーに手を近づけてごはんをあげてね！');
    hasNotified = true;
  }

  if (Sensor.isConnected) {
    Sensor.update();
    const raw = Sensor.rawValue;
    const near = sensorDirection === 1 ? raw >= sensorThreshold : raw <= sensorThreshold;
    const mid = sensorDirection === 1
      ? raw >= sensorThreshold * 0.58
      : raw <= sensorThreshold + (1023 - sensorThreshold) * 0.42;
    const state = near ? 'near' : (mid ? 'mid' : 'far');

    // 手を近づけた瞬間に1回だけごはん。センサー値の揺れによる連続給餌を防ぐ
    if (state === 'near' && !wasNear && now - lastFeedAt > 1400) {
      feed(now, 'sensor');
    } else if (state !== lastState) {
      if (state === 'mid') {
        currentMessage = random(['あっ！だれか来たピヨ！', 'なでなでしてくれるの？', 'こんにちは〜！']);
        const leveledUp = addAffection(2);
        if (!leveledUp) speak(currentMessage, 1.85, 0.92);
      } else if (state === 'far' && lastState !== 'far') {
        currentMessage = random(['また来てね〜！', 'ばいばいピヨ！', 'もう行っちゃうの？']);
        speak(currentMessage, 1.7, 0.95);
      }
    }
    wasNear = near;
    lastState = state;

    fill('#cbd5e1'); textAlign(LEFT, TOP); textSize(12);
    text(`センサー値: ${raw} / 1023`, 18, 12);
    fill('#94a3b8'); text(`近づいた判定: ${sensorDirection === 1 ? '以上' : '以下'} ${sensorThreshold}`, 18, 29);
  } else {
    fill('#f8fafc'); textAlign(CENTER, CENTER); textSize(13);
    text('画面をクリックしてArduinoに接続してね', width / 2, 285);
  }

  drawMessage();
  drawStatus();
  drawThresholdControl();
  drawControls();
}

function drawStatus() {
  noStroke();
  fill('#28334f'); rect(22, 315, 496, 83, 12);
  fill('#f8fafc'); textAlign(LEFT, CENTER); textSize(12);
  text(`なかよし度  ${floor(affection)}%`, 38, 331);
  fill('#64748b'); rect(140, 325, 115, 11, 6);
  fill('#fb8bb5'); rect(140, 325, map(affection, 0, 100, 0, 115), 11, 6);
  text(`Lv.${level}　お世話ポイント ${carePoints}`, 285, 331);
  text('満腹度', 38, 355);
  fill('#64748b'); rect(92, 349, 300, 11, 6);
  fill(hunger < 30 ? '#fb7185' : '#86efac');
  rect(92, 349, map(hunger, 0, 100, 0, 300), 11, 6);
  fill('#cbd5e1'); text(`${floor(hunger)}%`, 400, 355);
  fill('#fde68a'); textAlign(CENTER, CENTER);
  text(`今日のお世話：ごはん ${feedCount}回 ／ あそび ${playCount}回`, width / 2, 382);
}

function drawControls() {
  fill('#94a3b8'); textAlign(CENTER, CENTER); textSize(11);
  text('センサーに手を近づけてごはん！画面をクリックすると一緒に遊べるよ！', width / 2, 428);
}

function drawMessage() {
  if (!currentMessage) return;
  textAlign(CENTER, CENTER);
  textSize(13);
  noStroke();
  fill('#28334f');
  rect(55, 205, 430, 42, 12);
  fill('#f8fafc');
  text(currentMessage, width / 2, 226, 400, 34);
}

function drawThresholdControl() {
  fill('#cbd5e1'); textAlign(CENTER, CENTER); textSize(11);
  text('反応しないときは判定値を調整（下のバーをクリック）', width / 2, 303);
  noStroke(); fill('#475569'); rect(170, 288, 200, 7, 4);
  fill('#fbbf24'); circle(map(sensorThreshold, 0, 1023, 170, 370), 291.5, 13);
}

function addAffection(amount) {
  affection = min(100, affection + amount);
  if (affection >= 100) {
    level++;
    affection = 0;
    currentMessage = `レベルアップ！やった〜！ぼくたち、もっと仲良しだね！ Lv.${level}！`;
    setMood('talk');
    speak(currentMessage, 2.0, 0.88);
    return true;
  }
  return false;
}

function feed(now = millis(), source = 'sensor') {
  if (now < actionCooldown) return;
  if (hunger >= 98) { currentMessage = 'まだおなかいっぱいだよ〜！'; speak(currentMessage, 1.9, 0.9); return; }
  actionCooldown = now + 650;
  hunger = min(100, hunger + 38);
  const leveledUp = addAffection(8);
  feedCount++;
  carePoints += 10;
  hasNotified = false;
  lastFeedAt = now;
  if (!leveledUp) {
    currentMessage = random(['わ〜い！ごはんだピヨ！', 'もぐもぐ、おいしい〜！', 'えへへ、ありがとう！', 'しあわせピヨ〜！']);
    speak(currentMessage, 2.0, 0.9);
  }
  setMood('eat');
  eatUntil = now + 1250;
}

function mousePressed() {
  // センサー感度スライダー（接続後も調整できる）
  if (mouseY >= 278 && mouseY <= 305 && mouseX >= 160 && mouseX <= 380) {
    sensorThreshold = round(map(constrain(mouseX, 170, 370), 170, 370, 0, 1023));
    return;
  }
  if (!Sensor.isConnected) {
    if ('Notification' in window && Notification.permission === 'default') Notification.requestPermission();
    Sensor.connect();
  } else {
    // 接続後の画面クリックは「遊ぶ」アクション
    const leveledUp = addAffection(3);
    if (!leveledUp) {
      currentMessage = random(['つんつんしないで〜！', '遊んでくれるの？', 'ぴょこぴょこ！']);
      speak(currentMessage, 1.95, 0.92);
    }
  }
}

function loadJapaneseVoices() {
  const update = () => { voices = speechSynthesis.getVoices().filter(v => v.lang && v.lang.toLowerCase().startsWith('ja')); };
  update(); speechSynthesis.onvoiceschanged = update;
}

function speak(message, pitch = 1.9, rate = 0.9) {
  if (!('speechSynthesis' in window)) return;
  const speakingMood = currentMood;
  speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(message);
  utterance.lang = 'ja-JP';
  utterance.pitch = pitch;
  utterance.rate = rate;
  // 日本語音声が複数ある場合は利用可能なものを選ぶ（声質はOS/ブラウザ依存）
  if (voices.length) utterance.voice = voices[0];
  utterance.onstart = () => {
    isSpeaking = true;
    if (speakingMood !== 'eat') { currentMood = 'talk'; hiyoko.changeAni('talk'); }
  };
  utterance.onend = utterance.onerror = () => {
    isSpeaking = false;
    if (currentMood !== 'eat') setMood(hunger < 30 ? 'hungry' : 'idle');
  };
  if (speakingMood !== 'eat') currentMood = 'talk';
  speechSynthesis.speak(utterance);
}

function setMood(mood) {
  currentMood = mood;
  if (!isSpeaking || mood === 'eat' || mood === 'hungry') hiyoko.changeAni(mood);
}

function notify(title, body) {
  if ('Notification' in window && Notification.permission === 'granted') new Notification(title, { body });
}

function makeHiyoko(y = 145) {
  const s = new Sprite(270, y, 64, 64);
  s.anis.frameDelay = 10;
  s.addAnis('assets/hiyoko_talk_sheet.png', {
    idle: { row: 0, frames: 4 },
    talk: { row: 1, frames: 4, frameDelay: 5 },
    hungry: { row: 2, frames: 4 },
    eat: { row: 3, frames: 4, frameDelay: 5 }
  });
  s.changeAni('idle');
  return s;
}
