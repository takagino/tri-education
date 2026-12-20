// 1. 要素の取得
const slideImg = document.getElementById('slide-img');
const slideTitle = document.getElementById('slide-title');
const slideDesc = document.getElementById('slide-desc');
const slideCounter = document.getElementById('slide-counter');
const prevBtn = document.getElementById('prev-btn');
const nextBtn = document.getElementById('next-btn');
const indicatorList = document.getElementById('indicator-list');

// 2. スライドデータ（オブジェクト配列）
const slides = [
  {
    image: 'https://picsum.photos/id/1015/800/450',
    title: '北欧のフィヨルドと渓谷',
    desc: '氷河が削り出した壮大な自然の造形美が広がります。'
  },
  {
    image: 'https://picsum.photos/id/1018/800/450',
    title: '霧に包まれたハイランドの山々',
    desc: '朝霧が晴れゆく幻想的な山岳風景です。'
  },
  {
    image: 'https://picsum.photos/id/1036/800/450',
    title: 'どこまでも続く白銀の雪原',
    desc: '静寂の中に広がる美しい冬の世界です。'
  },
  {
    image: 'https://picsum.photos/id/1043/800/450',
    title: '夕暮れに染まるアルプスの渓谷',
    desc: '沈みゆく太陽が険しい岩肌を黄金色に照らします。'
  }
];

let currentIndex = 0;
const dotBtns = [];

// 3. スライド表示を一括更新する関数
const showSlide = (index) => {
  currentIndex = index;
  const currentSlide = slides[index];

  slideImg.setAttribute('src', currentSlide.image);
  slideImg.setAttribute('alt', currentSlide.title);
  slideTitle.textContent = currentSlide.title;
  slideDesc.textContent = currentSlide.desc;
  slideCounter.textContent = `${index + 1} / ${slides.length}`;

  for (let i = 0; i < dotBtns.length; i++) {
    dotBtns[i].classList.remove('is-active');
  }
  dotBtns[index].classList.add('is-active');
};

// 4. スライド枚数分の丸ボタン（インジケーター）を動的生成
for (let i = 0; i < slides.length; i++) {
  const dot = document.createElement('button');
  dot.setAttribute('type', 'button');
  dot.classList.add('dot-btn');

  // createElementで作った要素に直接クリックイベントを登録
  dot.addEventListener('click', () => {
    showSlide(i);
  });

  indicatorList.append(dot);
  dotBtns.push(dot);
}

// 5. 初期表示
showSlide(0);

// 6. 「次へ」「前へ」ボタンのイベント
nextBtn.addEventListener('click', () => {
  currentIndex++;
  if (currentIndex >= slides.length) {
    currentIndex = 0;
  }
  showSlide(currentIndex);
});

prevBtn.addEventListener('click', () => {
  currentIndex--;
  if (currentIndex < 0) {
    currentIndex = slides.length - 1;
  }
  showSlide(currentIndex);
});
