let hiyoko;
let recognition;
let isListening = false;
let isSpeaking = false;
let statusText = '画面をクリックしてマイクをONにしよう！';
let bgColor = '#1a1f36';
let facing = 1; // 右向きは1、左向きは-1

function setup() {
    new Canvas(500, 300);

    hiyoko = new Sprite(250, 120, 64, 64);
    hiyoko.anis.frameDelay = 10;
    hiyoko.addAnis('assets/hiyoko_talk_sheet.png', {
        idle: { row: 0, frames: 4 },
        talk: { row: 1, frames: 4, frameDelay: 6 },
        hungry: { row: 2, frames: 4 },
        eat: { row: 3, frames: 4 }
    });
    hiyoko.changeAni('idle');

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

            if (text.includes('右')) {
                hiyoko.x = constrain(hiyoko.x + 50, 35, width - 35);
                facing = 1;
                hiyoko.scale.x = Math.abs(hiyoko.scale.x);
                speak('右に行くピヨ！', 1.5, 1.1);

            } else if (text.includes('左')) {
                hiyoko.x = constrain(hiyoko.x - 50, 35, width - 35);
                facing = -1;
                hiyoko.scale.x = -Math.abs(hiyoko.scale.x);
                speak('左に行くピヨ！', 1.5, 1.1);

            } else if (text.includes('大きく')) {
                const size = constrain(Math.abs(Number(hiyoko.scale)) * 1.2, 0.5, 2.5);
                hiyoko.scale.x = facing * size;
                hiyoko.scale.y = size;
                speak('大きくなったピヨ！', 1.5, 1.1);

            } else if (text.includes('小さく')) {
                const size = constrain(Math.abs(Number(hiyoko.scale)) / 1.2, 0.5, 2.5);
                hiyoko.scale.x = facing * size;
                hiyoko.scale.y = size;
                speak('小さくなったピヨ！', 1.5, 1.1);

            } else if (text.includes('夜') || text.includes('おやすみ')) {
                bgColor = '#080b18';
                speak('おやすみピヨ…', 1.2, 0.9);

            } else if (text.includes('おはよう')) {
                bgColor = '#87ceeb';
                speak('おはようございます！今日も元気ピヨ！', 1.6, 1.1);

            } else if (text.includes('おやつ') || text.includes('ごはん')) {
                hiyoko.changeAni(['eat', 'idle']);
                speak('わーい！もぐもぐおいしい！', 1.7, 1.2);

            } else if (text.includes('おなか')) {
                hiyoko.changeAni('hungry');
                speak('ピヨもおなかすいちゃった…', 1.2, 0.9);

            } else if (text.includes('かわいい')) {
                speak('ありがとう！うれしいピヨ！', 1.7, 1.1);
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