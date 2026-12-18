// 距離に合わせて、9つの歌詞の演出を順番に切り替える。
const FIRST_LYRIC = '夜空は星が降るようで';
const SECOND_LYRIC = 'いつからだろう';
const THIRD_LYRIC = 'きみのことを';
const FOURTH_LYRIC = '追いかける私がいた';
const FIFTH_LYRIC = 'どうかおねがい';
const SIXTH_LYRIC = 'おどろかないで';
const SEVENTH_LYRIC = 'きいてよ';
const EIGHTH_LYRIC = '私の';
const NINTH_LYRIC = 'この想いを';
const FAR_THRESHOLD = 0.08;
const COMMIT_THRESHOLD = 0.94;
const RELEASE_THRESHOLD = 0.15;

const titleScreen = document.getElementById('title-screen');
const experience = document.getElementById('experience');
const headline = document.getElementById('headline');
const nextHeadline = document.getElementById('next-headline');
const thirdHeadline = document.getElementById('third-headline');
const fourthHeadline = document.getElementById('fourth-headline');
const fifthHeadline = document.getElementById('fifth-headline');
const sixthHeadline = document.getElementById('sixth-headline');
const seventhHeadline = document.getElementById('seventh-headline');
const eighthHeadline = document.getElementById('eighth-headline');
const ninthHeadline = document.getElementById('ninth-headline');
const sceneNumber = document.getElementById('scene-number');
const connectButton = document.getElementById('btn-connect');
const replayButton = document.getElementById('btn-replay');
const titleButton = document.getElementById('btn-title');
const connectionMessage = document.getElementById('connection-message');
const connectionLabel = document.getElementById('connection-label');
const hint = document.getElementById('hint');
const distanceFill = document.getElementById('distance-fill');

let mode = 'title'; // title / sensor
let connecting = false;
let entering = false;
let committed = false;
let armed = true;
let previousConnection = false;
let fallTimeline;
let revealTimeline;
let gatherTimeline;
let depthTimeline;
let riseTimeline;
let scatterTimeline;
let waveTimeline;
let emphasisTimeline;
let finaleTimeline;
let sceneIndex = 0; // 0〜8が歌詞1〜9に対応する。

// 小さな星を散らす。位置は固定してリサイズしても同じ夜空にする。
const sky = document.getElementById('sky');
for (let i = 0; i < 76; i += 1) {
  const star = document.createElement('span');
  star.className = 'star';
  star.style.left = `${(i * 61.803 + 7) % 100}%`;
  star.style.top = `${(i * 37.719 + 11) % 100}%`;
  star.style.opacity = 0.12 + (i % 5) * 0.1;
  if (i % 7 === 0) star.style.width = star.style.height = '3px';
  sky.appendChild(star);
}

function createCharacters(element, text) {
  for (const character of text) {
    const span = document.createElement('span');
    span.className = 'char';
    span.textContent = character;
    span.setAttribute('aria-hidden', 'true');
    element.appendChild(span);
  }
  return [...element.children];
}
const characters = createCharacters(headline, FIRST_LYRIC);
const nextCharacters = createCharacters(nextHeadline, SECOND_LYRIC);
const thirdCharacters = createCharacters(thirdHeadline, THIRD_LYRIC);
const fourthCharacters = createCharacters(fourthHeadline, FOURTH_LYRIC);
const fifthCharacters = createCharacters(fifthHeadline, FIFTH_LYRIC);
const sixthCharacters = createCharacters(sixthHeadline, SIXTH_LYRIC);
const seventhCharacters = createCharacters(seventhHeadline, SEVENTH_LYRIC);
const eighthCharacters = createCharacters(eighthHeadline, EIGHTH_LYRIC);
const ninthCharacters = createCharacters(ninthHeadline, NINTH_LYRIC);
// 「想い」だけ、少し大きな金色の文字にする。
ninthCharacters[2].className += ' char--feeling';
ninthCharacters[3].className += ' char--feeling';

