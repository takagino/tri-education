let hiyoko;
let recognition;
let isListening = false;
let isSpeaking = false;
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

	// 追加
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (SpeechRecognition) {
    recognition = new SpeechRecognition();
    recognition.lang = 'ja-JP';      // 日本語を認識
    recognition.continuous = true;   // 連続して聞き取り続ける

    recognition.onresult = (event) => {
      if (isSpeaking) return; // ひよこ自身の声に反応しないようガード

      const lastIndex = event.results.length - 1;
      const text = event.results[lastIndex][0].transcript;
        statusText = `聞き取った言葉：「${text}」`;
        // 追加
        if (text.includes('おはよう')) {
            speak('おはようございます！今日も元気ピヨ！', 1.6, 1.1);
        } else if (text.includes('おやつ') || text.includes('ごはん')) {
            hiyoko.changeAni(['eat', 'idle']);
            speak('わーい！もぐもぐおいしい！', 1.7, 1.2);
        } else if (text.includes('おなか')) {
            hiyoko.changeAni('hungry');
            speak('ピヨもおなかすいちゃった…', 1.2, 0.9);
        } else if (text.includes('みぎ')) {
            speak('右に行くピヨ！', 1.5, 1.0);
            hiyoko.x += 20;
            hiyoko.transform.rotation = 0; // 右向き
        } else if (text.includes('ひだり')) {
            speak('左に行くピヨ！', 1.5, 1.0);
            hiyoko.x -= 20;
            hiyoko.transform.rotation = PI; // 左向き
        } else if (text.includes('あかるく')) {
            speak('明るくづるピヨ！', 1.5, 1.0);
            document.body.style.backgroundColor = '#c6c5bd';
        } else if (text.includes('だんす')) {
            speak('ダンスするピヨ', 1.5, 1.0);
            for (let i = 0; i < 4; i++) {
                hiyoko.transform.rotation = (i % 2 === 0) ? PI / 6 : -PI / 6;
                hiyoko.transform.scale = (i % 2 === 0) ? 1.2 : 0.8;
                hiyoko.transform.position.x += (i % 2 === 0) ? 10 : -10;
            }


        }
    };
  }
}

function draw() {
  clear();
  background('#1a1f36');
  fill('#ffffff');
  textAlign(CENTER, CENTER);
  textSize(15);
  text(statusText, width / 2, 230);
}

// draw() の下に追加
function mousePressed() {
  if (recognition && !isListening) {
    recognition.start();
    isListening = true;
    statusText = '🎤 聞き取り中...「おはよう」「おやつ」と話しかけて！';
  }
}

// ファイルの一番下に追加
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