const stageEl = document.getElementById('stage');
const lettersEl = document.getElementById('letters');
const stageNameEl = document.getElementById('stage-name');
const readoutEl = document.getElementById('readout');
const meterEl = document.getElementById('meter');
const demoControl = document.getElementById('demo-control');
const connectBtn = document.getElementById('btn-connect');
const statusEl = document.getElementById('status');
const flashEl = document.getElementById('impact-flash');

const scenes = [
  { word: 'MEET', label: 'STAGE 2 — MEET', start: 0.5, color: '#f4f6ff', background: '#1a3b66', shadow: 'rgba(170, 213, 255, .9)' },
  { word: 'CONNECT', label: 'STAGE 3 — CONNECT', start: 1.85, color: '#d1ceff', background: '#35306f', shadow: 'rgba(177, 164, 255, .95)' },
  { word: 'TOGETHER', label: 'STAGE 4 — TOGETHER', start: 3.2, color: '#ffd0b8', background: '#713b49', shadow: 'rgba(255, 174, 143, .95)' }
];
const sceneDuration = 5;
const ambientLetterCount = 120;
let letterPool = [];
let anchorPool = [];
let timeline;
let demoTarget = 0;
let currentProgress = 0;
let activeStage = '';
let isFloating = false;

function getRequiredLetters() {
  const maximumCounts = new Map();
  for (const { word } of scenes) {
    const counts = new Map();
    for (const letter of word) counts.set(letter, (counts.get(letter) || 0) + 1);
    for (const [letter, count] of counts) {
      maximumCounts.set(letter, Math.max(maximumCounts.get(letter) || 0, count));
    }
  }
  return [...maximumCounts].flatMap(([letter, count]) => Array(count).fill(letter));
}

function shuffle(items) {
  for (let index = items.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [items[index], items[swapIndex]] = [items[swapIndex], items[index]];
  }
  return items;
}

function scatterLetters() {
  gsap.killTweensOf(anchorPool);
  lettersEl.replaceChildren();
  anchorPool = [];
  isFloating = false;
  const inventory = getRequiredLetters();
  while (inventory.length < ambientLetterCount) {
    inventory.push(String.fromCharCode(65 + Math.floor(Math.random() * 26)));
  }

  const grayTones = ['#e4e8ef', '#c6cbd4', '#aab1bd', '#8791a0'];
  letterPool = shuffle(inventory).map((character) => {
    const anchor = document.createElement('span');
    anchor.className = 'letter-anchor';
    const letter = document.createElement('span');
    letter.className = 'letter';
    letter.textContent = character;
    letter.setAttribute('aria-hidden', 'true');

    const size = gsap.utils.random(18, 54);
    const homeX = gsap.utils.random(12, Math.max(13, innerWidth - 60));
    const homeY = gsap.utils.random(46, Math.max(47, innerHeight - 118));
    const rotation = gsap.utils.random(-58, 58);
    const scale = gsap.utils.random(0.68, 1.42);
    const opacity = gsap.utils.random(0.48, 0.94);
    const color = grayTones[Math.floor(Math.random() * grayTones.length)];
    anchor.style.left = `${homeX}px`;
    anchor.style.top = `${homeY}px`;
    letter.style.fontSize = `${size}px`;
    letter.dataset.homeX = String(homeX);
    letter.dataset.homeY = String(homeY);
    letter.dataset.homeSize = String(size);
    letter.dataset.homeScale = String(scale);
    letter.dataset.homeRotation = String(rotation);
    letter.dataset.homeOpacity = String(opacity);
    letter.dataset.homeColor = color;
    anchor.appendChild(letter);
    lettersEl.appendChild(anchor);
    anchorPool.push(anchor);
    gsap.set(letter, { rotation, scale, opacity, color });
    return letter;
  });
}

function chooseLetters(word) {
  const alreadyChosen = new Set();
  return [...word].map((character) => {
    const candidates = letterPool.filter((letter) => letter.textContent === character && !alreadyChosen.has(letter));
    const chosen = candidates[Math.floor(Math.random() * candidates.length)];
    alreadyChosen.add(chosen);
    return chosen;
  });
}

function wordFontSize() {
  return Math.min(224, Math.max(46, innerWidth * 0.16));
}

function getWordPositions(word, size) {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');
  context.font = `400 ${size}px "Archivo Black"`;
  const gap = size * 0.015;
  const widths = [...word].map((letter) => context.measureText(letter).width);
  const totalWidth = widths.reduce((sum, width) => sum + width, 0) + gap * (word.length - 1);
  let x = (innerWidth - totalWidth) / 2;
  const y = (innerHeight - size) / 2;
  const positions = widths.map((width) => {
    const position = { x, y };
    x += width + gap;
    return position;
  });
  return positions;
}

