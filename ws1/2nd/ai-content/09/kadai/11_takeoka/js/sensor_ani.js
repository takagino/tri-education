let purin;
let purinSheet;
let bgImg;

let currentState = '';
let currentText = '';
let pinchStartTime = null;
let notifiedPinch = false;

const PINCH_NOTIFY_MS = 4000;

const normalMessages = [
    '🎵🔥',
    'おはよう‼️今日もいい天気だな‼️',
    '１日頑張ろうな‼️',
    'たまには休憩したっていいぞ',
    'ふふ‼️うまそうだろ‼️',
];

function preload() {
    purinSheet = loadImage('assets/purin_sheet.png');
    bgImg = loadImage('assets/back.png');
}

function setup() {
    new Canvas(500, 300);
    world.gravity.y = 0;
    noSmooth();

    const frameW = purinSheet.width / 4;
    const frameH = purinSheet.height / 3;

    purin = new Sprite(250, 160);
    purin.spriteSheet = purinSheet;
    purin.anis.frameDelay = 8;

    purin.addAnis({
        stand: { row: 0, frames: 4, w: frameW, h: frameH },
        run: { row: 1, frames: 4, w: frameW, h: frameH },
        jump: {
            row: 2, frames: 4, w: frameW, h: frameH, frameDelay: 12
        }
    });

    purin.scale = (64 / frameW) * 1.8;
    purin.changeAni('stand');
}

function draw() {
    clear();
    image(bgImg, 0, 0, width, height);

    if (!Sensor.isConnected) {
        fill('#ffffff');
        textAlign(CENTER, CENTER);
        textSize(14);
        text('クリックしてArduinoに接続', width / 2, height - 24);
        return;
    }

    Sensor.update();
    const v = Sensor.value;

    let nextState = 'normal';
    if (v > 0.7) {
        nextState = 'right_spoon';
        purin.changeAni('jump');
    } else if (v > 0.25) {
        nextState = 'left_spoon';
        purin.changeAni('run');
        purin.ani.frameDelay = floor(map(v, 0.25, 0.7, 18, 8));
    } else {
        nextState = 'normal';
        purin.changeAni('stand');
    }

    if (nextState !== currentState) {
        currentState = nextState;
        onStateEnter(nextState);
    }

    updatePinchNotification(nextState);

    fill('#ffffff');
    noStroke();
    textAlign(LEFT, TOP);
    textSize(14);
    text(`Sensor: ${v.toFixed(2)} (raw: ${Sensor.rawValue})`, 16, 16);

    if (currentText) {
        fill('#555');
        noStroke();
        textStyle(BOLD);
        textAlign(CENTER, CENTER);
        textSize(15);
        text(currentText, width / 2, 72);
        textStyle(NORMAL);
    }
}

function speakRandomNormal() {
    const idx = Math.floor(Math.random() * normalMessages.length);
    speak(normalMessages[idx], 1.35, 1.05);
}

function onStateEnter(state) {
    if (state === 'normal') {
        pinchStartTime = null;
        notifiedPinch = false;
        speakRandomNormal();
    } else if (state === 'left_spoon') {
        if (pinchStartTime === null) pinchStartTime = millis();
        speak('こっちからもかよ⁉️助けてくれ‼️‼️', 1.7, 1.3);
    } else if (state === 'right_spoon') {
        if (pinchStartTime === null) pinchStartTime = millis();
        speak('左からスプーンが来た⁉️やめろ‼️', 1.5, 1.2);
    }
}

function updatePinchNotification(state) {
    const isPinch = state === 'left_spoon' || state === 'right_spoon';
    if (!isPinch) {
        pinchStartTime = null;
        notifiedPinch = false;
        return;
    }

    if (pinchStartTime !== null && !notifiedPinch && millis() - pinchStartTime >= PINCH_NOTIFY_MS) {
        notifiedPinch = true;
        sendPinchNotification();
    }
}

function sendPinchNotification() {
    if (!('Notification' in window)) return;
    if (Notification.permission === 'granted') {
        new Notification('【緊急】プリンがスプーンに狙われています！', {
            body: '早く手を離して助けてあげてください！'
        });
    }
}

function mousePressed() {
    if ('Notification' in window && Notification.permission === 'default') {
        Notification.requestPermission();
    }

    if (!Sensor.isConnected) {
        Sensor.connect();
        return;
    }

    if (currentState === 'normal') {
        speakRandomNormal();
    }
}

function speak(message, pitch = 1.0, rate = 1.0) {
    speechSynthesis.cancel();

    const uttr = new SpeechSynthesisUtterance(message);
    uttr.lang = 'ja-JP';
    uttr.pitch = pitch;
    uttr.rate = rate;

    uttr.onstart = () => {
        currentText = message;
    };

    uttr.onend = () => {
        currentText = '';
    };

    speechSynthesis.speak(uttr);
}