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

// 課題10：カスタムツアー見積もり＆予約確認モーダル（総合）
const planBtns = document.querySelectorAll('.plan-btn');
const randomPlanBtn = document.getElementById('random-plan-btn');
const planImage = document.getElementById('plan-image');
const planTitle = document.getElementById('plan-title');
const planUnitPrice = document.getElementById('plan-unit-price');

const minusBtn = document.getElementById('minus-btn');
const plusBtn = document.getElementById('plus-btn');
const peopleCount = document.getElementById('people-count');
const totalPrice = document.getElementById('total-price');

const openConfirmBtn = document.getElementById('open-confirm-btn');
const confirmModal = document.getElementById('confirm-modal');
const modalOverlay = document.getElementById('modal-overlay');
const closeModalIcon = document.getElementById('close-modal-icon');
const backBtn = document.getElementById('back-btn');

const modalPlanTitle = document.getElementById('modal-plan-title');
const modalPeopleCount = document.getElementById('modal-people-count');
const modalTotalPrice = document.getElementById('modal-total-price');

const planTitles = [
  '北海道グルメ満喫 3日間',
  '京都・古都の歴史めぐり 3日間',
  '沖縄美ら海リゾート滞在 4日間'
];

const planImages = [
  'https://picsum.photos/id/1018/700/360',
  'https://picsum.photos/id/1043/700/360',
  'https://picsum.photos/id/1015/700/360'
];

const planPrices = [35000, 28000, 42000];

let currentPlanIndex = 0;
let people = 1;

const calcTotal = (unitPrice, count) => {
  return Math.floor(unitPrice * count * 1.1);
};

const updateView = (index) => {
  currentPlanIndex = index;

  planImage.setAttribute('src', planImages[index]);
  planTitle.textContent = planTitles[index];
  planUnitPrice.textContent = planPrices[index];

  for (let i = 0; i < planBtns.length; i++) {
    planBtns[i].classList.remove('is-active');
  }
  planBtns[index].classList.add('is-active');

  peopleCount.textContent = people;
  const total = calcTotal(planPrices[index], people);
  totalPrice.textContent = total;
};

const openConfirmModal = () => {
  const total = calcTotal(planPrices[currentPlanIndex], people);

  modalPlanTitle.textContent = planTitles[currentPlanIndex];
  modalPeopleCount.textContent = `${people}名様`;
  modalTotalPrice.textContent = `${total}円（税込）`;

  confirmModal.classList.add('is-open');
};

const closeConfirmModal = () => {
  confirmModal.classList.remove('is-open');
};

// 初期表示
updateView(0);

// プラン選択ボタンのイベント登録
for (let i = 0; i < planBtns.length; i++) {
  planBtns[i].addEventListener('click', () => {
    updateView(i);
  });
}

// おまかせ（ランダム）ボタンのイベント設定（連続重複防止付き）
randomPlanBtn.addEventListener('click', () => {
  let newIndex = Math.floor(Math.random() * planTitles.length);

  while (newIndex === currentPlanIndex) {
    newIndex = Math.floor(Math.random() * planTitles.length);
  }

  updateView(newIndex);
});

// 人数増減ボタンのイベント設定
plusBtn.addEventListener('click', () => {
  people++;
  updateView(currentPlanIndex);
});

minusBtn.addEventListener('click', () => {
  if (people > 1) {
    people--;
    updateView(currentPlanIndex);
  }
});

// モーダル開閉のイベント設定
openConfirmBtn.addEventListener('click', () => {
  openConfirmModal();
});

closeModalIcon.addEventListener('click', () => {
  closeConfirmModal();
});

backBtn.addEventListener('click', () => {
  closeConfirmModal();
});

modalOverlay.addEventListener('click', () => {
  closeConfirmModal();
});