function animateWordInTimeline(scene) {
  letterPool.forEach((letter) => letter.classList.remove('is-gathered'));
  const chosen = chooseLetters(scene.word);
  chosen.forEach((letter) => letter.classList.add('is-gathered'));
  const size = wordFontSize();
  const positions = getWordPositions(scene.word, size);

  // まず全ての字を元の散らばった位置へ戻し、必要な字だけを中央へ集める。
  timeline.to(letterPool, {
    x: 0,
    y: 0,
    rotation: (index, target) => Number(target.dataset.homeRotation),
    scale: (index, target) => Number(target.dataset.homeScale),
    fontSize: (index, target) => `${target.dataset.homeSize}px`,
    opacity: 0.68,
    color: '#9da7b5',
    textShadow: '0 0 0px rgba(0,0,0,0)',
    duration: 0.18,
    ease: 'power1.inOut'
  }, scene.start);

  timeline.to(chosen, {
    x: (index, letter) => positions[index].x - Number(letter.dataset.homeX),
    y: (index, letter) => positions[index].y - Number(letter.dataset.homeY),
    rotation: 0,
    scale: 1.16,
    fontSize: `${size}px`,
    opacity: 1,
    color: scene.color,
    textShadow: `0 0 34px ${scene.shadow}`,
    duration: 0.62,
    stagger: { each: 0.045, from: 'random' },
    ease: 'back.out(2.4)'
  }, scene.start + 0.22);

  timeline.to(chosen, {
    scale: 1.02,
    textShadow: `0 0 17px ${scene.shadow}`,
    duration: 0.24,
    stagger: { each: 0.018, from: 'random' },
    ease: 'elastic.out(1, 0.55)'
  }, scene.start + 0.98);

  timeline.fromTo(flashEl,
    { opacity: 0.48, scale: 0.58 },
    { opacity: 0, scale: 1.24, duration: 0.72, ease: 'power2.out' },
    scene.start + 0.38
  );

  timeline.to(stageEl, {
    backgroundColor: scene.background,
    duration: 0.52,
    ease: 'sine.inOut'
  }, scene.start);
}

function buildTimeline() {
  if (timeline) timeline.kill();
  scatterLetters();
  timeline = gsap.timeline({ paused: true, defaults: { ease: 'none' } });
  for (const scene of scenes) animateWordInTimeline(scene);
  timeline.to({}, { duration: sceneDuration - timeline.duration() }, timeline.duration());
  timeline.progress(currentProgress);
  // 文字が中央に集まっている間も、背景のアンカーは漂い続ける。
  setWaterDrift(true);
}

function stageFor(progress) {
  if (progress < 0.25) return 'STAGE 1 — DISTANCE';
  if (progress < 0.5) return 'STAGE 2 — MEET';
  if (progress < 0.75) return 'STAGE 3 — CONNECT';
  return 'STAGE 4 — TOGETHER';
}

function setWaterDrift(enabled) {
  if (enabled === isFloating) return;
  isFloating = enabled;

  if (enabled) {
    anchorPool.forEach((anchor) => {
      gsap.to(anchor, {
        x: () => gsap.utils.random(-38, 38),
        y: () => gsap.utils.random(-30, 30),
        rotation: () => gsap.utils.random(-11, 11),
        duration: () => gsap.utils.random(3.5, 6.5),
        delay: () => gsap.utils.random(0, 3),
        ease: 'sine.inOut',
        repeat: -1,
        yoyo: true
      });
    });
    return;
  }

  gsap.killTweensOf(anchorPool);
  gsap.to(anchorPool, {
    x: 0,
    y: 0,
    rotation: 0,
    duration: 0.45,
    stagger: 0.001,
    ease: 'sine.out'
  });
}

demoControl.addEventListener('input', () => {
  demoTarget = Number(demoControl.value) / 100;
});

window.addEventListener('pointermove', (event) => {
  if (Sensor.isConnected || event.target === demoControl) return;
  demoTarget = event.clientX / window.innerWidth;
  demoControl.value = String(Math.round(demoTarget * 100));
});

window.addEventListener('resize', () => buildTimeline());

connectBtn.addEventListener('click', async () => {
  connectBtn.disabled = true;
  statusEl.textContent = 'シリアルポートを選択してください…';
  const connected = await Sensor.connect();
  if (connected) {
    connectBtn.hidden = true;
    demoControl.disabled = true;
    statusEl.textContent = 'センサー接続中 · 手を近づけたり離したりしてください';
  } else {
    connectBtn.disabled = false;
    statusEl.textContent = Sensor.errorMessage || '接続できませんでした · ポートを確認してください';
  }
});

function animate() {
  let targetProgress;
  if (Sensor.isConnected) {
    Sensor.update();
    targetProgress = Sensor.value;
    readoutEl.textContent = `SENSOR / ${Sensor.rawValue} — ${targetProgress.toFixed(2)}`;
  } else {
    targetProgress = demoTarget;
    readoutEl.textContent = `PREVIEW / ${currentProgress.toFixed(2)} — ${stageFor(currentProgress).replace('STAGE ', '')}`;
  }

  currentProgress += (targetProgress - currentProgress) * 0.075;
  timeline.progress(currentProgress);
  gsap.set(meterEl, { scaleX: currentProgress });

  const nextStage = stageFor(currentProgress);
  if (nextStage !== activeStage) {
    activeStage = nextStage;
    stageNameEl.textContent = nextStage;
  }
  requestAnimationFrame(animate);
}

buildTimeline();
document.fonts?.ready.then(() => buildTimeline());
animate();
