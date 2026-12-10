let neko;
let nekoImg;
let mediaRecorder;
let chunks = [];
let recordedAudio = null;
let isRecording = false;
let simValue = 0.0;

function preload() {
    nekoImg = loadImage('assets/kadai.png');
}

function setup() {
    new Canvas(500, 300);

    neko = new Sprite(250, 120, 90, 90);
    neko.img = nekoImg;
    neko.collider = 'none';
    if (neko.img) {
        neko.scale = 95 / neko.img.height;
    }
}

function draw() {
    clear();
    background('#1a1f36');

    if (Sensor.isConnected) {
        Sensor.update();
    } else {
        let mouseNorm = constrain(map(mouseX, 0, width, 0.0, 1.0), 0.0, 1.0);
        simValue = lerp(simValue, mouseNorm, 0.15);
    }

    let sVal = Sensor.isConnected ? constrain(Sensor.value, 0.0, 1.0) : simValue;

    // センサー値 (0.0 〜 1.0) に応じて猫の動きと大きさを変化
    let speed = map(sVal, 0.0, 1.0, 0.04, 0.25);
    neko.y = 120 - abs(sin(frameCount * speed)) * (8 + sVal * 28);
    neko.rotation = sin(frameCount * speed * 0.8) * (4 + sVal * 14);
    if (neko.img) {
        neko.scale = (95 / neko.img.height) * (0.9 + sVal * 0.35);
    }

    textAlign(CENTER, CENTER);
    textSize(15);

    if (isRecording) {
        neko.tint = '#ff6b81';
        fill('#ff4757');
        text('🔴 録音中... 猫に話しかけて！\n（[S]キーで録音終了＆再生）', width / 2, 240);
    } else if (recordedAudio) {
        // センサー値（未接続時はマウスX）で再生スピード＆声の高さを 0.5倍 〜 2.0倍 に変化
        let rate = map(sVal, 0.0, 1.0, 0.5, 2.0);
        recordedAudio.playbackRate = rate;

        let volume = constrain(map(mouseY, 0, height, 0.1, 1.0), 0.1, 1.0);
        recordedAudio.volume = volume;

        // 再生速度に合わせて猫の反応カラーも変化
        neko.tint = rate > 1.2 ? '#ffeaa7' : '#a29bfe';

        fill('#2ed573');
        text(
            `🔊 再生中！（[Space] 一時停止/再開）\nセンサー値: ${sVal.toFixed(2)} / スピード＆高さ: ${rate.toFixed(2)} 倍`,
            width / 2,
            240
        );
    } else {
        neko.tint = '#ffffff';
        fill('#ffffff');
        text(
            `🎤 [R]キーで録音スタート！\n${Sensor.isConnected ? 'センサー接続中' : '未接続：マウス左右でセンサー値をテスト'}`,
            width / 2,
            240
        );
    }
}

function keyPressed() {
    if (key === 'r' || key === 'R') startRecording();
    if (key === 's' || key === 'S') stopRecording();

    if (key === ' ' && recordedAudio) {
        if (recordedAudio.paused) {
            recordedAudio.play();
        } else {
            recordedAudio.pause();
        }
        return false;
    }
}

async function startRecording() {
    if (isRecording) return;
    if (recordedAudio) {
        recordedAudio.pause();
        recordedAudio = null;
    }

    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    mediaRecorder = new MediaRecorder(stream);
    chunks = [];

    mediaRecorder.ondataavailable = (e) => chunks.push(e.data);
    mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'audio/webm' });
        const url = URL.createObjectURL(blob);
        recordedAudio = new Audio(url);
        recordedAudio.preservesPitch = false;
        recordedAudio.loop = true;
        recordedAudio.play();

        stream.getTracks().forEach((track) => track.stop());
    };

    mediaRecorder.start();
    isRecording = true;
}

function stopRecording() {
    if (mediaRecorder && isRecording) {
        mediaRecorder.stop();
        isRecording = false;
    }
}

function mousePressed() {
    if (!Sensor.isConnected) {
        Sensor.connect();
    }
}