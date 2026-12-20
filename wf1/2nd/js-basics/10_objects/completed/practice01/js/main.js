// 演習1：プロフィールカード表示
const userNameEl = document.getElementById('user-name');
const userRoleEl = document.getElementById('user-role');
const userBioEl = document.getElementById('user-bio');

const userProfile = {
  name: '山田 花子',
  role: 'フロントエンドエンジニア',
  bio: 'JavaScriptとUIアニメーションの設計が得意です。'
};

userNameEl.textContent = userProfile.name;
userRoleEl.textContent = userProfile.role;
userBioEl.textContent = userProfile.bio;

// 演習1-2：ボタンの文字・背景色・クラス名をまとめて設定
const statusBtn = document.getElementById('status-btn');

const btnConfig = {
  text: '申し込む',
  bgColor: '#3182ce',
  className: 'is-rounded'
};

statusBtn.textContent = btnConfig.text;
statusBtn.style.backgroundColor = btnConfig.bgColor;
statusBtn.classList.add(btnConfig.className);

// 演習2：オブジェクト配列から商品カードをまとめて描画
const productList = document.getElementById('product-list');

const products = [
  { name: 'メカニカルキーボード', price: 12800, category: '周辺機器' },
  { name: 'USB-C ハブ', price: 4500, category: 'アクセサリー' },
  { name: 'モニターライト', price: 6900, category: 'デスク用品' }
];

let productHtml = '';

for (let i = 0; i < products.length; i++) {
  productHtml += `
    <div class="product-card">
      <p class="badge">${products[i].category}</p>
      <h3>${products[i].name}</h3>
      <p class="product-price">${products[i].price}円</p>
    </div>
  `;
}

productList.innerHTML = productHtml;
