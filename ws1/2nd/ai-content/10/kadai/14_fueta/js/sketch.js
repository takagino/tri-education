const fill = document.getElementById('fill');
const percent = document.getElementById('percent');
const frame = document.getElementById('frame');
const statusText = document.querySelector('#status span');

const scenes = [
    document.getElementById('scene-number'),
    document.getElementById('scene-superx'),
    document.getElementById('scene-call')
];

const accents = ['#c8ff00', '#ff2448', '#54dfff'];

const setFill = gsap.quickTo(fill, 'width', {
    duration: 0.12,
    ease: 'power2.out'
});

document.addEventListener(
    'click',
    () => Sensor.connect(),
    { once: true }
);

function sceneWeights(t) {
    if (t < 0.5) {
        return [1 - t * 2, t * 2, 0];
    }

    return [0, 2 - t * 2, t * 2 - 1];
}

function animate() {
    Sensor.update();

    const t = Sensor.value;
    const active = Sensor.isConnected;
    const weights = sceneWeights(t);

    frame.classList.toggle('connected', active);

    statusText.textContent = active
        ? 'Sensor Online'
        : 'Sensor Offline';

    percent.textContent =
        `${Math.round(t * 100).toString().padStart(2, '0')}%`;

    setFill(`${t * 100}%`);

    scenes.forEach((scene, index) => {
        const weight = weights[index];

        gsap.set(scene, {
            autoAlpha: weight,
            y: (1 - weight) * 50,
            scale: 0.78 + weight * 0.3 + t * 0.08,
            rotationX: (1 - weight) * -18,
            rotationY: (index - 1) * (t - 0.5) * 22,
            skewX: (index - 1) * (1 - weight) * -12
        });
    });

    const paletteT = t < 0.5
        ? t * 2
        : (t - 0.5) * 2;

    const from = t < 0.5 ? accents[0] : accents[1];
    const to = t < 0.5 ? accents[1] : accents[2];

    document.documentElement.style.setProperty(
        '--glow',
        gsap.utils.interpolate(from, to, paletteT)
    );

    requestAnimationFrame(animate);
}

// MV風に光線を走らせ、リングを鼓動させる
gsap.to('.streak', {
    xPercent: 24,
    opacity: 0.25,
    duration: 0.7,
    repeat: -1,
    yoyo: true,
    ease: 'sine.inOut'
});

gsap.to('.orbit', {
    scale: 1.08,
    duration: 2.4,
    repeat: -1,
    yoyo: true,
    ease: 'sine.inOut'
});

requestAnimationFrame(animate);