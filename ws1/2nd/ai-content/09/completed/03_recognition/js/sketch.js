// 第4章・練習3の完成コード：SpeechRecognition（言葉で移動・サイズ・背景・返事）
let hiyoko;
let recognition;
let isListening = false;
let isSpeaking = false;
let bgColor = '#1a1f36';
let statusText = '画面をクリックしてマイクをONにしよう！';

function setup() {
  new Canvas(500, 300);

  hiyoko = new Sprite(250, 120, 64, 64);
  hiyoko.anis.frameDelay = 10;
  hiyoko.addAnis('assets/hiyoko_talk_sheet.png', {
    idle:   { row: 0, frames: 4 },
    talk:   { row: 1, frames: 4, frameDelay: 6 },
    hungry: { row: 2, frames: 4 },
    eat:    { row: 3, frames: 4 }
  });
  hiyoko.changeAni('idle');

  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (SpeechRecognition) {
    recognition = new SpeechRecognition();
    recognition.lang = 'ja-JP';
    recognition.continuous = true;

    recognition.onresult = (event) => {
      if (isSpeaking) return;

      const lastIndex = event.results.length - 1;
      const text = event.results[lastIndex][0].transcript;
      statusText = `聞き取った言葉：「${text}」`;

      // ① 言葉でひよこを移動させる
      if (text.includes('右')) {
        hiyoko.x = constrain(hiyoko.x + 60, 32, width - 32);
        hiyoko.scale.x = Math.abs(hiyoko.scale.x);
        speak('右へ動くピヨ！', 1.6, 1.1);
      } else if (text.includes('左')) {
        hiyoko.x = constrain(hiyoko.x - 60, 32, width - 32);
        hiyoko.scale.x = -Math.abs(hiyoko.scale.x);
        speak('左へ動くピヨ！', 1.6, 1.1);
      }
      // ② 言葉で大きさや背景色を変える
      else if (text.includes('大きく')) {
        let dir = hiyoko.scale.x < 0 ? -1 : 1;
        hiyoko.scale.x = 1.6 * dir;
        hiyoko.scale.y = 1.6;
        speak('大きくなったピヨ！', 1.1, 0.9);
      } else if (text.includes('小さく')) {
        let dir = hiyoko.scale.x < 0 ? -1 : 1;
        hiyoko.scale.x = 0.7 * dir;
        hiyoko.scale.y = 0.7;
        speak('小さくなったピヨ！', 1.9, 1.3);
      } else if (text.includes('おやすみ') || text.includes('夜')) {
        bgColor = '#0b0c18';
        speak('おやすみなさいピヨ…', 1.2, 0.9);
      }
      // ③ 挨拶・おやつ・好きな言葉への返事
      else if (text.includes('おはよう')) {
        bgColor = '#2c3e70';
        speak('おはようございます！今日も元気ピヨ！', 1.6, 1.1);
      } else if (text.includes('おやつ') || text.includes('ごはん')) {
        hiyoko.changeAni(['eat', 'idle']);
        speak('わーい！もぐもぐおいしい！', 1.7, 1.2);
      } else if (text.includes('おなか')) {
        hiyoko.changeAni('hungry');
        speak('ピヨもおなかすいちゃった…', 1.2, 0.9);
      } else if (text.includes('かわいい')) {
        hiyoko.changeAni(['eat', 'idle']);
        speak('えへへ、ありがとうピヨ！', 1.8, 1.2);
      }
    };
  }
}

function draw() {
  clear();
  background(bgColor);
  fill('#ffffff');
  textAlign(CENTER, CENTER);
  textSize(15);
  text(statusText, width / 2, 240);
}

function mousePressed() {
  if (recognition && !isListening) {
    recognition.start();
    isListening = true;
    statusText = '🎤 聞き取り中...「右」「大きく」「おやつ」と話しかけて！';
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
    if (hiyoko.ani.name !== 'eat' && hiyoko.ani.name !== 'hungry') {
      hiyoko.changeAni('idle');
    }
  };
  speechSynthesis.speak(uttr);
}