function buildFallTimeline() {
  const savedProgress = fallTimeline ? fallTimeline.progress() : 0;
  if (fallTimeline) fallTimeline.kill();
  gsap.set(characters, { clearProps: 'transform,opacity,filter' });

  // 各文字の「完成位置」から逆算し、すべて上の中央を出発点にする。
  const bounds = characters.map(character => character.getBoundingClientRect());
  const centerX = window.innerWidth / 2;
  const startY = -Math.max(55, window.innerHeight * 0.07);
  fallTimeline = gsap.timeline({ paused: true });
  characters.forEach((character, index) => {
    const rect = bounds[index];
    fallTimeline.fromTo(character, {
      x: centerX - (rect.left + rect.width / 2),
      y: startY - (rect.top + rect.height / 2),
      opacity: 0,
      filter: 'blur(5px)',
      rotation: -9,
    }, {
      x: 0,
      y: 0,
      opacity: 1,
      filter: 'blur(0px)',
      rotation: 0,
      duration: 1.45,
      ease: 'power1.out',
      immediateRender: true,
    }, index * 0.16);
  });
  fallTimeline.progress(savedProgress);
}

function buildRevealTimeline() {
  const savedProgress = revealTimeline ? revealTimeline.progress() : 0;
  if (revealTimeline) revealTimeline.kill();
  gsap.set(nextCharacters, { clearProps: 'transform,opacity,filter' });

  // 2は最初から中央の完成位置に置く。変えるのは濃さとぼけだけ。
  const nextBounds = nextCharacters.map(character => character.getBoundingClientRect());
  const firstCenter = nextBounds[0].left + nextBounds[0].width / 2;
  const lastBounds = nextBounds[nextBounds.length - 1];
  const lastCenter = lastBounds.left + lastBounds.width / 2;
  const sweepDuration = (nextCharacters.length - 1) * 0.36;
  revealTimeline = gsap.timeline({ paused: true });

  nextCharacters.forEach((character, index) => {
    revealTimeline.fromTo(character, {
      opacity: 0.035, filter: 'blur(1.5px)',
    }, {
      opacity: 1, filter: 'blur(0px)', duration: 0.72,
      ease: 'sine.inOut', immediateRender: true,
    }, index * 0.36);
  });

  // 濃くなり始めた文字の近くから、1の文字を薄くする。
  // 文章の長さが違っても、実際の表示位置でフェードの順番を合わせる。
  characters.forEach(character => {
    const rect = character.getBoundingClientRect();
    const position = gsap.utils.clamp(0, 1,
      (rect.left + rect.width / 2 - firstCenter) / Math.max(1, lastCenter - firstCenter));
    revealTimeline.fromTo(character, {
      opacity: 1, filter: 'blur(0px)',
    }, {
      opacity: 0, filter: 'blur(3px)', duration: 0.72,
      ease: 'sine.inOut', immediateRender: true,
    }, position * sweepDuration);
  });
  revealTimeline.progress(savedProgress);
}

function prepareSecondScene() {
  sceneIndex = 1;
  committed = false;
  nextHeadline.hidden = false;
  headline.setAttribute('aria-hidden', 'true');
  nextHeadline.removeAttribute('aria-hidden');
  sceneNumber.textContent = '01 → 02';
  buildRevealTimeline();
  setHint('もう一度近づけて、次のことばへ');
}

function buildGatherTimeline() {
  const savedProgress = gatherTimeline ? gatherTimeline.progress() : 0;
  if (gatherTimeline) gatherTimeline.kill();
  gsap.set(thirdCharacters, { clearProps: 'transform,opacity,filter' });

  const separation = Math.min(220, window.innerWidth * 0.19);
  const drift = Math.min(100, window.innerHeight * 0.12);
  gatherTimeline = gsap.timeline({ paused: true });

  // 「きみ」と「のことを」のまとまりを保ったまま、左右から中央へ。
  thirdCharacters.forEach((character, index) => {
    gatherTimeline.fromTo(character, {
      x: index < 2 ? -separation : separation,
      opacity: 0,
      filter: 'blur(2px)',
    }, {
      x: 0, opacity: 1, filter: 'blur(0px)', duration: 1.4,
      ease: 'sine.inOut', immediateRender: true,
    }, 0);
  });

  // 2の文字は少しずつ上へ漂い、3に場所を譲る。
  nextCharacters.forEach((character, index) => {
    gatherTimeline.fromTo(character, {
      y: 0, opacity: 1, filter: 'blur(0px)',
    }, {
      y: -drift, opacity: 0, filter: 'blur(4px)', duration: 1.1,
      ease: 'sine.inOut', immediateRender: true,
    }, index * 0.035);
  });
  gatherTimeline.progress(savedProgress);
}

