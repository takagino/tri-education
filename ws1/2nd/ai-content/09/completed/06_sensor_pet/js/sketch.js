// 第6章 パターンA：距離センサー × 発話 × 空腹通知 × エサやり
let hiyoko;
let hunger = 100;
let hasNotified = false;
let isSpeaking = false;
let lastState = 'far';
let currentMessage = '画面をクリックしてArduinoに接続しよう';

function setup() {
  new Canvas(500, 300);

  hiyoko = new Sprite(250, 110, 64, 64);
  hiyoko.anis.frameDelay = 10;
  hiyoko.addAnis('assets/hiyoko_talk_sheet.png', {
    idle:   { row: 0, frames: 4 },
    talk:   { row: 1, frames: 4, frameDelay: 6 },
    hungry: { row: 2, frames: 4 },
    eat:    { row: 3, frames: 4 }
  });
  hiyoko.changeAni('idle');
}

function draw() {
  clear();
  background('#1a1f36');

  hunger = max(0, hunger - 0.1);
  if (hunger < 30 && !hasNotified) {
    if (Notification.permission === 'granted') {
      new Notification('🐣 ピヨ！おなかすいたよ！', {
        body: 'センサーに手を近づけてエサをあげてね！'
      });
    }
    speak('おなかすいたよー！', 1.7, 1.2);
    hasNotified = true;
  }

  if (Sensor.isConnected) {
    Sensor.update();
    let v = Sensor.value;

    let currentState = 'far';
    if (v > 0.7) {
      currentState = 'near';
      if (hunger < 95) {
        hunger = 100;
        hasNotified = false;
        hiyoko.changeAni(['eat', 'idle']);
      }
    } else if (v > 0.25) {
      currentState = 'mid';
    }

    if (currentState !== lastState) {
      if (currentState === 'near') {
        currentMessage = 'もぐもぐ！ありがとう！';
        speak(currentMessage, 1.6, 1.3);
      } else if (currentState === 'mid') {
        currentMessage = 'あ、だれか近づいてきた！';
        speak(currentMessage, 1.3, 1.1);
      } else {
        currentMessage = 'いなくなっちゃった…';
        speak(currentMessage, 0.9, 0.9);
      }
      lastState = currentState;
    }

    if (hiyoko.ani.name !== 'eat' && !isSpeaking) {
      hiyoko.changeAni(hunger < 30 ? 'hungry' : 'idle');
    }

    fill('#ffffff');
    textAlign(LEFT, TOP);
    textSize(14);
    text(`Sensor: ${v.toFixed(2)} (raw: ${Sensor.rawValue})`, 16, 16);
  }

  noStroke();
  fill('#57606f');
  rect(100, 235, 300, 18, 6);
  fill(hunger < 30 ? '#ff4757' : '#2ed573');
  rect(100, 235, map(hunger, 0, 100, 0, 300), 18, 6);

  fill('#f1c40f');
  textAlign(CENTER, CENTER);
  textSize(18);
  text(currentMessage, width / 2, 195);
}

function mousePressed() {
  if (Notification.permission === 'default') {
    Notification.requestPermission();
  }
  if (!Sensor.isConnected) {
    Sensor.connect();
  }
}

function speak(message, pitch = 1.0, rate = 1.0) {
  speechSynthesis.cancel();
  const uttr = new SpeechSynthesisUtterance(message);
  uttr.lang = 'ja-JP';
  uttr.pitch = pitch;
  uttr.rate = rate;
  uttr.onstart = () => {
    isSpeaking = true;
    if (hiyoko.ani.name !== 'eat') hiyoko.changeAni('talk');
  };
  uttr.onend = () => {
    isSpeaking = false;
  };
  speechSynthesis.speak(uttr);
}
