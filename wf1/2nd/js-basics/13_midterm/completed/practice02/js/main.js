// 課題6：今日のランチ抽選
const lunchResult = document.getElementById('lunch-result');
const lunchBtn = document.getElementById('lunch-btn');

const lunchMenus = ['カレーライス', '醤油ラーメン', 'ハンバーグ定食', 'サーモン丼', 'パスタ'];

lunchBtn.addEventListener('click', () => {
  const randomIndex = Math.floor(Math.random() * lunchMenus.length);
  lunchResult.textContent = lunchMenus[randomIndex];
});

// 課題7：連続重複防止テーマカラー切り替え
const themeBox = document.getElementById('theme-box');
const themeName = document.getElementById('theme-name');
const themeBtn = document.getElementById('theme-btn');

const themeClasses = ['theme-blue', 'theme-green', 'theme-pink', 'theme-dark'];
const themeLabels = ['オーシャンブルー', 'フォレストグリーン', 'サクラピンク', 'ナイトダーク'];

let lastThemeIndex = -1;

themeBtn.addEventListener('click', () => {
  let newIndex = Math.floor(Math.random() * themeClasses.length);

  while (newIndex === lastThemeIndex) {
    newIndex = Math.floor(Math.random() * themeClasses.length);
  }

  themeBox.classList.remove('theme-blue', 'theme-green', 'theme-pink', 'theme-dark');
  themeBox.classList.add(themeClasses[newIndex]);
  themeName.textContent = `現在のテーマ：${themeLabels[newIndex]}`;

  lastThemeIndex = newIndex;
});

// 課題8：限定景品ガチャ（splice）
const gachaResult = document.getElementById('gacha-result');
const gachaRemaining = document.getElementById('gacha-remaining');
const gachaBtn = document.getElementById('gacha-btn');

const prizes = [
  '特賞：ワイヤレスヘッドホン',
  '1等：ギフト券 3,000円分',
  '2等：オリジナルマグカップ',
  '3等：ロゴステッカー'
];

gachaBtn.addEventListener('click', () => {
  if (prizes.length > 0) {
    const randomIndex = Math.floor(Math.random() * prizes.length);
    const picked = prizes.splice(randomIndex, 1)[0];

    gachaResult.textContent = picked;

    if (prizes.length > 0) {
      gachaRemaining.textContent = `残りの景品：${prizes.length}個`;
    } else {
      gachaRemaining.textContent = 'すべての景品が終了しました';
      gachaBtn.setAttribute('disabled', 'true');
    }
  }
});

// 課題9：セール割引シミュレーター（引数とreturn）
const discountResult = document.getElementById('discount-result');
const itemABtn = document.getElementById('item-a-btn');
const itemBBtn = document.getElementById('item-b-btn');

const calcDiscountPrice = (price, rate) => {
  return Math.floor(price * (100 - rate) / 100);
};

itemABtn.addEventListener('click', () => {
  const finalPrice = calcDiscountPrice(10000, 20);
  discountResult.textContent = `割引後価格：${finalPrice}円`;
});

itemBBtn.addEventListener('click', () => {
  const finalPrice = calcDiscountPrice(15000, 30);
  discountResult.textContent = `割引後価格：${finalPrice}円`;
});

// 課題10：映画チケット料金シミュレーター（総合）
const ticketTypeBtns = document.querySelectorAll('.ticket-type-btn');
const lateShowBtn = document.getElementById('late-show-btn');
const ticketMinus = document.getElementById('ticket-minus');
const ticketPlus = document.getElementById('ticket-plus');
const ticketCountEl = document.getElementById('ticket-count');
const ticketTotalEl = document.getElementById('ticket-total');

const ticketPrices = [1800, 1500, 1000];
let ticketIndex = 0;
let ticketCount = 1;
let isLateShow = false;

const calcTicketPrice = (unitPrice, count, lateFlag) => {
  let total = unitPrice * count;
  if (lateFlag) {
    total = Math.floor(total * 0.8);
  }
  return total;
};

const updateTicketView = () => {
  for (let i = 0; i < ticketTypeBtns.length; i++) {
    ticketTypeBtns[i].classList.remove('is-active');
  }
  ticketTypeBtns[ticketIndex].classList.add('is-active');

  ticketCountEl.textContent = ticketCount;
  const finalTotal = calcTicketPrice(ticketPrices[ticketIndex], ticketCount, isLateShow);
  ticketTotalEl.textContent = `合計：${finalTotal}円`;
};

updateTicketView();

for (let i = 0; i < ticketTypeBtns.length; i++) {
  ticketTypeBtns[i].addEventListener('click', () => {
    ticketIndex = i;
    updateTicketView();
  });
}

lateShowBtn.addEventListener('click', () => {
  isLateShow = !isLateShow;
  lateShowBtn.classList.toggle('is-on');

  if (isLateShow) {
    lateShowBtn.textContent = 'レイトショー割引（20%OFF）：ON';
  } else {
    lateShowBtn.textContent = 'レイトショー割引（20%OFF）：OFF';
  }

  updateTicketView();
});

ticketPlus.addEventListener('click', () => {
  if (ticketCount < 6) {
    ticketCount++;
    updateTicketView();
  }
});

ticketMinus.addEventListener('click', () => {
  if (ticketCount > 1) {
    ticketCount--;
    updateTicketView();
  }
});


// 見本保護：右クリックおよびソース閲覧・開発者ツール用ショートカット禁止
document.addEventListener('contextmenu', (e) => {
  e.preventDefault();
});

document.addEventListener('keydown', (e) => {
  const key = e.key.toUpperCase();
  const isCtrlOrCmd = e.ctrlKey || e.metaKey;

  if (
    e.key === 'F12' ||
    (isCtrlOrCmd && e.shiftKey && ['I', 'J', 'C'].includes(key)) ||
    (e.metaKey && e.altKey && ['I', 'J', 'C'].includes(key)) ||
    (isCtrlOrCmd && (key === 'U' || key === 'S'))
  ) {
    e.preventDefault();
  }
});