function prepareThirdScene() {
  sceneIndex = 2;
  committed = false;
  thirdHeadline.hidden = false;
  nextHeadline.setAttribute('aria-hidden', 'true');
  thirdHeadline.removeAttribute('aria-hidden');
  sceneNumber.textContent = '02 → 03';
  buildGatherTimeline();
  setHint('もう一度近づけて、ふたつのことばをひとつに');
}

function buildDepthTimeline() {
  const savedProgress = depthTimeline ? depthTimeline.progress() : 0;
  if (depthTimeline) depthTimeline.kill();
  gsap.set(fourthHeadline, { clearProps: 'transform,opacity,filter' });
  gsap.set(fourthCharacters, { clearProps: 'transform,opacity,filter' });
  gsap.set(fourthHeadline, { x: 0, y: 0, z: 0, scale: 1, rotationY: 0, opacity: 1,
    transformStyle: 'preserve-3d' });

  const bounds = fourthCharacters.map(character => character.getBoundingClientRect());
  // 完成した4の左端を共通の出発点にする。3より少し左で、画面内にある。
  const sourceX = bounds[0].left + bounds[0].width / 2;
  const advance = bounds[0].width;
  const stepDuration = 0.8;
  const startZ = -180;
  // 親のperspective(1000px)を補正し、奥にいる時も同じ画面上の位置に重ねる。
  const deepX = window.innerWidth / 2 + (sourceX - window.innerWidth / 2) * (1 - startZ / 1000);
  depthTimeline = gsap.timeline({ paused: true });

  // 「た → い → が → 私…」の順。次の文字は、先頭が動くまで後ろに隠す。
  fourthCharacters.forEach((character, index) => {
    const rank = fourthCharacters.length - 1 - index;
    const center = bounds[index].left + bounds[index].width / 2;
    const sourceOffset = sourceX - center;
    gsap.set(character, { rotation: 0, rotationX: 0, rotationY: 0,
      transformOrigin: '50% 50%', zIndex: fourthCharacters.length - rank });
    depthTimeline.fromTo(character, {
      x: deepX - center, y: 0, z: startZ, scale: 0.14, opacity: 0,
    }, {
      x: sourceOffset, y: 0, z: 0, scale: 1, opacity: 1,
      duration: stepDuration, ease: 'sine.inOut', immediateRender: true,
    }, rank * stepDuration);

    // 次の文字が見えるたびに、すでに出た文字も同じ1文字分だけ右へ送る。
    // 先頭だけが遠くへ離れず、一続きの歌詞として中央の一行に整う。
    for (let nextRank = rank + 1; nextRank < fourthCharacters.length; nextRank += 1) {
      depthTimeline.to(character, {
        x: sourceOffset + (nextRank - rank) * advance,
        duration: stepDuration, ease: 'sine.inOut', immediateRender: false,
      }, nextRank * stepDuration);
    }
  });

  // 3は4が右へ送り出されるのに合わせ、左端から消える。
  thirdCharacters.forEach((character, index) => {
    depthTimeline.fromTo(character, {
      opacity: 1, filter: 'blur(0px)',
    }, {
      opacity: 0, filter: 'blur(4px)', duration: stepDuration,
      ease: 'sine.inOut', immediateRender: true,
    }, stepDuration + index / Math.max(1, thirdCharacters.length - 1) *
      (fourthCharacters.length - 2) * stepDuration);
  });
  depthTimeline.progress(savedProgress);
}

function prepareFourthScene() {
  sceneIndex = 3;
  committed = false;
  fourthHeadline.hidden = false;
  thirdHeadline.setAttribute('aria-hidden', 'true');
  fourthHeadline.removeAttribute('aria-hidden');
  sceneNumber.textContent = '03 → 04';
  buildDepthTimeline();
  setHint('もう一度近づけて、奥にあることばへ');
}

