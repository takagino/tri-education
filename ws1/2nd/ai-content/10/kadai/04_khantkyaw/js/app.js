
// ===================================
// 1. Split text into individual chars
// ===================================

const lines = document.querySelectorAll('.line');
const chars = [];

// 1文字ずつ <span> に分割
for (const line of lines) {
    const text = line.textContent;
    line.innerHTML = '';

    for (const ch of text) {
        const span = document.createElement('span');

        span.className = 'char';
        span.textContent = ch === ' ' ? '\u00A0' : ch;

        line.appendChild(span);
        chars.push(span);
    }
}


// ===================================
// 2. Get HTML elements
// ===================================

const statusEl = document.getElementById('status');
const btnConnect = document.getElementById('connectButton');


// ===================================
// 3. Initial animation settings
// ===================================

gsap.set(chars, {
    opacity: 0,
    y: 100,
    scale: 0.3,
    rotation: -30
});

gsap.set('.circle-one', {
    scale: 0,
    rotation: -180
});

gsap.set('.circle-two', {
    scale: 0,
    rotation: 180
});

gsap.set('.star', {
    scale: 0,
    rotation: 180
});

gsap.set('.side-text', {
    opacity: 0,
    x: 50
});

gsap.set('.bottom-message', {
    opacity: 0,
    y: 30
});


// ===================================
// 4. Create GSAP timeline
// ===================================

const tl = gsap.timeline({
    paused: true
});

// Each character appears separately
tl.to(chars, {
    opacity: 1,
    y: 0,
    scale: 1,
    rotation: 0,
    duration: 0.8,
    stagger: 0.06,
    ease: 'back.out(1.7)'
}, 0);

// Decorative animations
tl.to('.circle-one', {
    scale: 1,
    rotation: 0,
    duration: 1,
    ease: 'back.out(1.5)'
}, 0.5);

tl.to('.circle-two', {
    scale: 1,
    rotation: 0,
    duration: 1,
    ease: 'back.out(1.5)'
}, 1.2);

tl.to('.star', {
    scale: 1,
    rotation: 0,
    duration: 0.8,
    ease: 'back.out(2)'
}, 1.8);

tl.to('.side-text', {
    opacity: 1,
    x: 0,
    duration: 0.8
}, 2);

tl.to('.bottom-message', {
    opacity: 1,
    y: 0,
    duration: 0.8
}, 2.2);


// ===================================
// 5. Mouse movement test
// ===================================

let simValue = 0;
let currentProgress = 0;

window.addEventListener('mousemove', (e) => {
    simValue = e.clientX / window.innerWidth;

    simValue = Math.max(0, Math.min(1, simValue));
});


// ===================================
// 6. Arduino connection
// ===================================

btnConnect.addEventListener('click', async () => {
    try {
        await Sensor.connect();

        if (Sensor.isConnected) {
            btnConnect.style.display = 'none';
        }

    } catch (error) {
        console.error('Arduino connection error:', error);
        statusEl.textContent = 'Arduino接続に失敗しました';
    }
});


// ===================================
// 7. Animation loop
// ===================================

function loop() {

    if (Sensor.isConnected) {
        Sensor.update();
    }

    // Get target value from Arduino or mouse
    const targetValue = Sensor.isConnected
        ? Sensor.value
        : simValue;

    // Smoothly move toward the target value
    currentProgress += (targetValue - currentProgress) * 0.025;

    // Control GSAP animation
    tl.progress(currentProgress);

    // Display status
    if (Sensor.isConnected) {
        statusEl.textContent =
            `Arduino接続中 | Sensor: ${targetValue.toFixed(2)} | Progress: ${currentProgress.toFixed(2)}`;
    } else {
        statusEl.textContent =
            `マウス移動でテスト中 (${currentProgress.toFixed(2)})`;
    }

    requestAnimationFrame(loop);
}



loop();
