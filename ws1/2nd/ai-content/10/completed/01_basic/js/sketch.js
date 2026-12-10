// 第2章：GSAPの基本（gsap.from / gsap.to）
function playIntro() {
  // 1. タイトルを下からふわっと弾ませて登場させる
  gsap.from('.title', {
    y: 80,
    opacity: 0,
    scale: 0.8,
    duration: 1.0,
    ease: 'elastic.out(1, 0.5)'
  });

  // 2. サブタイトルを少し遅れてフェードイン
  gsap.from('.sub', {
    y: 30,
    opacity: 0,
    duration: 0.8,
    delay: 0.35,
    ease: 'power3.out'
  });
}

// ページ読み込み時に実行
playIntro();

// クリックで再再生＆色をランダムに変える
document.body.addEventListener('click', () => {
  const colors = ['#38bdf8', '#f472b6', '#facc15', '#4ade80', '#f8fafc'];
  const nextColor = colors[Math.floor(Math.random() * colors.length)];

  gsap.to('.title', {
    color: nextColor,
    rotation: '+=360',
    duration: 0.8,
    ease: 'back.out(1.7)'
  });
});
