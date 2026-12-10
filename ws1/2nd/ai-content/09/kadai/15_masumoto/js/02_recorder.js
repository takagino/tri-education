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
}

// draw() の下に追加
function keyPressed() {
    if (key === 'r' || key === 'R') startRecording();
    if (key === 's' || key === 'S') stopRecording();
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