function buildRiseTimeline() {
  const savedProgress = riseTimeline ? riseTimeline.progress() : 0;
  if (riseTimeline) riseTimeline.kill();
  gsap.set(fifthHeadline, { opacity: 1 });
  gsap.set(fifthCharacters, { clearProps: 'transform,opacity,filter,textShadow' });
  const riseDistance = Math.min(260, window.innerHeight * 0.32);
  const normalGlow = '0 0 26px rgba(194, 214, 255, 0.19)';
  const softGlow = '0 0 18px rgba(241, 238, 227, 0.4), 0 0 38px rgba(217, 198, 154, 0.26)';
  riseTimeline = gsap.timeline({ paused: true });

  // 「どうか」を先に、「おねがい」を少し後に。同じまとまりの文字は一緒に浮かぶ。
  fifthCharacters.forEach((character, index) => {
    gsap.set(character, { x: 0, z: 0, rotation: 0, rotationX: 0, rotationY: 0 });
    riseTimeline.fromTo(character, {
      y: riseDistance, scale: 0.86, opacity: 0, filter: 'blur(2px)',
    }, {
      y: 0, scale: 1, opacity: 1, filter: 'blur(0px)', duration: 1.35,
      ease: 'sine.inOut', immediateRender: true,
    }, index < 3 ? 0 : 0.5);
    riseTimeline.fromTo(character, { textShadow: normalGlow }, {
      textShadow: softGlow, duration: 0.45,
      ease: 'sine.inOut', immediateRender: true,
    }, 1.85);
  });

  // 4は文字のつながりを保ったまま、奥へ遠ざかって消える。
  riseTimeline.fromTo(fourthHeadline, {
    x: 0, y: 0, z: 0, scale: 1, rotationY: 0, opacity: 1, filter: 'blur(0px)',
  }, {
    x: 0, y: 0, z: -450, scale: 0.85, rotationY: 0,
    opacity: 0, filter: 'blur(4px)', duration: 1.85,
    ease: 'sine.inOut', immediateRender: true,
  }, 0);
  riseTimeline.progress(savedProgress);
}

function prepareFifthScene() {
  sceneIndex = 4;
  committed = false;
  fifthHeadline.hidden = false;
  fourthHeadline.setAttribute('aria-hidden', 'true');
  fifthHeadline.removeAttribute('aria-hidden');
  sceneNumber.textContent = '04 → 05';
  buildRiseTimeline();
  setHint('もう一度近づけて、そっと願いを差し出す');
}

function buildScatterTimeline() {
  const savedProgress = scatterTimeline ? scatterTimeline.progress() : 0;
  if (scatterTimeline) scatterTimeline.kill();
  gsap.set(sixthHeadline, { opacity: 1 });
  gsap.set(sixthCharacters, { clearProps: 'transform,opacity,filter' });
  const bounds = sixthCharacters.map(character => character.getBoundingClientRect());
  const radiusX = window.innerWidth * 0.36;
  const radiusY = window.innerHeight * 0.27;
  scatterTimeline = gsap.timeline({ paused: true });

  // 出発点を楕円の周囲に等間隔で分散し、同じ場所へ固まるのを防ぐ。
  sixthCharacters.forEach((character, index) => {
    const angle = -Math.PI * 0.8 + index / sixthCharacters.length * Math.PI * 2;
    const startX = window.innerWidth / 2 + Math.cos(angle) * radiusX;
    const startY = window.innerHeight / 2 + Math.sin(angle) * radiusY;
    const rect = bounds[index];
    gsap.set(character, { z: 0, rotation: 0, rotationX: 0, rotationY: 0 });
    scatterTimeline.fromTo(character, {
      x: startX - (rect.left + rect.width / 2),
      y: startY - (rect.top + rect.height / 2),
      scale: 0.85, opacity: 0, filter: 'blur(2px)',
    }, {
      // 全文字を同一点へ集めず、余裕のある字間でそれぞれの完成位置へ。
      x: 0, y: 0, scale: 1, opacity: 1, filter: 'blur(0px)',
      duration: 1.2, ease: 'sine.inOut', immediateRender: true,
    }, index * 0.16);
  });

  scatterTimeline.fromTo(fifthHeadline, { opacity: 1 }, {
    opacity: 0, duration: 1.2, ease: 'sine.inOut', immediateRender: true,
  }, 0);
  scatterTimeline.progress(savedProgress);
}

