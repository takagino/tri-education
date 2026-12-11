// 1. 要素の取得
const sliderBox = document.getElementById('slider-box');
const sliderStatus = document.getElementById('slider-status');
const slideImg = document.getElementById('slide-img');
const slideTag = document.getElementById('slide-tag');
const slideTitle = document.getElementById('slide-title');
const prevBtn = document.getElementById('prev-btn');
const nextBtn = document.getElementById('next-btn');
const dotBtns = document.querySelectorAll('.dot-btn');

// 2. スライドデータ配列（4枚分）
const slideImages = [
  'https://picsum.photos/id/1015/800/420',
  'https://picsum.photos/id/1018/800/420',
  'https://picsum.photos/id/1036/800/420',
  'https://picsum.photos/id/1043/800/420'
];

const slideTags = ['FJORD', 'HIGHLAND', 'GLACIER', 'ALPS'];

const slideTitles = [
  '静寂に包まれる北欧のフィヨルド',
  '霧が流れるスコットランドの大自然',
  'どこまでも広がる白銀の雪原',
  '夕陽に染まる険しいアルプスの稜線'
];

// 状態変数
let currentIndex = 0;
let slideTimerId = null;

// 3. 関数①：スライド表示を一括更新する関数（循環ループ対応）
const showSlide = (index) => {
  if (index >= slideImages.length) {
    index = 0;
  } else if (index < 0) {
    index = slideImages.length - 1;
  }

  currentIndex = index;

  slideImg.setAttribute('src', slideImages[currentIndex]);
  slideTag.textContent = slideTags[currentIndex];
  slideTitle.textContent = slideTitles[currentIndex];

  for (let i = 0; i < dotBtns.length; i++) {
    dotBtns[i].classList.remove('is-active');
  }
  dotBtns[currentIndex].classList.add('is-active');
};

// 4. 関数②：自動再生の開始・停止関数
const startAutoPlay = () => {
  if (slideTimerId !== null) {
    return;
  }

  slideTimerId = setInterval(() => {
    showSlide(currentIndex + 1);
  }, 3000);
};

const stopAutoPlay = () => {
  if (slideTimerId !== null) {
    clearInterval(slideTimerId);
    slideTimerId = null;
  }
};

// 5. 初期表示と自動再生スタート
showSlide(0);
startAutoPlay();

// 6. 前へ / 次へ ボタンのイベント
nextBtn.addEventListener('click', () => {
  showSlide(currentIndex + 1);
});

prevBtn.addEventListener('click', () => {
  showSlide(currentIndex - 1);
});

// 7. ドットボタンのイベント
for (let i = 0; i < dotBtns.length; i++) {
  dotBtns[i].addEventListener('click', () => {
    showSlide(i);
  });
}

// 8. マウスホバーで一時停止・離れたら再開
sliderBox.addEventListener('mouseenter', () => {
  stopAutoPlay();
  sliderStatus.classList.add('is-paused');
  sliderStatus.textContent = '一時停止中';
});

sliderBox.addEventListener('mouseleave', () => {
  startAutoPlay();
  sliderStatus.classList.remove('is-paused');
  sliderStatus.textContent = '自動再生中（3秒間隔）';
});
