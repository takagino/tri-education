# 10_オブジェクトとHTML動的生成

### JavaScript基礎（月1-2）

[00_導入](https://app.notion.com/p/00_-3c8bdf471aca80718977dd0a6c418f1c?pvs=21)

[01_**基礎知識・変数・データ型**](https://app.notion.com/p/01_-3eebdf471aca80b885faee84d1ee0e34?pvs=21)

[02_DOMの取得と要素の書き換え](https://app.notion.com/p/02_DOM-3eebdf471aca80b2bdf0ccdf290d4f22?pvs=21)

[03_イベント処理とクラス操作](https://app.notion.com/p/03_-3eebdf471aca803c8652dbbe59e55e84?pvs=21)

[04_条件分岐と属性操作](https://app.notion.com/p/04_-3eebdf471aca806498c3dae7d9c63f5a?pvs=21)

[05_配列と繰り返し処理](https://app.notion.com/p/05_-3eebdf471aca801f957ece032296e560?pvs=21)

[06_ループの応用とMathオブジェクト](https://app.notion.com/p/06_-Math-3eebdf471aca8096bb72c68c3a10467e?pvs=21)

[07_関数の定義と活用](https://app.notion.com/p/07_-3eebdf471aca803d968af95d2abfda32?pvs=21)

[08_DOMトラバーサルとイベント委譲](https://app.notion.com/p/08_DOM-3eebdf471aca803bb273f949cc61b1a1?pvs=21)

[09_タイマー処理と非同期アニメーション](https://app.notion.com/p/09_-3eebdf471aca80a5b59ec9ed34701cf5?pvs=21)

[10_オブジェクトとHTML動的生成](https://app.notion.com/p/10_-HTML-3eebdf471aca80038d96fe564ca71dca?pvs=21)

[11_組み込みオブジェクトとスクロール演出](https://app.notion.com/p/11_-3eebdf471aca80f3a0b5d3388b680a82?pvs=21)

[12_フォーム操作とバリデーション](https://app.notion.com/p/12_-3eebdf471aca80f593e9f58639f51660?pvs=21)

[13_最終課題](https://app.notion.com/p/13_-3eebdf471aca806da737c9535074543a?pvs=21)

# 1. はじめに

## 1-1. 確認テスト

- **制限時間：**約10分
- **形式：**4択選択式・全10問
- **対象：**単元09の復習（同期処理と非同期処理、setTimeout / clearTimeout、setInterval / clearInterval、二重起動防止、mouseenter / mouseleave）
- **回答リンク：**

---

## 1-2. 本日のゴール

- 関連するデータを「名前（キー）と値（バリュー）」のペアでまとめる **オブジェクトリテラル（`{ key: value }`）** の基本構造と値の取り出し方を理解できる。
- 複数のデータを構造化して管理する **オブジェクト配列（`[ { ... }, { ... } ]`）** を定義し、ループ処理で各プロパティを取り出せる。
- **`document.createElement()`** と **`append()` / `appendChild()`** を使って、JavaScriptから新しいHTML要素をゼロから組み立てて画面に追加できる。
- 本日の総合課題として、オブジェクト配列のデータからスライドと丸ボタンナビゲーション（インジケーター）を自動生成する **「データ駆動の動的スライドショー」** を完成させる。

---

## 1-3. 開発環境の準備

本日の演習では、前半でオブジェクトとオブジェクト配列の基本を学び、後半で `createElement` を使ったHTML動的生成を実装します。
まずは前半の演習を行う作業フォルダ **`practice01`** を作成してスタートしましょう。

VSCodeで本日の学習フォルダ **`10_objects`** を開き、その中に **`practice01`** フォルダを作成します。

【ディレクトリ構成】

```
10_objects/
└── practice01/
    ├── index.html
    ├── css/
    │   └── style.css
    └── js/
        └── main.js
```

以下のコードをそれぞれのファイルにコピー＆ペーストして準備してください。

`practice01/index.html`

```markup
<!DOCTYPE html>
<html lang="ja">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>10_オブジェクトとHTML動的生成</title>
  <link rel="stylesheet" href="css/style.css">
  <script defer src="js/main.js"></script>
</head>
<body>
  <div class="container">
    <h1>オブジェクトとデータ連携</h1>

    <!-- 演習1：プロフィールカード表示（一緒に解く） -->
    <section class="demo-box">
      <h2>プロフィールカード</h2>
      <div class="profile-card">
        <h3 id="user-name">-</h3>
        <p id="user-role" class="badge">-</p>
        <p id="user-bio">-</p>
      </div>
    </section>

    <!-- 演習1-2：ボタン設定の反映（自力で解く） -->
    <section class="demo-box">
      <h2>カスタムボタン</h2>
      <button type="button" id="status-btn">ボタン</button>
    </section>

    <!-- 演習2：オブジェクト配列から商品一覧を生成 -->
    <section class="demo-box">
      <h2>おすすめ商品一覧</h2>
      <div id="product-list" class="product-grid"></div>
    </section>
  </div>
</body>
</html>
```

`practice01/css/style.css`

```css
@charset "UTF-8";

* {
  box-sizing: border-box;
}

body {
  font-family: sans-serif;
  padding: 40px 20px;
  background-color: #f7fafc;
  color: #2d3748;
}

.container {
  max-width: 680px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.demo-box {
  background: #ffffff;
  padding: 24px;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.demo-box h2 {
  margin-top: 0;
  margin-bottom: 16px;
  font-size: 1.2rem;
}

.profile-card {
  padding: 16px;
  background-color: #edf2f7;
  border-radius: 6px;
}

.profile-card h3 {
  margin: 0 0 8px;
}

.badge {
  display: inline-block;
  margin: 0 0 8px;
  padding: 4px 10px;
  background-color: #3182ce;
  color: #ffffff;
  font-size: 0.85rem;
  border-radius: 4px;
}

.is-rounded {
  padding: 10px 24px;
  border: none;
  border-radius: 24px;
  color: #ffffff;
  font-weight: bold;
  cursor: pointer;
}

.product-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 12px;
}

.product-card {
  padding: 14px;
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  background-color: #f7fafc;
}

.product-card h3 {
  margin: 0 0 6px;
  font-size: 1rem;
}

.product-price {
  margin: 0;
  font-weight: bold;
  color: #e53e3e;
}
```

`practice01/js/main.js`

```javascript
// 10_オブジェクトとHTML動的生成
console.log('practice01 ready');
```

ブラウザで `practice01/index.html` を開き、デベロッパーツールのコンソールに `practice01 ready` と表示されれば準備完了です。

---

# 2. オブジェクトリテラルの基本（`{ key: value }`）

## 2-1. なぜ「オブジェクト」が必要なのか？（配列との違い）

単元05で学んだ **配列（Array）** は、`['りんご', 'バナナ', 'ぶどう']` のように「同じ種類の複数のデータ」を順番（`[0]`, `[1]`, `[2]`）で並べて管理するのに適しています。

一方で、Webサイトで扱う「1人のユーザー情報」や「1つの商品情報」には、次のように**意味の異なる複数の項目**が含まれます。

```javascript
// 配列で1人のユーザーを表す場合（番号だけでは何のデータか分かりにくい）
const userArray = ['田中太郎', 20, 'Webデザイナー'];
console.log(userArray[1]); // 20 が年齢なのか点数なのか、コードを見ただけでは判断しづらい
```

このように、「名前」「年齢」「職業」といった **性質の異なるデータを「ラベル（キー）付き」で1つにまとめて管理する仕組み** が **オブジェクト（Object）** です。

| データ構造 | 囲む記号 | 管理方法 | 得意な用途 |
|---|---|---|---|
| **配列（Array）** | `[ ]`（角括弧） | **番号（インデックス `0, 1, 2...`）** | 同じ種類のデータを順番に並べるリスト |
| **オブジェクト（Object）** | `{ }`（波括弧） | **名前（キー / プロパティ名）** | 1つのモノが持つ複数の情報・設定のまとまり |

---

## 2-2. オブジェクトの作り方と値の取り出し方

オブジェクトは、波括弧 **`{ }`** の中に **`キー: 値`** のペア（これを **プロパティ** と呼びます）をカンマ `,` で区切って記述します。

```javascript
const user = {
  name: '田中太郎',
  age: 20,
  role: 'Webデザイナー'
};
```

### ① ドット記法（基本・最頻出）

プロパティを取り出す基本の書き方は、**`オブジェクト名.キー名`** です。

```javascript
console.log(user.name); // => '田中太郎'
console.log(user.age);  // => 20
console.log(user.role); // => 'Webデザイナー'
```

### ② ブラケット記法（変数でキーを指定したいとき）

角括弧 **`オブジェクト名['キー名']`** の形で取り出すこともできます。
通常はシンプルなドット記法を使いますが、**「キーの名前が変数に入っているとき」** はブラケット記法を使います。

```javascript
console.log(user['name']); // => '田中太郎'

const key = 'role';
console.log(user[key]);    // => 'Webデザイナー'（変数の値を使って取得できる）
console.log(user.key);     // => undefined（'key' という名前のプロパティを探してしまうため注意）
```

### ③ プロパティの書き換えと追加

配列と同じく、`const` で宣言したオブジェクトであっても、中のプロパティを書き換えたり新しいプロパティを追加したりすることができます。

```javascript
const user = {
  name: '田中太郎',
  age: 20
};

// 既存の値を書き換える
user.age = 21;

// 新しいプロパティを追加する
user.city = '名古屋';

console.log(user); // => { name: '田中太郎', age: 21, city: '名古屋' }
```

---

## ⭐︎ 練習：オブジェクトを使ってプロフィールカードを表示しよう

`practice01/js/main.js` にコードを書き、自分の（または架空の）プロフィール情報をオブジェクトで定義して、画面のプロフィールカードに表示させてみましょう。

### 仕様・要件

1. 名前（`#user-name`）、役割（`#user-role`）、自己紹介文（`#user-bio`）の3つのHTML要素を取得してください。
2. `name`、`role`、`bio` の3つのプロパティを持つオブジェクト `userProfile` を作成してください。
3. `userProfile` の各プロパティをドット記法で取り出し、取得した3つのHTML要素のテキストに設定してください。

<callout icon="💡" color="gray_bg">
	**ヒント**
	- オブジェクトリテラルは `const userProfile = { name: '...', role: '...', bio: '...' };` のように記述します。
	- 値の取得には `userProfile.name` のようにドット（`.`）で繋いでプロパティ名を指定します。
</callout>

- 正解のソースコード（practice01/js/main.js）

```javascript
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
```

ブラウザをリロードし、プロフィールカードにオブジェクトの内容が反映されることを確認してください。

---

## ⭐︎ 練習：オブジェクトでボタンの文字・背景色・クラス名をまとめて設定しよう

先ほどのプロフィールカードを応用して、今度は1つのボタンの「テキスト」「背景色」「クラス名」をオブジェクトで管理し、画面に反映させてみましょう。

### 仕様・要件

1. ボタン要素（`#status-btn`）を取得してください。
2. `text`（表示する文字：例 `'購入する'`）、`bgColor`（背景色：例 `'#3182ce'`）、`className`（追加するクラス名：`'is-rounded'`）の3つのプロパティを持つオブジェクト `btnConfig` を作成してください。
3. `btnConfig` の各プロパティをドット記法で取り出し、ボタンのテキスト・背景色・クラスに設定してください。

<callout icon="💡" color="gray_bg">
	**ヒント**
	- テキストは `textContent`、背景色は `style.backgroundColor`、クラスの追加は `classList.add(...)` を使用します。
	- `btnConfig.className` のようにオブジェクトのプロパティをそのまま `classList.add()` の引数に渡すことができます。
</callout>

- 正解のソースコード（practice01/js/main.js に追記）

```javascript
const statusBtn = document.getElementById('status-btn');

const btnConfig = {
  text: '申し込む',
  bgColor: '#3182ce',
  className: 'is-rounded'
};

statusBtn.textContent = btnConfig.text;
statusBtn.style.backgroundColor = btnConfig.bgColor;
statusBtn.classList.add(btnConfig.className);
```

ブラウザをリロードし、ボタンの文字・背景色・角丸のスタイルが一度に反映されることを確認してください。

---

# 3. オブジェクト配列（`[ { ... }, { ... } ]`）

## 3-1. 実務の主役：「オブジェクト配列（`[ { ... }, { ... } ]`）」

単元05〜07では、複数のスライドやプランを扱うときに次のように配列を3本バラバラに用意していました。

```javascript
// これまでの書き方：配列がバラバラで、順番がズレるとバグになりやすい
const planTitles = ['北海道', '京都', '沖縄'];
const planPrices = [35000, 28000, 42000];
const planImages = ['hokkaido.jpg', 'kyoto.jpg', 'okinawa.jpg'];
```

実務のWeb開発では、**1件分のデータを1つのオブジェクトにまとめ、それを配列に入れる「オブジェクト配列」** として管理するのが標準です。

```javascript
// 実務の標準：オブジェクトの配列（[ { ... }, { ... } ]）
const plans = [
  { title: '北海道グルメ旅', price: 35000, image: 'hokkaido.jpg' },
  { title: '京都・古都めぐり', price: 28000, image: 'kyoto.jpg' },
  { title: '沖縄リゾート滞在', price: 42000, image: 'okinawa.jpg' }
];
```

### オブジェクト配列からのデータ取り出し方

配列からインデックスで1つのオブジェクトを取り出し、続けてドット記法でプロパティにアクセスします。

```javascript
// 1件目（インデックス0）のタイトルを取り出す
console.log(plans[0].title); // => '北海道グルメ旅'

// for文で全件を順番に取り出す
for (let i = 0; i < plans.length; i++) {
  console.log(`${plans[i].title}：${plans[i].price}円`);
}
```

<callout icon="📌" color="gray_bg">
	**なぜオブジェクト配列が優れているのか**

	データが1つのオブジェクトにまとまっているため、「タイトルだけ消して価格を消し忘れる」といったデータのズレが起きません。
	また、バックエンドサーバーや外部API（JSONデータ）から取得するデータも、ほぼすべてがこの「オブジェクト配列」の形式で届きます。
</callout>

---

## ⭐︎ 練習：オブジェクト配列から商品カードをまとめて描画しよう

オブジェクト配列に用意した複数の商品データを `for` 文で回し、テンプレートリテラルでHTML文字列を組み立てて `#product-list` に一括描画してみましょう。

### 仕様・要件

1. 商品一覧を表示するエリア（`#product-list`）を取得してください。
2. `name`（商品名）、`price`（価格）、`category`（カテゴリ名）を持つオブジェクトが3〜4件入った配列 `products` を作成してください。
3. HTML文字列を溜めておく変数（初期値は空文字 `''`）を用意し、`for` 文で `products` の全要素をループしてください。
4. 各商品について、`<div class="product-card">` の中にカテゴリ名・商品名・価格（`〇〇円`）を含めたHTML文字列を組み立てて変数へ連結していき、ループ終了後に `#product-list` へ描画してください。

<callout icon="💡" color="gray_bg">
	**ヒント**
	- ループ内の各商品オブジェクトは `products[i]` で取得できるため、商品名は `${products[i].name}` のように埋め込みます。
	- 組み立てたHTML文字列をDOMとして画面に描画するには `.innerHTML` プロパティを使用します。
</callout>

- 正解のソースコード（practice01/js/main.js に追記）

```javascript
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
```

ブラウザを確認し、配列に用意した件数分の商品カードがグリッド状に自動生成されていれば成功です。

---

# 4. DOM要素をゼロから作る：`createElement` と `append`

ここからは、`innerHTML` による文字列連結とは別の、**JavaScriptでHTML要素（DOMノード）そのものを生成して操作・追加する方法** を学びます。
前半のコードを残しておくため、`practice01` フォルダを複製して `practice02` を準備しましょう。

## 4-1. 演習フォルダの複製と準備

1. VSCodeのエクスプローラー上で、**`practice01`** フォルダを右クリックして「コピー」し、「貼り付け」します。
2. 作成されたフォルダの名前を **`practice02`** に変更します。
3. `practice02` フォルダ内の各ファイルを、以下のコードで置き換えてください（`js/main.js` は一旦リセットします）。

【ディレクトリ構成】

```
10_objects/
├── practice01/  ← 前半の成果物
└── practice02/  ← ここから作業するフォルダ
    ├── index.html
    ├── css/
    │   └── style.css
    └── js/
        └── main.js
```

`practice02/index.html`

```markup
<!DOCTYPE html>
<html lang="ja">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>10_createElementと要素の動的生成</title>
  <link rel="stylesheet" href="css/style.css">
  <script defer src="js/main.js"></script>
</head>
<body>
  <div class="container">
    <h1>DOM要素の動的生成</h1>

    <!-- 演習1：タグの動的追加・削除 -->
    <section class="demo-box">
      <h2>スキルタグを追加しよう</h2>
      <div class="form-row">
        <input type="text" id="tag-input" placeholder="例：JavaScript">
        <button type="button" id="add-tag-btn" class="action-btn">追加</button>
      </div>
      <div id="tag-list" class="tag-list"></div>
    </section>

    <!-- 演習2：オブジェクト配列からリンク集を生成 -->
    <section class="demo-box">
      <h2>お役立ちリソース一覧</h2>
      <ul id="resource-list" class="resource-list"></ul>
    </section>
  </div>
</body>
</html>
```

`practice02/css/style.css`

```css
@charset "UTF-8";

* {
  box-sizing: border-box;
}

body {
  font-family: sans-serif;
  padding: 40px 20px;
  background-color: #f7fafc;
  color: #2d3748;
}

.container {
  max-width: 600px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.demo-box {
  background: #ffffff;
  padding: 24px;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.demo-box h2 {
  margin-top: 0;
  margin-bottom: 16px;
  font-size: 1.2rem;
}

.form-row {
  display: flex;
  gap: 8px;
  margin-bottom: 16px;
}

.form-row input {
  flex: 1;
  padding: 8px 12px;
  border: 1px solid #cbd5e0;
  border-radius: 4px;
}

.action-btn {
  padding: 8px 18px;
  background-color: #4299e1;
  color: #ffffff;
  border: none;
  border-radius: 4px;
  font-weight: bold;
  cursor: pointer;
}

.tag-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.tag-item {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  background-color: #ebf8ff;
  color: #2b6cb0;
  border-radius: 20px;
  font-size: 0.9rem;
  font-weight: bold;
  cursor: pointer;
}

.tag-item:hover {
  background-color: #fed7d7;
  color: #c53030;
}

.resource-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.resource-link {
  display: block;
  padding: 12px 16px;
  background-color: #f7fafc;
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  color: #2b6cb0;
  text-decoration: none;
  font-weight: bold;
}

.resource-link:hover {
  background-color: #ebf8ff;
}
```

`practice02/js/main.js`

```javascript
// practice02
console.log('practice02 ready');
```

---

## 4-2. HTML要素を新しく生み出す：`createElement` と `append` / `appendChild`

`innerHTML` を使う方法以外に、JavaScriptで **「本物のHTML要素オブジェクト」** を1つずつ生成して画面に組み込む方法が **`document.createElement()`** です。

基本は常に以下の **3ステップ** で書きます。

```javascript
// Step 1：新しい要素を作る（この時点ではまだ画面には表示されない）
const li = document.createElement('li');

// Step 2：中身やクラス・イベントなどを設定する
li.textContent = '新しいメニュー項目';
li.classList.add('menu-item');

// Step 3：親要素の末尾に追加して画面に表示する
const list = document.getElementById('menu-list');
list.append(li);
```

### `append()` と `appendChild()` の違い

要素を親の末尾に追加するメソッドには、`append()` と `appendChild()` の2つがあります。

| メソッド | 特徴・できること | 使い分け |
|---|---|---|
| **`parent.append(child)`** | 複数の要素やテキストを同時に追加可能（新しい標準） | **基本的にはこちらを使うのがおすすめ** |
| **`parent.appendChild(child)`** | HTML要素（ノード）を1つだけ追加可能（昔からある書き方） | 古いブラウザ対応や既存の教材・コードでよく登場 |

<callout icon="💡" color="gray_bg">
	**`innerHTML` と `createElement` はどう使い分けるのか**

	- **テンプレートリテラル ＋ `innerHTML`**：商品カード一覧のように「同じ形のHTMLをまとめて一気に描画する」ときに記述が短く見やすい。
	- **`createElement` ＋ `append`**：生成した要素1つ1つに個別の `addEventListener` を直接付けたいときや、ユーザー操作に応じて要素を1個ずつ追加・削除したいときに安全。

	※ `parent.innerHTML += '...'` で要素を後から追加すると、すでに同じ親の中にあった別の要素のイベントリスナーが消えてしまう問題が起きるため、動的な追加には `createElement` ＋ `append` を使うのが鉄則です。
</callout>

---

## ⭐︎ 練習：`createElement` と `append` でタグを動的に追加・削除しよう

入力欄に文字を入れて「追加」ボタンを押すと、新しい `<span>` 要素を `createElement` で作成して `#tag-list` に追加し、さらにそのタグ自体をクリックすると削除される機能を実装してみましょう。

### 仕様・要件

1. 入力欄（`#tag-input`）、追加ボタン（`#add-tag-btn`）、タグ表示エリア（`#tag-list`）を取得してください。
2. 追加ボタンがクリックされたときに以下の処理を実行してください：
	- 入力欄の値の前後の空白を取り除いて取得する。
	- 入力値が空でなければ、`<span>` 要素を新しく作成する。
	- 作成した `<span>` 要素に `.tag-item` クラスを付与し、テキストを「入力値 ×」にする。
	- 作成した `<span>` 要素自身にクリックイベントを登録し、クリックされたらその `<span>` 要素自身を画面から削除（`.remove()`）するようにする。
	- `#tag-list` の末尾に作成した要素を追加し、入力欄を空にしてフォーカスを戻す。

<callout icon="💡" color="gray_bg">
	**ヒント**
	- 要素の作成は `document.createElement('span')`、親への追加は `tagList.append(tag)` を使用します。
	- 要素自身を画面から消すには `tag.remove()` メソッドを呼び出します。
	- `createElement` で作った変数 `tag` にそのまま `tag.addEventListener('click', ...)` を登録できるのが、この書き方の大きな強みです。
</callout>

- 正解のソースコード（practice02/js/main.js）

```javascript
const tagInput = document.getElementById('tag-input');
const addTagBtn = document.getElementById('add-tag-btn');
const tagList = document.getElementById('tag-list');

addTagBtn.addEventListener('click', () => {
  const text = tagInput.value.trim();

  if (text !== '') {
    const tag = document.createElement('span');
    tag.classList.add('tag-item');
    tag.textContent = `${text} ×`;

    tag.addEventListener('click', () => {
      tag.remove();
    });

    tagList.append(tag);
    tagInput.value = '';
    tagInput.focus();
  }
});
```

ブラウザで「HTML」「CSS」「JavaScript」などを追加し、追加したタグをクリックすると消えることを確認してください。

---

## ⭐︎ 練習（発展演習）：オブジェクト配列からリンク一覧を `createElement` で生成しよう

リンクのタイトルとURLが入ったオブジェクト配列をもとに、`createElement` と `append` を使って `<li>` と `<a>` を組み立て、安全に別タブで開くリンクリストを自動生成してみましょう。

### 仕様・要件

1. リスト表示エリア（`#resource-list`）を取得してください。
2. `title`（表示名）と `url`（リンク先URL）を持つオブジェクトを3件以上入れた配列 `resources` を作成してください。
3. `for` 文で `resources` をループし、各周回で以下の要素を `createElement` で組み立てて `#resource-list` に追加してください：
	- `<li>` 要素を作成する。
	- `<a>` 要素を作成し、`.resource-link` クラス、`textContent`、`href` 属性、および別タブで開くための `target="_blank"` と `rel="noopener noreferrer"` を設定する。
	- `<li>` の中に `<a>` を追加し、`#resource-list` の中に `<li>` を追加する。

<callout icon="💡" color="gray_bg">
	**ヒント**
	- `<a>` 要素の `href` や `target`、`rel` は、`link.setAttribute('href', resources[i].url)` のように設定します。
	- 親子関係の組み立て順序は、`li.append(link)` で `<li>` の中に `<a>` を入れ、次に `resourceList.append(li)` で `<ul>` の中に `<li>` を入れます。
</callout>

- 正解のソースコード（practice02/js/main.js に追記）

```javascript
const resourceList = document.getElementById('resource-list');

const resources = [
  { title: 'MDN Web Docs（JavaScript）', url: 'https://developer.mozilla.org/ja/docs/Web/JavaScript' },
  { title: 'Can I use（ブラウザ対応確認）', url: 'https://caniuse.com/' },
  { title: 'Google Fonts', url: 'https://fonts.google.com/' }
];

for (let i = 0; i < resources.length; i++) {
  const li = document.createElement('li');
  const link = document.createElement('a');

  link.classList.add('resource-link');
  link.textContent = `${resources[i].title} ↗`;
  link.setAttribute('href', resources[i].url);
  link.setAttribute('target', '_blank');
  link.setAttribute('rel', 'noopener noreferrer');

  li.append(link);
  resourceList.append(li);
}
```

ブラウザを確認し、配列のデータから3つのリンクカードが自動生成され、クリックで別タブが開くことを確認してください。

---

# 5. 本日の総合課題

## 5-1. 課題概要：データ駆動の「動的スライドショー」の実装

単元05〜09では、HTML側にスライド画像やインジケーターの丸ボタン（ドット）をあらかじめ手書きで並べていました。
しかし実務では、スライドの枚数が3枚から5枚に増えたときでもHTMLを書き換えずに済むよう、**JavaScriptの「オブジェクト配列」を元データにして、インジケーターの丸ボタンや表示内容を動的に生成する** 設計がよく使われます。

本日の総仕上げとして、オブジェクト配列と `createElement`、`append` を組み合わせた **「データ駆動の動的スライドショー」** を完成させましょう。

---

## 5-2. 演習ファイルの準備

直前の練習フォルダ（`practice02`）を丸ごと複製し、フォルダ名を **`dynamicSlider`** に変更してください。

【ディレクトリ構成】

```
10_objects/
├── practice01/     ← 前半の成果物
├── practice02/     ← 後半の成果物
└── dynamicSlider/  ← ★本日の総合課題用フォルダ
    ├── index.html
    ├── css/
    │   └── style.css
    └── js/
        └── main.js
```

`dynamicSlider` フォルダ内の各ファイルを、以下のコードで上書きしてください（`js/main.js` は中身を空にして、自力でJavaScriptを記述していきます）。

`dynamicSlider/index.html`

```markup
<!DOCTYPE html>
<html lang="ja">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>10_課題：動的スライドショー</title>
  <link rel="stylesheet" href="css/style.css">
  <script defer src="js/main.js"></script>
</head>
<body>
  <div class="slider-wrapper">
    <header class="page-header">
      <h1>世界の絶景スライドショー</h1>
      <p id="slide-counter" class="counter">1 / 1</p>
    </header>

    <div class="slide-view">
      <img id="slide-img" src="" alt="">
      <div class="slide-info">
        <h2 id="slide-title">-</h2>
        <p id="slide-desc">-</p>
      </div>
    </div>

    <div class="controls">
      <button type="button" id="prev-btn" class="nav-btn">前へ</button>
      <!-- ↓ ここにJSで丸ボタン（インジケーター）を自動生成する -->
      <div id="indicator-list" class="indicator-list"></div>
      <button type="button" id="next-btn" class="nav-btn">次へ</button>
    </div>
  </div>
</body>
</html>
```

`dynamicSlider/css/style.css`

```css
@charset "UTF-8";

* {
  box-sizing: border-box;
}

body {
  margin: 0;
  font-family: sans-serif;
  background-color: #1a202c;
  color: #ffffff;
  padding: 40px 20px;
}

.slider-wrapper {
  max-width: 640px;
  margin: 0 auto;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.page-header h1 {
  font-size: 1.4rem;
  margin: 0;
}

.counter {
  margin: 0;
  font-weight: bold;
  color: #90cdf4;
}

.slide-view {
  background-color: #2d3748;
  border-radius: 10px;
  overflow: hidden;
  margin-bottom: 16px;
}

.slide-view img {
  width: 100%;
  height: 340px;
  object-fit: cover;
  display: block;
}

.slide-info {
  padding: 16px 20px;
}

.slide-info h2 {
  margin: 0 0 6px;
  font-size: 1.2rem;
}

.slide-info p {
  margin: 0;
  color: #cbd5e0;
  font-size: 0.95rem;
}

.controls {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.nav-btn {
  padding: 8px 18px;
  background-color: #4a5568;
  color: #ffffff;
  border: none;
  border-radius: 6px;
  font-weight: bold;
  cursor: pointer;
}

.nav-btn:hover {
  background-color: #718096;
}

.indicator-list {
  display: flex;
  gap: 10px;
}

.dot-btn {
  width: 14px;
  height: 14px;
  padding: 0;
  border-radius: 50%;
  border: none;
  background-color: #4a5568;
  cursor: pointer;
  transition: transform 0.2s, background-color 0.2s;
}

.dot-btn.is-active {
  background-color: #4299e1;
  transform: scale(1.25);
}
```

`dynamicSlider/js/main.js`

```javascript
// dynamicSlider
console.log('dynamicSlider ready');
```

---

## 5-3. 仕様・要件

### 必須要件（基本機能）

1. **スライドデータの準備（オブジェクト配列）**：
	- 4件以上のスライドデータが入ったオブジェクト配列 `slides` を定義してください。
	- 各オブジェクトには `image`（画像URL）、`title`（タイトル）、`desc`（説明文）の3つのプロパティを持たせること。
	- 現在表示中のスライド番号を保持する変数 `currentIndex`（初期値 `0`）を用意すること。
2. **インジケーター（丸ボタン）の動的生成とイベント登録**：
	- 生成した丸ボタンを管理するための空の配列 `dotBtns = []` を用意してください。
	- `for` 文で `slides` の要素数だけループし、`createElement('button')` で丸ボタンを自動生成して `#indicator-list` に `append` してください。
	- 各ボタンに `type="button"` 属性と `.dot-btn` クラスを設定し、クリックされたら対応する番号 `i` で `showSlide` を呼び出すクリックイベントを直接登録すること。
	- 生成した丸ボタンは、後から `.is-active` を付け替えられるよう `dotBtns` 配列にも `.push()` しておくこと。
3. **スライド表示を更新する関数 `showSlide(index)`**：
	- 渡された `index` で `currentIndex` を更新すること。
	- `#slide-img` の `src` と `alt`、`#slide-title`、`#slide-desc` を、`slides[index]` の各プロパティで書き換えること。
	- `#slide-counter` を `現在の番号 / 全体枚数`（例：`1 / 4`）に更新すること。
	- `dotBtns` 配列のすべての丸ボタンに対して排他制御を行い、現在のスライドに対応する丸ボタンだけに `.is-active` クラスを付けること。
4. **「前へ」「次へ」ボタンの登録と初期表示**：
	- ページ読み込み直後に `showSlide(0)` を呼び出して初期表示を行うこと。
	- 「前へ」「次へ」ボタンで循環移動（最初・最後でループする）を実装すること。

<callout icon="💡" color="gray_bg">
	**ヒント**
	- `createElement('button')` で作った要素は、変数 `dot` に格納されているその場で直接 `dot.addEventListener('click', ...)` を登録できます。これが `innerHTML` ではなく `createElement` を使う大きなメリットです。
	- 生成した `dot` を `dotBtns.push(dot)` で配列に入れておくことで、あとから `querySelectorAll` を呼び直すことなく `showSlide()` 内でそのまま排他制御ができます。
</callout>

---

## 5-4. 解答例と解説

自力で実装に挑戦したあと、以下の解答例を開いてコードを確認してみましょう。

- 正解のソースコード（dynamicSlider/js/main.js）

```javascript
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
```

---

## 5-5. 提出方法・期限

`10_objects` フォルダ内に **`practice01`**、**`practice02`**、**`dynamicSlider`** の3つのフォルダが揃っていることを確認し、来週の授業開始までにGitHubへ同期（commit & push）してください。