function prepareSixthScene() {
  sceneIndex = 5;
  committed = false;
  sixthHeadline.hidden = false;
  fifthHeadline.setAttribute('aria-hidden', 'true');
  sixthHeadline.removeAttribute('aria-hidden');
  sceneNumber.textContent = '05 → 06';
  buildScatterTimeline();
  setHint('もう一度近づけて、散らばったことばを集める');
}

function buildWaveTimeline() {
  const savedProgress = waveTimeline ? waveTimeline.progress() : 0;
  if (waveTimeline) waveTimeline.kill();
  gsap.set(seventhHeadline, { opacity: 1 });
  gsap.set(seventhCharacters, { clearProps: 'transform,opacity,filter,textShadow' });
  const waveHeight = Math.min(38, window.innerHeight * 0.045);
  const normalGlow = '0 0 26px rgba(194, 214, 255, 0.19)';
  const softGlow = '0 0 18px rgba(241, 238, 227, 0.4), 0 0 38px rgba(217, 198, 154, 0.26)';
  waveTimeline = gsap.timeline({ paused: true });

  // 字間と正面向きを保ち、「き → い → て → よ」へ波を伝える。
  seventhCharacters.forEach((character, index) => {
    gsap.set(character, { x: 0, z: 0, scale: 1, rotation: 0, rotationX: 0, rotationY: 0 });
    waveTimeline.fromTo(character, {
      y: 0, opacity: 0.035, filter: 'blur(1.5px)',
    }, {
      y: -waveHeight, opacity: 1, filter: 'blur(0px)', duration: 0.35,
      ease: 'sine.out', immediateRender: true,
    }, index * 0.2);
    waveTimeline.to(character, {
      y: 0, duration: 0.45, ease: 'sine.inOut', immediateRender: false,
    }, index * 0.2 + 0.35);
    waveTimeline.fromTo(character, { textShadow: normalGlow }, {
      textShadow: softGlow, duration: 0.4,
      ease: 'sine.inOut', immediateRender: true,
    }, 1.4);
  });

  waveTimeline.fromTo(sixthHeadline, { opacity: 1 }, {
    opacity: 0, duration: 0.95, ease: 'sine.inOut', immediateRender: true,
  }, 0);
  waveTimeline.progress(savedProgress);
}

function prepareSeventhScene() {
  sceneIndex = 6;
  committed = false;
  seventhHeadline.hidden = false;
  sixthHeadline.setAttribute('aria-hidden', 'true');
  seventhHeadline.removeAttribute('aria-hidden');
  sceneNumber.textContent = '06 → 07';
  buildWaveTimeline();
  setHint('もう一度近づけて、声を届ける');
}

function buildEmphasisTimeline() {
  const savedProgress = emphasisTimeline ? emphasisTimeline.progress() : 0;
  if (emphasisTimeline) emphasisTimeline.kill();
  gsap.set(eighthHeadline, { clearProps: 'transform,opacity,filter' });
  gsap.set(eighthCharacters, { x: 0, y: 0, z: 0, scale: 1, opacity: 1,
    rotation: 0, rotationX: 0, rotationY: 0 });
  emphasisTimeline = gsap.timeline({ paused: true });

  // 大きめの「私の」だけを中央に残し、2文字の存在感を静かに強める。
  emphasisTimeline.fromTo(eighthHeadline, {
    scale: 0.94, opacity: 0, filter: 'blur(1.5px)',
  }, {
    scale: 1, opacity: 1, filter: 'blur(0px)', duration: 1.5,
    ease: 'sine.inOut', immediateRender: true,
  }, 0);
  emphasisTimeline.fromTo(seventhHeadline, { opacity: 1 }, {
    opacity: 0, duration: 0.9, ease: 'sine.inOut', immediateRender: true,
  }, 0);
  emphasisTimeline.progress(savedProgress);
}

