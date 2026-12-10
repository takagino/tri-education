let hiyoko;
let mode = 'standby'; // 状態: standby, guarding, alerting, playback
let hasNotified = false;

// MediaRecorder用の変数
let mediaRecorder;
let chunks = [];
let intruderAudio = null;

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
    background('#0b0f19'); // 深いネイビー（監視カメラ風）

    // --- ① サイバーなグリッド背景 ---
    push();
    stroke(255, 10); // うっすらとした白
    strokeWeight(1);
    for (let i = 0; i < width; i += 20) line(i, 0, i, height);
    for (let i = 0; i < height; i += 20) line(0, i, width, i);
    pop();

    // センサー値の更新
    let v = 0;
    if (Sensor.isConnected) {
        Sensor.update();
        v = Sensor.value;
    }

    // --- ② モード別のエフェクト（ひよこの背後） ---
    push();
    noStroke();
    if (mode === 'guarding') {
        // レーダー風の波紋（緑）
        let r = (frameCount * 1.5) % 150;
        let alpha = map(r, 0, 150, 150, 0);
        fill(46, 213, 115, alpha);
        circle(width / 2, 120, r);
        // レーダーの中心円
        fill(46, 213, 115, 20);
        circle(width / 2, 120, 100);

        if (v > 0.6 && !hasNotified) triggerAlarm();

    } else if (mode === 'alerting') {
        // 警告の赤点滅フラッシュ
        if (frameCount % 30 < 15) {
            background(255, 71, 87, 40);
        }
        if (v < 0.2 && hasNotified) stopAlarm();
    }
    pop();

    // --- ③ メッセージパネル（すりガラス風UI） ---
    push();
    noStroke();
    fill(25, 30, 50, 200); // 半透明の濃い青
    stroke(255, 30);       // パネルの枠線
    strokeWeight(1);
    rect(20, 210, width - 40, 75, 10); // 角丸の四角形
    pop();

    // --- ④ フォントと発光テキスト設定 ---
    textFont('Yu Gothic UI, Meiryo, sans-serif');
    textAlign(CENTER, CENTER);
    textSize(15);
    textStyle(BOLD);

    // ネオン風の光彩エフェクト
    drawingContext.shadowBlur = 12;

    // --- ⑤ モードごとのテキスト表示 ---
    if (mode === 'standby') {
        fill('#a4b0be');
        drawingContext.shadowColor = '#a4b0be';
        text('🛡️ [G]キーで警備モードON\n（まずは画面クリックでセンサー接続）', width / 2, 247);
    } else if (mode === 'guarding') {
        fill('#2ed573');
        drawingContext.shadowColor = '#2ed573';
        text('🚨 警備中... センサーで周囲を監視しています', width / 2, 247);
    } else if (mode === 'alerting') {
        fill('#ff4757');
        drawingContext.shadowColor = '#ff4757';
        text('💥 侵入者発見！証拠を録音中！\n（センサーから離れると録音終了）', width / 2, 247);
    } else if (mode === 'playback') {
        fill('#f1c40f');
        drawingContext.shadowColor = '#f1c40f';
        text('📼 証拠音声があります！\n[P]キーで再生 / [G]キーで再び警備へ', width / 2, 247);
    }

    // 光彩エフェクトをリセット（他の図形に影響させないため）
    drawingContext.shadowBlur = 0;

    // --- ⑥ センサー値のHUDゲージ（左上） ---
    if (Sensor.isConnected) {
        textAlign(LEFT, TOP);
        textSize(11);
        fill(0, 255, 255, 180); // サイバーなシアン色
        text(`SENSOR LEVEL: ${v.toFixed(2)}`, 10, 10);

        // ゲージの背景
        noStroke();
        fill(255, 30);
        rect(10, 26, 100, 4, 2);

        // ゲージの中身（値によって伸びる）
        fill(0, 255, 255, 200);
        rect(10, 26, v * 100, 4, 2);
    }
}

function keyPressed() {
    if (key === 'g' || key === 'G') {
        if (mode === 'standby' || mode === 'playback') {
            mode = 'guarding';
            hasNotified = false;
            intruderAudio = null;
            hiyoko.changeAni('idle');
            speak('警備を開始するピヨ！', 1.2, 1.1);
        }
    }
    if (key === 'p' || key === 'P') {
        if (mode === 'playback' && intruderAudio) {
            intruderAudio.play();
            hiyoko.changeAni('talk');
            intruderAudio.onended = () => hiyoko.changeAni('idle');
        }
    }
}

function mousePressed() {
    if (!Sensor.isConnected) Sensor.connect();
    if (Notification.permission === 'default') Notification.requestPermission();
}

function triggerAlarm() {
    mode = 'alerting';
    hasNotified = true;
    hiyoko.changeAni('hungry');

    if (Notification.permission === 'granted') {
        new Notification('🚨 侵入者アラート！', { body: 'PCに誰かが近づきました！証拠を録音します。' });
    }

    speak('誰だ！証拠を録音するピヨ！', 1.5, 1.2);

    setTimeout(() => {
        startRecording();
    }, 2000);
}

function stopAlarm() {
    mode = 'playback';
    if (mediaRecorder && mediaRecorder.state === 'recording') {
        mediaRecorder.stop();
    }
    hiyoko.changeAni('idle');
    speak('ふぅ、いなくなったピヨ。', 1.0, 1.0);
}

async function startRecording() {
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        mediaRecorder = new MediaRecorder(stream);
        chunks = [];

        mediaRecorder.ondataavailable = (e) => chunks.push(e.data);
        mediaRecorder.onstop = () => {
            const blob = new Blob(chunks, { type: 'audio/webm' });
            const url = URL.createObjectURL(blob);
            intruderAudio = new Audio(url);
            stream.getTracks().forEach((track) => track.stop());
        };
        mediaRecorder.start();
    } catch (e) {
        console.error('マイクが許可されていません', e);
    }
}

function speak(message, pitch = 1.0, rate = 1.0) {
    speechSynthesis.cancel();
    const uttr = new SpeechSynthesisUtterance(message);
    uttr.lang = 'ja-JP';
    uttr.pitch = pitch;
    uttr.rate = rate;

    uttr.onstart = () => { if (mode !== 'alerting') hiyoko.changeAni('talk'); };
    uttr.onend = () => { if (mode !== 'alerting') hiyoko.changeAni('idle'); };

    speechSynthesis.speak(uttr);
}