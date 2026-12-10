let hiyoko;
let mediaRecorder;
let chunks = [];
let recordedAudio = null;
let isRecording = false;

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
}

function draw() {
    clear();
    background('#1a1f36');

    if (Sensor.isConnected) {
        Sensor.update();
    }

    // draw() の background('#1a1f36'); の下に追加
    textAlign(CENTER, CENTER);
    textSize(16);

    if (isRecording) {
        fill('#ff4757');
        text('🔴 録音中... マイクに話しかけて！\n（[S]キーで録音終了＆再生）', width / 2, 230);
    } else if (recordedAudio) {
        recordedAudio.volume = map(mouseY, 0, height, 1, 0, true);
        // マウスのX座標に応じて、声の高さ＆スピードを 0.5倍 〜 2.0倍 に変化
        let rate = Sensor.isConnected
            ? map(Sensor.value, 0.0, 1.0, 0.5, 2.0)
            : constrain(map(mouseX, 0, width, 0.5, 2.0), 0.5, 2.0);
        recordedAudio.playbackRate = rate;

        // 声のスピードに合わせて、ひよこの口パク速度も変える！
        hiyoko.ani.frameDelay = floor(map(rate, 0.5, 2.0, 14, 3));

        fill('#2ed573');
        text(`🔊 再生中！マウスを左右に動かしてみよう\n現在のスピード＆高さ：${rate.toFixed(2)} 倍`, width / 2, 230);
    } else {
        fill('#ffffff');
        text('🎤 [R]キーで録音スタート！\n（ブラウザのマイク許可を「許可」してください）', width / 2, 230);
    }
}

// draw() の下に追加
function keyPressed() {
    if (key === 'r' || key === 'R') startRecording();
    if (key === 's' || key === 'S') stopRecording();

    if (key === ' ' && recordedAudio && !isRecording) {
        if (recordedAudio.paused) {
            recordedAudio.play();
            hiyoko.changeAni('talk');
        } else {
            recordedAudio.pause();
            hiyoko.changeAni('idle');
        }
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
        recordedAudio.preservesPitch = false; // ★ スピードと一緒に声の高さも変える！
        recordedAudio.loop = true;
        recordedAudio.play();

        recordedAudio.play();
        hiyoko.changeAni('talk'); // 口パク開始

        stream.getTracks().forEach((track) => track.stop());
    };

    mediaRecorder.start();
    isRecording = true;
    hiyoko.changeAni('idle'); // 録音中は待機に戻す
}

function stopRecording() {
    if (mediaRecorder && isRecording) {
        mediaRecorder.stop();
        isRecording = false;
    }
}

// js/07_sensor_voice.js の末尾に追加
function mousePressed() {
    if (!Sensor.isConnected) {
        Sensor.connect();
    }
}