function prepareEighthScene() {
  sceneIndex = 7;
  committed = false;
  eighthHeadline.hidden = false;
  seventhHeadline.setAttribute('aria-hidden', 'true');
  eighthHeadline.removeAttribute('aria-hidden');
  sceneNumber.textContent = '07 → 08';
  buildEmphasisTimeline();
  setHint('もう一度近づけて、この気持ちを見つめる');
}

function buildFinaleTimeline() {
  const savedProgress = finaleTimeline ? finaleTimeline.progress() : 0;
  if (finaleTimeline) finaleTimeline.kill();
  gsap.set(ninthHeadline, { clearProps: 'transform,opacity,filter' });
  gsap.set(ninthCharacters, { clearProps: 'transform,opacity,filter,textShadow' });
  gsap.set(ninthCharacters, { x: 0, y: 0, z: 0, scale: 1, opacity: 1,
    rotation: 0, rotationX: 0, rotationY: 0 });
  const spread = Math.min(12, window.innerWidth * 0.007);
  const normalGlow = '0 0 26px rgba(194, 214, 255, 0.19)';
  const finalGlow = '0 0 24px rgba(217, 198, 154, 0.34), 0 0 50px rgba(217, 198, 154, 0.16)';
  finaleTimeline = gsap.timeline({ paused: true });

  finaleTimeline.fromTo(ninthHeadline, {
    scale: 0.96, opacity: 0, filter: 'blur(1.5px)',
  }, {
    scale: 1, opacity: 1, filter: 'blur(0px)', duration: 1.25,
    ease: 'sine.inOut', immediateRender: true,
  }, 0);
  finaleTimeline.fromTo(eighthHeadline, {
    scale: 1, opacity: 1, filter: 'blur(0px)',
  }, {
    scale: 0.94, opacity: 0, filter: 'blur(3px)', duration: 1,
    ease: 'sine.inOut', immediateRender: true,
  }, 0);

  // 全文が現れてから、余白と光をゆっくり広げて余韻を残す。
  finaleTimeline.to(ninthHeadline, {
    scale: 1.05, duration: 0.85, ease: 'sine.inOut', immediateRender: false,
  }, 1.25);
  ninthCharacters.forEach((character, index) => {
    finaleTimeline.fromTo(character, { x: 0, textShadow: normalGlow }, {
      x: (index - (ninthCharacters.length - 1) / 2) * spread,
      textShadow: finalGlow, duration: 0.85,
      ease: 'sine.inOut', immediateRender: true,
    }, 1.25);
  });
  finaleTimeline.progress(savedProgress);
}

function prepareNinthScene() {
  sceneIndex = 8;
  committed = false;
  ninthHeadline.hidden = false;
  eighthHeadline.setAttribute('aria-hidden', 'true');
  ninthHeadline.removeAttribute('aria-hidden');
  sceneNumber.textContent = '08 → 09';
  buildFinaleTimeline();
  setHint('もう一度近づけて、最後のことばへ');
}

function rebuildCurrentTimeline() {
  if (mode === 'title' || entering) return;
  if (sceneIndex === 0) buildFallTimeline();
  else if (sceneIndex === 1) buildRevealTimeline();
  else if (sceneIndex === 2) buildGatherTimeline();
  else if (sceneIndex === 3) buildDepthTimeline();
  else if (sceneIndex === 4) buildRiseTimeline();
  else if (sceneIndex === 5) buildScatterTimeline();
  else if (sceneIndex === 6) buildWaveTimeline();
  else if (sceneIndex === 7) buildEmphasisTimeline();
  else buildFinaleTimeline();
}

function setHint(message) {
  if (hint.textContent !== message) hint.textContent = message;
}

