
let hiyoko;

let hunger = 100;

let hasNotified = false;
let hasZeroNotified = false;

// Controle do sensor
let sensorWasNear = false;
let isConnecting = false;

// Configuração
const SENSOR_THRESHOLD = 0.8;
const SENSOR_RESET = 0.4;

function setup() {
    new Canvas(500, 300);

    hiyoko = new Sprite(250, 120, 80, 80);

    hiyoko.anis.frameDelay = 10;

    const sharkFrameSize = 256 / 4;

    hiyoko.addAnis('assets/shark.png', {
        idle: {
            row: 0,
            frames: 4,
            frameSize: sharkFrameSize
        },

        talk: {
            row: 1,
            frames: 4,
            frameDelay: 6,
            frameSize: sharkFrameSize
        },

        hungry: {
            row: 2,
            frames: 4,
            frameSize: sharkFrameSize
        },

        eat: {
            row: 3,
            frames: 4,
            frameSize: sharkFrameSize
        }
    });

    hiyoko.changeAni('idle');
}

function draw() {
    clear();

    background('#1a1f36');

    // ① Atualizar o sensor
    Sensor.update();

    // ② Detectar aproximação da mão
    if (
        Sensor.isConnected &&
        Sensor.value > SENSOR_THRESHOLD &&
        !sensorWasNear
    ) {
        feedHiyoko();

        sensorWasNear = true;
    }

    // ③ Permitir nova alimentação quando afastar a mão
    if (Sensor.value < SENSOR_RESET) {
        sensorWasNear = false;
    }

    // ④ A fome diminui com o tempo
    hunger = max(0, hunger - 0.15);

    // ⑤ Aviso quando a fome fica abaixo de 30
    if (hunger < 30 && !hasNotified) {

        hiyoko.changeAni('hungry');

        if (Notification.permission === 'granted') {
            new Notification('🐣 ピヨ！おなかすいたよ！', {
                body: 'センサーに手を近づけてエサをあげてね！'
            });
        }

        speak('ピヨ！おなかすいたよー！', 1.7, 1.2);

        hasNotified = true;
    }

    // ⑥ Aviso quando a fome chega a zero
    if (hunger === 0 && !hasZeroNotified) {

        if (Notification.permission === 'granted') {
            new Notification('🐣 ピヨ！もう動けないよ…！');
        }

        speak('ピヨ！もう動けないよ…！');

        hasZeroNotified = true;
    }

    // ⑦ Desenhar a barra de fome
    noStroke();

    fill('#57606f');

    rect(100, 200, 300, 24, 8);

    fill(hunger < 30 ? '#ff4757' : '#2ed573');

    rect(
        100,
        200,
        map(hunger, 0, 100, 0, 300),
        24,
        8
    );

    fill('#ffffff');

    textAlign(CENTER, CENTER);

    textSize(14);

    text(
        `満腹度: ${floor(hunger)} / 100`,
        width / 2,
        182
    );

    // ⑧ Instruções e estado do sensor
    if (Sensor.isConnected) {
        text(
            '🟢 センサー接続中',
            width / 2,
            255
        );
    } else {
        text(
            '画面クリックでArduinoに接続！',
            width / 2,
            255
        );
    }
}

// Alimentar o personagem
function feedHiyoko() {

    hunger = 100;

    hasNotified = false;
    hasZeroNotified = false;

    hiyoko.changeAni(['eat', 'idle']);

    speak('もぐもぐ、おいしい！', 1.6, 1.1);

    console.log('🐟 餌をあげました！');
}

// Clique do mouse
function mousePressed() {

    // Solicitar permissão de notificação
    if (Notification.permission === 'default') {
        Notification.requestPermission();
    }

    // Conectar Arduino
    if (!Sensor.isConnected && !isConnecting) {

        isConnecting = true;

        Sensor.connect().finally(() => {
            isConnecting = false;
        });

        return;
    }

    // Alimentar pelo clique
    if (Sensor.isConnected) {
        feedHiyoko();
    }
}

// Voz do personagem
function speak(message, pitch = 1.0, rate = 1.0) {

    speechSynthesis.cancel();

    const uttr = new SpeechSynthesisUtterance(message);

    uttr.lang = 'ja-JP';

    uttr.pitch = pitch;

    uttr.rate = rate;

    speechSynthesis.speak(uttr);
}