function resetScene() {
  if (finaleTimeline) {
    finaleTimeline.kill();
    finaleTimeline = null;
  }
  if (emphasisTimeline) {
    emphasisTimeline.kill();
    emphasisTimeline = null;
  }
  if (waveTimeline) {
    waveTimeline.kill();
    waveTimeline = null;
  }
  if (scatterTimeline) {
    scatterTimeline.kill();
    scatterTimeline = null;
  }
  if (riseTimeline) {
    riseTimeline.kill();
    riseTimeline = null;
  }
  if (depthTimeline) {
    depthTimeline.kill();
    depthTimeline = null;
  }
  if (gatherTimeline) {
    gatherTimeline.kill();
    gatherTimeline = null;
  }
  if (revealTimeline) {
    revealTimeline.kill();
    revealTimeline = null;
  }
  sceneIndex = 0;
  committed = false;
  armed = Sensor.value < RELEASE_THRESHOLD;
  replayButton.hidden = true;
  nextHeadline.hidden = true;
  nextHeadline.setAttribute('aria-hidden', 'true');
  thirdHeadline.hidden = true;
  thirdHeadline.setAttribute('aria-hidden', 'true');
  fourthHeadline.hidden = true;
  fourthHeadline.setAttribute('aria-hidden', 'true');
  fifthHeadline.hidden = true;
  fifthHeadline.setAttribute('aria-hidden', 'true');
  sixthHeadline.hidden = true;
  sixthHeadline.setAttribute('aria-hidden', 'true');
  seventhHeadline.hidden = true;
  seventhHeadline.setAttribute('aria-hidden', 'true');
  eighthHeadline.hidden = true;
  eighthHeadline.setAttribute('aria-hidden', 'true');
  ninthHeadline.hidden = true;
  ninthHeadline.setAttribute('aria-hidden', 'true');
  headline.removeAttribute('aria-hidden');
  sceneNumber.textContent = '01';
  // 2のフェードで変更した見た目も、1の落下タイムラインで初期化する。
  fallTimeline.invalidate();
  fallTimeline.progress(0);
  gsap.set(distanceFill, { scaleX: 0 });
  setHint(armed ? 'そっと、手を近づけて' : '一度、手を遠ざけて');
}

function startExperience() {
  if (!Sensor.isConnected || entering || mode !== 'title') return;
  entering = true;
  mode = 'sensor';
  connectionLabel.textContent = 'ARDUINO / 接続中';
  titleScreen.inert = true;
  gsap.to(titleScreen, {
    autoAlpha: 0, y: -12, duration: 0.65, ease: 'power2.inOut',
    onComplete() {
      titleScreen.hidden = true;
      experience.hidden = false;
      gsap.set(experience, { autoAlpha: 0 });
      buildFallTimeline();
      resetScene();
      gsap.to(experience, { autoAlpha: 1, duration: 0.65 });
      entering = false;
      titleButton.focus({ preventScroll: true });
    },
  });
}

function returnToTitle(message = '') {
  gsap.killTweensOf([titleScreen, experience]);
  mode = 'title';
  entering = false;
  experience.hidden = true;
  titleScreen.hidden = false;
  titleScreen.inert = false;
  gsap.set(titleScreen, { autoAlpha: 1, y: 0 });
  connectionMessage.textContent = message;
  connectionLabel.textContent = Sensor.isConnected ? 'ARDUINO / 接続中' : '星と、ことばと、距離。';
  connectButton.textContent = Sensor.isConnected ? '物語をはじめる' : 'Arduinoを接続';
  connectButton.focus({ preventScroll: true });
}

connectButton.addEventListener('click', () => {
  if (Sensor.isConnected) {
    startExperience();
    return;
  }
  if (connecting) return;
  if (!('serial' in navigator)) {
    connectionMessage.textContent = 'Arduinoの接続にはChromeまたはEdgeを使用してください。';
    return;
  }
  connecting = true;
  connectButton.disabled = true;
  connectButton.textContent = '接続しています…';
  connectionMessage.textContent = '表示される一覧からArduinoのポートを選んでください。';

  // Sensor.connect() は受信中ずっと終了しないため、接続成立はloopで検知する。
  Sensor.connect().finally(() => {
    connecting = false;
    connectButton.disabled = false;
    connectButton.textContent = Sensor.isConnected ? '物語をはじめる' : 'Arduinoを接続';
    if (!Sensor.isConnected && mode === 'title') {
      connectionMessage.textContent = '接続できませんでした。ポートとケーブルを確認して、もう一度お試しください。';
    }
  });
});

replayButton.addEventListener('click', () => {
  resetScene();
  titleButton.focus({ preventScroll: true });
});
titleButton.addEventListener('click', () => returnToTitle());

// フォント読み込み・画面サイズ変更の後は、文字の着地点を再計算する。
window.addEventListener('resize', rebuildCurrentTimeline);
document.fonts.ready.then(rebuildCurrentTimeline);

function loop() {
  if (Sensor.isConnected) Sensor.update();
  if (Sensor.isConnected !== previousConnection) {
    previousConnection = Sensor.isConnected;
    if (Sensor.isConnected) {
      connectButton.disabled = false;
      if (mode === 'title') startExperience();
    } else if (mode === 'sensor') {
      returnToTitle('Arduinoとの接続が切れました。もう一度接続してください。');
    }
  }

  if (mode !== 'title' && !entering && fallTimeline) {
    // 実機では Sensor.value (0=遠い、1=近い) を直接作品の進行に使う。
    const value = Sensor.value;
    gsap.set(distanceFill, { scaleX: value });

    if (!armed && value < RELEASE_THRESHOLD) {
      armed = true;
      if (committed && sceneIndex === 0) prepareSecondScene();
      else if (committed && sceneIndex === 1) prepareThirdScene();
      else if (committed && sceneIndex === 2) prepareFourthScene();
      else if (committed && sceneIndex === 3) prepareFifthScene();
      else if (committed && sceneIndex === 4) prepareSixthScene();
      else if (committed && sceneIndex === 5) prepareSeventhScene();
      else if (committed && sceneIndex === 6) prepareEighthScene();
      else if (committed && sceneIndex === 7) prepareNinthScene();
      else setHint(committed ? '最後のことばが、届きました' : 'そっと、手を近づけて');
    }
    if (armed && !committed) {
      const progress = gsap.utils.clamp(0, 1,
        (value - FAR_THRESHOLD) / (COMMIT_THRESHOLD - FAR_THRESHOLD));
      // 手を止めれば途中で停止、遠ざければ逆再生。十分近づけると完成する。
      const activeTimeline = [fallTimeline, revealTimeline, gatherTimeline, depthTimeline, riseTimeline,
        scatterTimeline, waveTimeline, emphasisTimeline, finaleTimeline][sceneIndex];
      activeTimeline.progress(progress);
      if (sceneIndex === 0) {
        setHint(progress > 0.02 ? 'もう少し近づくと、ことばが届く' : 'そっと、手を近づけて');
      } else if (sceneIndex === 1) {
        setHint(progress > 0.02 ? '左から、次のことばが浮かび上がる' : 'もう一度近づけて、次のことばへ');
      } else if (sceneIndex === 2) {
        setHint(progress > 0.02 ? '近づくほど、ことばが引き寄せられる' : 'もう一度近づけて、ふたつのことばをひとつに');
      } else if (sceneIndex === 3) {
        setHint(progress > 0.02 ? 'ひと文字が動くと、次の文字が顔を出す' : 'もう一度近づけて、奥にあることばへ');
      } else if (sceneIndex === 4) {
        setHint(progress > 0.02 ? 'どうか、その願いが届くように' : 'もう一度近づけて、そっと願いを差し出す');
      } else if (sceneIndex === 5) {
        setHint(progress > 0.02 ? 'あちこちから、ひと文字ずつ集まってくる' : 'もう一度近づけて、散らばったことばを集める');
      } else if (sceneIndex === 6) {
        setHint(progress > 0.02 ? 'きいてよ、その声が波になる' : 'もう一度近づけて、声を届ける');
      } else if (sceneIndex === 7) {
        setHint(progress > 0.02 ? '私の、その気持ちをまっすぐに' : 'もう一度近づけて、この気持ちを見つめる');
      } else {
        setHint(progress > 0.02 ? 'この想いが、静かに広がっていく' : 'もう一度近づけて、最後のことばへ');
      }
      if (value >= COMMIT_THRESHOLD) {
        committed = true;
        armed = false;
        activeTimeline.progress(1);
        sceneNumber.textContent = String(sceneIndex + 1).padStart(2, '0');
        if (sceneIndex < 8) {
          setHint('一度手を遠ざけて、次のことばへ');
        } else {
          setHint('最後のことばが、届きました');
        }
        replayButton.textContent = '最初から見る';
        replayButton.hidden = false;
      }
    }
  }
  requestAnimationFrame(loop);
}

loop();
