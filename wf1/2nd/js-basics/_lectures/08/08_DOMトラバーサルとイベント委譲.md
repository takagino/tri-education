# 08_DOMトラバーサルとイベント委譲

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
- **対象：**単元07の復習（アロー関数の定義と呼び出し、仮引数・実引数・デフォルト引数、return文による戻り値と処理終了、変数のスコープ、共通関数によるUI制御など）
- **回答リンク：**

---

## 1-2. 本日のゴール

- IDやクラス名を個別に指定しなくても、ある要素を基準にして **親・子・兄弟要素へ相対的に移動する「DOMトラバーサル」**（`parentElement`、`nextElementSibling`、`previousElementSibling`、`closest()`）を使いこなせる。
- 子要素で起きたクリックイベントが親要素へと順番に伝播する **「イベントバブリング」** の仕組みを理解できる。
- イベントオブジェクト（`e`）の **`e.target`（実際にクリックされた要素）** と **`e.currentTarget`（イベントを登録した要素）** の違いを明確に区別できる。
- 親要素1箇所にイベントを登録して複数の子要素を効率よく制御する **「イベント委譲（Event Delegation）」** を実装できる。
- 本日の総合課題として、DOMトラバーサルとイベント委譲を組み合わせた **「サポートセンター（FAQアコーディオン・ニュース絞り込み・詳細モーダル）」** を完成させる。

---

## 1-3. 開発環境の準備

本日の演習では、前半で「DOMトラバーサル」の基本とアコーディオンUIを学び、後半で「イベント委譲」を使った効率的なUI制御に取り組みます。
まずは前半の演習を行う作業フォルダ **`practice01`** を作成してスタートしましょう。

VSCodeで本日の学習フォルダ **`08_traversal`** を開き、その中に **`practice01`** フォルダを作成します。

【ディレクトリ構成】

```
08_traversal/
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
  <title>08_DOMトラバーサル</title>
  <link rel="stylesheet" href="css/style.css">
  <script defer src="js/main.js"></script>
</head>
<body>
  <div class="container">
    <h1>DOMトラバーサル（要素の相対指定）</h1>

    <!-- 演習1：親要素と隣の要素を辿る練習 -->
    <section class="demo-box">
      <h2>カード内の要素操作（parentElement / nextElementSibling）</h2>
      <div class="memo-list">
        <div class="memo-card">
          <button type="button" class="memo-btn">お知らせ 1 を切り替える</button>
          <p class="memo-detail">1つ目のお知らせの詳細テキストです。</p>
        </div>
        <div class="memo-card">
          <button type="button" class="memo-btn">お知らせ 2 を切り替える</button>
          <p class="memo-detail">2つ目のお知らせの詳細テキストです。</p>
        </div>
      </div>
    </section>

    <!-- 演習2：複数配置のFAQアコーディオン -->
    <section class="demo-box">
      <h2>よくある質問（FAQアコーディオン）</h2>
      <div class="faq-list">
        <div class="faq-item">
          <button type="button" class="faq-question">
            <span>Q. 営業時間は何時から何時までですか？</span>
            <span class="faq-icon">＋</span>
          </button>
          <div class="faq-answer">
            <p>A. 平日の 10:00 〜 19:00 まで営業しております（土日祝日は定休です）。</p>
          </div>
        </div>

        <div class="faq-item">
          <button type="button" class="faq-question">
            <span>Q. 駐車場は利用できますか？</span>
            <span class="faq-icon">＋</span>
          </button>
          <div class="faq-answer">
            <p>A. 店舗の裏手に専用駐車場を5台分ご用意しております。無料でご利用いただけます。</p>
          </div>
        </div>

        <div class="faq-item">
          <button type="button" class="faq-question">
            <span>Q. 支払い方法は何に対応していますか？</span>
            <span class="faq-icon">＋</span>
          </button>
          <div class="faq-answer">
            <p>A. 現金のほか、各種クレジットカードおよび電子マネー決済に対応しております。</p>
          </div>
        </div>
      </div>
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
  max-width: 640px;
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

/* 演習1：メモカード */
.memo-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.memo-card {
  padding: 16px;
  border: 2px solid #e2e8f0;
  border-radius: 6px;
  background-color: #f7fafc;
  transition: border-color 0.2s, background-color 0.2s;
}

.memo-card.is-active {
  border-color: #3182ce;
  background-color: #ebf8ff;
}

.memo-btn {
  padding: 8px 16px;
  background-color: #4299e1;
  color: #ffffff;
  border: none;
  border-radius: 4px;
  font-weight: bold;
  cursor: pointer;
}

.memo-detail {
  display: none;
  margin: 12px 0 0;
  color: #4a5568;
}

.memo-detail.is-visible {
  display: block;
}

/* 演習2：FAQアコーディオン */
.faq-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.faq-item {
  border: 1px solid #cbd5e0;
  border-radius: 6px;
  overflow: hidden;
}

.faq-question {
  width: 100%;
  padding: 14px 16px;
  background-color: #edf2f7;
  border: none;
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 1rem;
  font-weight: bold;
  color: #2d3748;
  cursor: pointer;
  text-align: left;
}

.faq-question:hover {
  background-color: #e2e8f0;
}

.faq-answer {
  display: none;
  padding: 14px 16px;
  background-color: #ffffff;
  border-top: 1px solid #e2e8f0;
}

.faq-answer p {
  margin: 0;
  line-height: 1.6;
}

/* 親の .faq-item に .is-open が付いたときだけ中身を表示 */
.faq-item.is-open .faq-answer {
  display: block;
}

.faq-item.is-open .faq-question {
  background-color: #ebf8ff;
  color: #2b6cb0;
}
```

`practice01/js/main.js`

```javascript
// 08_DOMトラバーサルとイベント委譲
console.log('practice01 ready');
```

ブラウザで `practice01/index.html` を開き、デベロッパーツールのコンソールに `practice01 ready` と表示されれば準備完了です。

---

# 2. DOMトラバーサル（相対指定で要素を辿る）

## 2-1. なぜ「ID決め打ち」ではなく「相対指定」が必要なのか？

これまでの単元では、操作したいHTML要素を取得するときに `document.getElementById('answer-1')` のように、1つ1つの要素に固有のIDを付けて取得していました。

しかし、実際のWebサイトにある「よくある質問（FAQ）」や「商品カード一覧」のように、**同じ構造のパーツがページ内に10個も20個も並んでいる場合** を想像してみてください。

- `#question-1` を押したら `#answer-1` を開く
- `#question-2` を押したら `#answer-2` を開く
- `#question-3` を押したら `#answer-3` を開く
- ...（これが20個続く）

このようにIDで決め打ちする書き方をすると、質問が1つ増えるたびにJavaScriptのコードも書き直さなければならず、非常にメンテナンスしにくいプログラムになってしまいます。

そこで使うのが、**「クリックされた要素を基準にして、その親要素や隣の要素を相対的に辿って取得する」** テクニックである **DOMトラバーサル（DOM Traversal）** です。

---

## 2-2. 親・兄弟を辿る3つの基本プロパティ

HTMLは親子・兄弟の木構造（DOMツリー）になっています。ある要素（`element`）を起点にして、以下のプロパティを使うと周囲の要素へ移動できます。

```markup
<div class="card">           <!-- ① 親要素（parentElement） -->
  <h2>見出し</h2>            <!-- ② 前の兄弟要素（previousElementSibling） -->
  <button>ボタン</button>    <!-- ★ 基準の要素（element） -->
  <p>詳細テキスト</p>        <!-- ③ 次の兄弟要素（nextElementSibling） -->
</div>
```

| プロパティ | 取得できる要素 | 特徴・注意点 |
|---|---|---|
| **`element.parentElement`** | **1つ上の親要素** | 自分を直接囲んでいる親タグを取得します。 |
| **`element.nextElementSibling`** | **すぐ次の兄弟要素** | 同じ親の下にある、自分の直後のタグを取得します。 |
| **`element.previousElementSibling`** | **すぐ前の兄弟要素** | 同じ親の下にある、自分の直前のタグを取得します。 |

```javascript
const btn = document.querySelector('button');

// 親の <div class="card"> を取得
const card = btn.parentElement;

// すぐ後ろの <p>詳細テキスト</p> を取得
const detail = btn.nextElementSibling;

// すぐ前の <h2>見出し</h2> を取得
const heading = btn.previousElementSibling;
```

<callout icon="⚠️" color="gray_bg">
	**`nextSibling` ではなく必ず `nextElementSibling` を使う理由**

	名前がよく似た `nextSibling` や `previousSibling` というプロパティもありますが、これらはHTMLタグだけでなく **「改行やインデントの空白文字（テキストノード）」** まで拾ってしまうため、期待したタグが取得できずバグの原因になります。
	実務では必ず `Element` が入った **`nextElementSibling`** と **`previousElementSibling`** を使ってください。
</callout>

---

## 2-3. 目的の祖先を一気に探し出す：`element.closest('セレクタ')`

階層が深くなると、`btn.parentElement.parentElement.parentElement` のように `.parentElement` を何個も繋げて書かなければならなくなる場面があります。これではHTMLの構造が少し変わっただけでコードが壊れてしまいます。

そんなときに大活躍するのが **`element.closest('CSSセレクタ')`** です。

```javascript
// 自分自身または親をずっと上へ辿り、最初に見つかった .faq-item を取得する
const faqItem = element.closest('.faq-item');
```

- 指定したCSSセレクタに一致する要素が見つかるまで、**自分自身 → 親 → 祖父母...** と上方向へ遡って検索し、最初に見つかった1つの要素を返します。
- もし上へ辿っても見つからなかった場合は **`null`**（空）を返します。

---

## ⭐︎ 練習：親カードと隣のテキストを相対指定で切り替えよう

まずは「カード内の要素操作」セクションを使って、`parentElement` と `nextElementSibling` の動きを体験してみましょう。
2つ並んでいるメモカードのボタン（`.memo-btn`）をクリックしたとき、**クリックされたボタンが入っている親のカード（`.memo-card`）** と、**そのボタンのすぐ隣にある詳細テキスト（`.memo-detail`）** だけが反応するように実装します。

### 仕様・要件

1. すべてのメモボタン（`.memo-btn`）を `querySelectorAll` で取得してください。
2. `for` 文を使って、すべての `.memo-btn` にクリックイベントを登録してください。
3. ボタンがクリックされたときに以下の処理を実行してください：
	- クリックされたボタン（`memoBtns[i]`）の **親要素（`.memo-card`）** を取得し、`.is-active` クラスをトグル（`classList.toggle`）する。
	- クリックされたボタンの **次の兄弟要素（`.memo-detail`）** を取得し、`.is-visible` クラスをトグルする。

<callout icon="💡" color="gray_bg">
	**ヒント**
	- イベントリスナーの中で `memoBtns[i].parentElement` と書けば、2つあるカードのうちクリックされたボタンを含む親カードだけを正確に取得できます。
	- 同じように `memoBtns[i].nextElementSibling` と書けば、ボタンの直後にある `<p class="memo-detail">` だけを取得できます。
</callout>

- 正解のソースコード（practice01/js/main.js）

```javascript
const memoBtns = document.querySelectorAll('.memo-btn');

for (let i = 0; i < memoBtns.length; i++) {
  memoBtns[i].addEventListener('click', () => {
    // 1. 親要素（.memo-card）を取得して .is-active をトグル
    const card = memoBtns[i].parentElement;
    card.classList.toggle('is-active');

    // 2. 次の兄弟要素（.memo-detail）を取得して .is-visible をトグル
    const detail = memoBtns[i].nextElementSibling;
    detail.classList.toggle('is-visible');
  });
}
```

ブラウザで「お知らせ 1」「お知らせ 2」のボタンをそれぞれクリックし、押した方のカードだけが青くハイライトされて詳細文が開閉することを確認してください。

---

## ⭐︎ 練習：複数のFAQアコーディオンを実装しよう

Webサイトで必ずと言っていいほど登場する **「よくある質問（FAQ）アコーディオン」** を実装しましょう。
HTML構造を見ると、質問ボタン（`.faq-question`）の親である `.faq-item` に `.is-open` クラスが付くと、CSSの仕組みによって回答パネル（`.faq-answer`）が表示される設計になっています。

### 仕様・要件

1. すべての質問ボタン（`.faq-question`）を `querySelectorAll` で取得してください。
2. `for` 文を使ってすべての質問ボタンにクリックイベントを登録してください。
3. いずれかの質問ボタンがクリックされたときに以下の処理を実行してください：
	- クリックされたボタン（`faqBtns[i]`）の親要素である `.faq-item` を `parentElement`（または `closest('.faq-item')`）で取得する。
	- 取得した `.faq-item` に対して `.is-open` クラスをトグル（`classList.toggle`）する。
	- 発展：ボタン内にあるアイコン要素（`.faq-icon`）の文字も、開いているときは `'−'`、閉じているときは `'＋'` に切り替える（`faqBtns[i].querySelector('.faq-icon')` でボタン内のアイコンを取得できます）。

<callout icon="💡" color="gray_bg">
	**ヒント**
	- 開いているか閉じているかの判定は、`faqItem.classList.contains('is-open')` で調べることができます。
	- 「特定の要素の内部だけから要素を探す」ときは、`document.querySelector` の代わりに `ボタン要素.querySelector('.faq-icon')` と書くことができます。
</callout>

- 正解のソースコード（practice01/js/main.js に追記）

```javascript
const faqBtns = document.querySelectorAll('.faq-question');

for (let i = 0; i < faqBtns.length; i++) {
  faqBtns[i].addEventListener('click', () => {
    // 1. 親要素（.faq-item）を取得して .is-open をトグル
    const faqItem = faqBtns[i].parentElement;
    faqItem.classList.toggle('is-open');

    // 2. ボタン内のアイコン（＋ / −）を開閉状態に合わせて更新
    const icon = faqBtns[i].querySelector('.faq-icon');
    if (faqItem.classList.contains('is-open')) {
      icon.textContent = '−';
    } else {
      icon.textContent = '＋';
    }
  });
}
```

ブラウザで3つのFAQをそれぞれクリックし、クリックした項目だけがスムーズに開閉して「＋」と「−」が切り替わることを確認してください。HTMLに質問を4個目・5個目と増やしても、JavaScriptを1行も書き換えることなくそのまま動作します。

---

## 2-4. その他のよく使われるDOMトラバーサルの命令

これまで学んだ「親・兄弟を辿る命令」以外にも、親から **子・子孫方向へ降りる命令** や **要素の関係性を判定する命令** があります。必要に応じて組み合わせて活用しましょう。

| プロパティ / メソッド | 取得・判定できる内容 | 主な用途・使用例 |
|---|---|---|
| **`element.children`** | 直下の **すべての子要素**（リスト形式） | `list.children.length` で子要素の数を数えたり、`list.children[0]` で指定番目の子を取得する際に使います。 |
| **`element.firstElementChild`** | 直下の **最初の子要素** | リストやコンテナ内の先頭要素だけを取得したいときに使います。 |
| **`element.lastElementChild`** | 直下の **最後の子要素** | リストやコンテナ内の末尾要素だけを取得したいときに使います。 |
| **`element.querySelector('セレクタ')`** | **自分の内側（子孫）** から一致する最初の1つを取得 | 今回の演習2（`faqBtns[i].querySelector('.faq-icon')`）のように、パーツ内部の特定要素を探すときに使います。 |
| **`element.querySelectorAll('セレクタ')`** | **自分の内側（子孫）** から一致する要素をすべて取得 | 特定のセクション内にあるボタンだけをまとめて取得したい場合などに使います。 |
| **`element.matches('セレクタ')`** | 自分自身が指定セレクタに一致するかを真偽値で判定 | `if (btn.matches('.is-active'))` のように条件判定に使います。 |
| **`parent.contains(child)`** | `parent` の内側に `child` が含まれるかを真偽値で判定 | ある要素が特定の親要素の中にあるかどうかを調べる際に使います。 |

<callout icon="💡" color="gray_bg">
	**`childNodes` ではなく `children` / `firstElementChild` を使う**

	兄弟要素のときと同様に、`childNodes` や `firstChild`、`lastChild` は改行や空白（テキストノード）まで取得してしまいます。HTML要素だけを確実に扱いたい場合は、必ず **`children`** や **`firstElementChild`**、**`lastElementChild`** を使用してください。
</callout>

---

# 3. イベントオブジェクトとイベント委譲

ここからは、JavaScriptでイベントを扱う上で最も重要なメカニズムである **「イベントバブリング」** と **「イベント委譲」** を学びます。
前章までのコードを残しておくため、`practice01` フォルダを丸ごと複製して **`practice02`** を作成しましょう。

## 3-1. 演習フォルダの複製と準備

1. VSCodeのエクスプローラー上で、**`practice01`** フォルダをコピーして貼り付けます。
2. 作成されたフォルダの名前を **`practice02`** に変更します。
3. `practice02` フォルダ内の各ファイルを、以下のコードで置き換えてください（`js/main.js` は一旦リセットします）。

【ディレクトリ構成】

```
08_traversal/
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
  <title>08_イベント委譲</title>
  <link rel="stylesheet" href="css/style.css">
  <script defer src="js/main.js"></script>
</head>
<body>
  <div class="container">
    <h1>イベントバブリングとイベント委譲</h1>

    <!-- 演習1：文字サイズ変更（イベント委譲 × closest） -->
    <section class="demo-box">
      <h2>文字サイズ変更（親要素1箇所で一括監視）</h2>
      <div id="font-switcher" class="font-switcher">
        <button type="button" class="font-btn is-active" data-size="size-small"><span>小</span></button>
        <button type="button" class="font-btn" data-size="size-medium"><span>標準</span></button>
        <button type="button" class="font-btn" data-size="size-large"><span>大</span></button>
      </div>
      <p id="preview-text" class="preview-text size-small">
        この文章の文字サイズが、上のボタンに合わせてリアルタイムに切り替わります。
      </p>
    </section>

    <!-- 演習2：動的追加要素にも対応できるタスクリスト（イベント委譲の真価） -->
    <section class="demo-box">
      <h2>タスクリスト（後から追加された要素の操作）</h2>
      <div class="input-row">
        <input type="text" id="task-input" class="text-input" placeholder="新しいタスクを入力">
        <button type="button" id="add-task-btn" class="action-btn">追加</button>
      </div>
      <ul id="task-list" class="task-list">
        <li class="task-item">
          <span class="task-title">HTMLとCSSの復習をする</span>
          <button type="button" class="done-btn">完了</button>
        </li>
        <li class="task-item">
          <span class="task-title">DOMトラバーサルを試す</span>
          <button type="button" class="done-btn">完了</button>
        </li>
      </ul>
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
  max-width: 640px;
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

/* 演習1：文字サイズ変更 */
.font-switcher {
  display: flex;
  gap: 10px;
  margin-bottom: 16px;
  padding: 10px;
  background-color: #edf2f7;
  border-radius: 6px;
}

.font-btn {
  padding: 8px 20px;
  background-color: #ffffff;
  border: 2px solid #cbd5e0;
  border-radius: 4px;
  font-weight: bold;
  cursor: pointer;
}

.font-btn.is-active {
  background-color: #3182ce;
  border-color: #3182ce;
  color: #ffffff;
}

.preview-text {
  padding: 16px;
  background-color: #f7fafc;
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  line-height: 1.7;
  margin: 0;
}

.preview-text.size-small {
  font-size: 0.85rem;
}

.preview-text.size-medium {
  font-size: 1.05rem;
}

.preview-text.size-large {
  font-size: 1.35rem;
}

/* 演習2：タスクリスト */
.input-row {
  display: flex;
  gap: 10px;
  margin-bottom: 16px;
}

.text-input {
  flex: 1;
  padding: 10px 12px;
  border: 1px solid #cbd5e0;
  border-radius: 4px;
  font-size: 0.95rem;
}

.action-btn {
  padding: 10px 20px;
  background-color: #4299e1;
  color: #ffffff;
  border: none;
  border-radius: 4px;
  font-weight: bold;
  cursor: pointer;
}

.task-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.task-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  background-color: #edf2f7;
  border-radius: 6px;
}

.task-item.is-done {
  background-color: #f0fff4;
  opacity: 0.7;
}

.task-item.is-done .task-title {
  text-decoration: line-through;
  color: #718096;
}

.done-btn {
  padding: 6px 14px;
  background-color: #ffffff;
  border: 1px solid #cbd5e0;
  border-radius: 4px;
  cursor: pointer;
  font-weight: bold;
}

.task-item.is-done .done-btn {
  background-color: #38a169;
  border-color: #38a169;
  color: #ffffff;
}
```

`practice02/js/main.js`

```javascript
// practice02
console.log('practice02 ready');
```

---

## 3-2. イベントオブジェクト（`e`）：`e.target` と `e.currentTarget`

`addEventListener` のコールバック関数には、丸カッコの中に **`e`**（または `event`）という引数を書くことができます。
ここには、ブラウザが自動的に作って渡してくれる **「イベントオブジェクト（何が・どこで起きたかの詳細情報）」** が入っています。

```javascript
fontSwitcher.addEventListener('click', (e) => {
  console.log('実際に押された要素:', e.target);
  console.log('イベントを貼った要素:', e.currentTarget);
});
```

### 絶対に混同してはいけない2つのプロパティ

| プロパティ | 取得できる要素 | イメージ |
|---|---|---|
| **`e.target`** | **ユーザーが実際にクリックした一番内側の要素** | ボタンの中の `<span>小</span>` を押したら、`<span>` が返る |
| **`e.currentTarget`** | **`addEventListener` を登録した親要素そのもの** | `#font-switcher` に貼ったなら、どこを押しても `#font-switcher` が返る |

---

## 3-3. イベントバブリング（イベントが親へ伝播する仕組み）

なぜ、親要素（`#font-switcher`）に `addEventListener` を1つ貼っただけで、その中にある子ボタンのクリックまで検知できるのでしょうか。

それは、JavaScriptのイベントには **「イベントバブリング（Event Bubbling）」** という仕組みがあるからです。
水中で泡（バブル）が下から上へ浮かび上がるように、ある要素でクリックが発生すると、その通知は **子要素 → 親要素 → さらにその親要素（`body` や `document`）** へと順番に上へ向かって伝わっていきます。

```
クリック発生：<button class="font-btn"><span>小</span></button>
  1. <span> がクリックされたことを検知
  2. 親の <button class="font-btn"> へ伝播
  3. さらに親の <div id="font-switcher"> へ伝播  ← ★ ここでまとめてキャッチできる
```

---

# 4. イベント委譲（Event Delegation）の実装パターン

## 4-1. なぜ `for` 文で全員に貼るのではなく「イベント委譲」を使うのか？

単元05では `querySelectorAll` でボタンをすべて取得し、`for` 文で1つずつイベントを登録していました。
しかし、実務では親要素1箇所だけにイベントを登録する **「イベント委譲」** がよく使われます。理由は大きく2つあります。

1. **メモリと処理の節約**：リストの項目が100個・1,000個あっても、イベントリスナーは親要素に **1つ登録するだけ** で済みます。
2. **あとから追加された要素にも自動で効く（最重要）**：ページを開いたあとからJavaScriptで新しく追加したボタン（例：タスクリストの追加や「もっと見る」ボタン）には、最初に実行した `for` 文のイベントが登録されていません。しかし、親要素で待ち構えるイベント委譲なら、**あとから増えた子要素のクリックも自動でキャッチできます**。

---

## 4-2. 実務の鉄板パターン：`e.target.closest()` ＋ 早期リターン

親要素にイベントを登録するときは、必ず以下の2つの注意点があります。

1. **ボタン以外の「余白部分」をクリックしたとき** に反応してしまわないようにする。
2. ボタンの中に `<span>` やアイコンが入っているとき、`e.target` が `<span>` になっても **「ボタン自身（`.font-btn`）」** を確実に取得できるようにする。

この2つの問題を同時に解決するのが、**`e.target.closest('セレクタ')`** と **早期リターン（`if (!targetBtn) return;`）** を組み合わせた実務鉄板パターンです。

```javascript
fontSwitcher.addEventListener('click', (e) => {
  // 1. クリックされた要素（またはその祖先）から一番近い .font-btn を探す
  const targetBtn = e.target.closest('.font-btn');

  // 2. ボタン以外の余白が押されたときは null になるので、ここで処理を中断する
  if (!targetBtn) {
    return;
  }

  // 3. ここに到達した時点で、targetBtn は確実にクリックされた .font-btn 要素になる
  console.log('クリックされたボタン:', targetBtn);
});
```

---

## 4-3. 「for文での個別登録」と「イベント委譲」の使い分け基準

ここまでで「`for` 文で1つずつイベントを登録する方法（単元05）」と「親要素1箇所に登録するイベント委譲（単元08）」の2つを学びました。実際の制作現場では、要素の配置や性質に応じて以下のように使い分けます。

| 比較項目 | `for` 文での個別登録 | イベント委譲（親要素1箇所） |
|---|---|---|
| **向いている要素数** | 数個〜十数個程度（固定） | 数十〜数百個、または数が変動する |
| **後から追加される要素** | **効かない**（再登録が必要） | **自動で効く** |
| **共通の親要素** | 離れてバラバラでもOK | **1つの親要素にまとまっている必要がある** |
| **コードの書きやすさ** | 判定処理が不要で直感的 | `e.target.closest()` での判定が必要 |

<callout icon="📌" color="gray_bg">
	**迷ったときの判断基準**

	- **「`for` 文での個別登録」を選ぶ場面：**
	  ボタンがヘッダーとフッターなど離れた場所に散らばっている場合や、固定のFAQ・タブ（3〜5個程度）のように要素数が少なく後から増減しない場合は、`for` 文で個別に登録する方がシンプルで読みやすくなります。
	- **「イベント委譲」を選ぶ場面：**
	  1つの親要素の中にボタンやリスト項目が綺麗にまとまっており、**「後からJSで要素を追加・書き換えする（TODOリストなど）」** 場合や、**「大量の項目（100行の表など）を一括管理したい」** 場合はイベント委譲を選択します。
</callout>

---

## ⭐︎ 練習：イベント委譲で文字サイズ変更UIを作ろう

「文字サイズ変更」セクションでは、親要素（`#font-switcher`）の1箇所だけに `addEventListener` を登録し、`e.target.closest('.font-btn')` を使ってクリックされたボタンを特定します。
各ボタンにはあらかじめ `data-size="size-small"` のようなカスタム属性が設定されているので、それを読み取ってプレビュー文章（`#preview-text`）の文字サイズクラスを切り替えましょう。

### 仕様・要件

1. 親要素（`#font-switcher`）、すべての文字サイズボタン（`.font-btn`）、プレビュー文章（`#preview-text`）を取得してください。
2. `#font-switcher` にクリックイベントを1つだけ登録してください（コールバック関数の引数に `e` を受け取る）。
3. クリックされたときに以下の処理を実行してください：
	- `e.target.closest('.font-btn')` でクリックされたボタン `targetBtn` を特定する。
	- もし `targetBtn` が見つからなければ（余白などがクリックされた場合）、`return` で処理を終了する。
	- `for` 文を使って、すべての `.font-btn` から `.is-active` クラスを削除し、`targetBtn` だけに `.is-active` クラスを追加する。
	- `targetBtn.getAttribute('data-size')` でサイズ用のクラス名（`'size-small'` / `'size-medium'` / `'size-large'`）を取得する。
	- `#preview-text` から既存の3つのサイズクラス（`'size-small'`, `'size-medium'`, `'size-large'`）を削除し、取得したクラス名を追加する。

<callout icon="💡" color="gray_bg">
	**ヒント**
	- HTMLを見ると、ボタンの中身は `<button class="font-btn"><span>小</span></button>` と `<span>` で囲まれています。もし `e.target` をそのまま使ってしまうと `<span>` が取得されてしまい、`getAttribute('data-size')` が失敗します。`e.target.closest('.font-btn')` を使うことで、文字の真ん中を押しても必ず外側の `<button>` を取得できます。
</callout>

- 正解のソースコード（practice02/js/main.js）

```javascript
const fontSwitcher = document.getElementById('font-switcher');
const fontBtns = document.querySelectorAll('.font-btn');
const previewText = document.getElementById('preview-text');

fontSwitcher.addEventListener('click', (e) => {
  // 1. クリックされた要素から最も近い .font-btn を特定
  const targetBtn = e.target.closest('.font-btn');

  // ボタン以外の余白がクリックされた場合は何もしない
  if (!targetBtn) {
    return;
  }

  // 2. ボタンの排他制御
  for (let i = 0; i < fontBtns.length; i++) {
    fontBtns[i].classList.remove('is-active');
  }
  targetBtn.classList.add('is-active');

  // 3. data-size 属性の値を取得してプレビュー文章に反映
  const newSize = targetBtn.getAttribute('data-size');
  previewText.classList.remove('size-small', 'size-medium', 'size-large');
  previewText.classList.add(newSize);
});
```

ブラウザで「小」「標準」「大」の各ボタンや、ボタン同士の隙間（余白）をクリックしてみてください。余白を押してもエラーが出ず、文字の上を押しても正確にサイズが切り替わることを確認してください。

---

## ⭐︎ 練習：イベント委譲で後から追加されるタスクも操作しよう

「タスクリスト」セクションを使って、**イベント委譲最大のメリットである「後からJavaScriptで追加した要素にもイベントが自動で効く」** 体験をしてみましょう。

最初からHTMLにある2つのタスクの「完了」ボタンだけでなく、入力欄から新しく追加したタスクの「完了」ボタンも、親要素（`#task-list`）1箇所のイベント委譲だけで操作できるように実装します。

### 仕様・要件

1. 入力欄（`#task-input`）、追加ボタン（`#add-task-btn`）、タスク一覧の親要素（`#task-list`）を取得してください。
2. 追加ボタンがクリックされたときに、以下の処理を実行してください：
	- 入力欄の値が空（`''`）でなければ、新しい `<li class="task-item">` のHTML文字列をテンプレートリテラルで組み立て、`taskList.innerHTML += ...` でリストの末尾に追加する。
	- 入力欄を空（`''`）にリセットする。
3. 親要素 `#task-list` に対してクリックイベントを1つだけ登録してください：
	- `e.target.closest('.done-btn')` を使って、クリックされたのが「完了」ボタン（`doneBtn`）かどうかを判定し、ボタン以外なら `return` で中断する。
	- クリックされた `doneBtn` の親要素である `<li class="task-item">` を **`doneBtn.closest('.task-item')`**（または `parentElement`）で取得する。
	- 取得した `.task-item` に対して `.is-done` クラスをトグル（`classList.toggle`）し、ボタンのテキストを完了状態なら `'戻す'`、未完了なら `'完了'` に切り替える。

<callout icon="💡" color="gray_bg">
	**ヒント**
	- `taskList.innerHTML += \`<li class="task-item"><span class="task-title">${taskText}</span><button type="button" class="done-btn">完了</button></li>\`;` のように `innerHTML` を書き換えると、実は既存の要素もすべて作り直されます。そのため、もし最初の `for` 文で個別にイベントを貼っていた場合、タスクを1つ追加した瞬間にすべてのボタンが動かなくなってしまいます。
	- 親要素の `#task-list` は書き換わらずにずっと残っているため、イベント委譲を使えば既存タスクも新規追加タスクもすべて正常に動作します。
</callout>

- 正解のソースコード（practice02/js/main.js に追記）

```javascript
const taskInput = document.getElementById('task-input');
const addTaskBtn = document.getElementById('add-task-btn');
const taskList = document.getElementById('task-list');

// 1. 新しいタスクを追加する処理
addTaskBtn.addEventListener('click', () => {
  const taskText = taskInput.value;
  if (taskText === '') {
    return;
  }

  taskList.innerHTML += `
    <li class="task-item">
      <span class="task-title">${taskText}</span>
      <button type="button" class="done-btn">完了</button>
    </li>
  `;

  taskInput.value = '';
});

// 2. 親要素（#task-list）1箇所で「完了」ボタンのクリックを一括監視（イベント委譲）
taskList.addEventListener('click', (e) => {
  const doneBtn = e.target.closest('.done-btn');
  if (!doneBtn) {
    return;
  }

  // DOMトラバーサルで、押されたボタンを包んでいる .task-item を取得
  const taskItem = doneBtn.closest('.task-item');
  taskItem.classList.toggle('is-done');

  if (taskItem.classList.contains('is-done')) {
    doneBtn.textContent = '戻す';
  } else {
    doneBtn.textContent = '完了';
  }
});
```

ブラウザで新しいタスクを2〜3個追加したあと、最初からあったタスクと後から追加したタスクの両方で「完了」ボタンを押してみてください。どちらのボタンも問題なく取り消し線と「戻す」状態に切り替わることを確認してください。

---

# 5. 本日の総合課題

## 5-1. 課題概要：サポートセンター（FAQ・ニュース絞り込み・モーダル）の実装

本日の総仕上げとして、企業のWebサイトでそのまま使われる **「サポートセンターページ（FAQアコーディオン＋ニュースカテゴリー絞り込み＋詳細モーダル）」** を実装します。

これまで学んだ **DOMトラバーサル** と **イベント委譲** をすべて活用して完成させましょう。

1. **カテゴリー絞り込み（イベント委譲 × `getAttribute`）：** フィルターボタンの親要素1箇所でクリックを監視し、選ばれたカテゴリーに一致するニュース記事だけを表示する。
2. **FAQアコーディオン（DOMトラバーサル）：** クリックされた質問ボタンの親（`.faq-item`）に `.is-open` をトグルし、同時にアクセシビリティ属性（`aria-expanded`）も切り替える。
3. **お問い合わせ案内モーダル（イベント委譲による閉じる統合）：** モーダル全体（`#contact-modal`）1箇所にイベントを登録し、「背景オーバーレイ」または「閉じるボタン類」がクリックされたときにモーダルを閉じる。

---

## 5-2. 演習ファイルの準備

直前の練習フォルダ（`practice02`）を丸ごと複製し、フォルダ名を **`supportPortal`** に変更してください。

【ディレクトリ構成】

```
08_traversal/
├── practice01/     ← 前半の成果物
├── practice02/     ← 後半の成果物
└── supportPortal/  ← ★本日の総合課題用フォルダ
    ├── index.html
    ├── css/
    │   └── style.css
    └── js/
        └── main.js
```

`supportPortal` フォルダ内の各ファイルを、以下のコードで上書きしてください（`js/main.js` は中身をリセットして、自力でJavaScriptを記述していきます）。

`supportPortal/index.html`

```markup
<!DOCTYPE html>
<html lang="ja">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>08_課題：サポートセンター</title>
  <link rel="stylesheet" href="css/style.css">
  <script defer src="js/main.js"></script>
</head>
<body>
  <div class="portal-wrapper">
    <header class="portal-header">
      <h1>カスタマーサポートセンター</h1>
      <p>最新のお知らせとよくある質問をご確認いただけます。</p>
      <button type="button" id="open-contact-btn" class="primary-btn">お問い合わせ窓口を見る</button>
    </header>

    <!-- セクション1：ニュースカテゴリー絞り込み -->
    <section class="portal-section">
      <h2>お知らせ一覧（カテゴリー絞り込み）</h2>
      <div id="filter-group" class="filter-group">
        <button type="button" class="filter-btn is-active" data-filter="all">すべて</button>
        <button type="button" class="filter-btn" data-filter="info">お知らせ</button>
        <button type="button" class="filter-btn" data-filter="maintenance">メンテナンス</button>
        <button type="button" class="filter-btn" data-filter="event">イベント</button>
      </div>

      <ul class="news-list">
        <li class="news-item" data-category="info">
          <span class="badge badge-info">お知らせ</span>
          <span class="news-title">年末年始のカスタマーサポート営業日程について</span>
        </li>
        <li class="news-item" data-category="maintenance">
          <span class="badge badge-maint">メンテナンス</span>
          <span class="news-title">【重要】12月15日 深夜サーバーメンテナンスのご案内</span>
        </li>
        <li class="news-item" data-category="event">
          <span class="badge badge-event">イベント</span>
          <span class="news-title">Web制作者向けオンラインセミナー開催のお知らせ</span>
        </li>
        <li class="news-item" data-category="info">
          <span class="badge badge-info">お知らせ</span>
          <span class="news-title">新機能「ダークモード設定」をリリースしました</span>
        </li>
      </ul>
    </section>

    <!-- セクション2：FAQアコーディオン -->
    <section class="portal-section">
      <h2>よくある質問（FAQ）</h2>
      <div class="faq-list">
        <div class="faq-item">
          <button type="button" class="faq-trigger" aria-expanded="false">
            <span>Q. アカウントのパスワードを忘れてしまいました。</span>
            <span class="faq-icon">＋</span>
          </button>
          <div class="faq-panel">
            <p>A. ログイン画面の「パスワードをお忘れの方」リンクから再設定メールを送信できます。</p>
          </div>
        </div>

        <div class="faq-item">
          <button type="button" class="faq-trigger" aria-expanded="false">
            <span>Q. 契約プランを途中で変更することはできますか？</span>
            <span class="faq-icon">＋</span>
          </button>
          <div class="faq-panel">
            <p>A. はい、マイページの「プラン管理」画面からいつでも即時変更が可能です。</p>
          </div>
        </div>

        <div class="faq-item">
          <button type="button" class="faq-trigger" aria-expanded="false">
            <span>Q. 領収書を発行してもらうことは可能ですか？</span>
            <span class="faq-icon">＋</span>
          </button>
          <div class="faq-panel">
            <p>A. お支払い完了後、管理画面の購入履歴一覧からPDF形式でダウンロードいただけます。</p>
          </div>
        </div>
      </div>
    </section>
  </div>

  <!-- お問い合わせ案内モーダル -->
  <div id="contact-modal" class="modal-container">
    <div class="modal-overlay js-close-modal"></div>
    <div class="modal-window">
      <div class="modal-header">
        <h3>お問い合わせ窓口</h3>
        <button type="button" class="close-icon-btn js-close-modal">×</button>
      </div>
      <div class="modal-body">
        <p>FAQで解決しない場合は、以下の専用窓口までご連絡ください。</p>
        <p class="contact-box">サポートメール：support@example.com<br>受付時間：平日 10:00〜18:00</p>
      </div>
      <div class="modal-footer">
        <button type="button" class="sub-btn js-close-modal">閉じる</button>
      </div>
    </div>
  </div>
</body>
</html>
```

`supportPortal/css/style.css`

```css
@charset "UTF-8";

* {
  box-sizing: border-box;
}

body {
  margin: 0;
  font-family: sans-serif;
  background-color: #edf2f7;
  color: #2d3748;
  padding: 40px 20px;
}

.portal-wrapper {
  max-width: 720px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.portal-header {
  background-color: #2b6cb0;
  color: #ffffff;
  padding: 32px 24px;
  border-radius: 10px;
  text-align: center;
}

.portal-header h1 {
  margin: 0 0 8px;
  font-size: 1.6rem;
}

.portal-header p {
  margin: 0 0 16px;
  opacity: 0.9;
}

.primary-btn {
  padding: 10px 24px;
  background-color: #ffffff;
  color: #2b6cb0;
  border: none;
  border-radius: 24px;
  font-weight: bold;
  cursor: pointer;
}

.portal-section {
  background: #ffffff;
  padding: 24px;
  border-radius: 10px;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.05);
}

.portal-section h2 {
  margin-top: 0;
  margin-bottom: 16px;
  font-size: 1.25rem;
}

/* ニュース絞り込み */
.filter-group {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  margin-bottom: 16px;
}

.filter-btn {
  padding: 8px 16px;
  background-color: #edf2f7;
  border: none;
  border-radius: 20px;
  font-weight: bold;
  cursor: pointer;
}

.filter-btn.is-active {
  background-color: #3182ce;
  color: #ffffff;
}

.news-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.news-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 14px;
  border: 1px solid #e2e8f0;
  border-radius: 6px;
}

/* 非表示クラス */
.news-item.is-hidden {
  display: none;
}

.badge {
  font-size: 0.75rem;
  font-weight: bold;
  padding: 4px 10px;
  border-radius: 4px;
  white-space: nowrap;
}

.badge-info {
  background-color: #ebf8ff;
  color: #2b6cb0;
}

.badge-maint {
  background-color: #fff5f5;
  color: #c53030;
}

.badge-event {
  background-color: #f0fff4;
  color: #276749;
}

/* FAQアコーディオン */
.faq-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.faq-item {
  border: 1px solid #cbd5e0;
  border-radius: 6px;
  overflow: hidden;
}

.faq-trigger {
  width: 100%;
  padding: 14px 16px;
  background-color: #f7fafc;
  border: none;
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.98rem;
  font-weight: bold;
  cursor: pointer;
  text-align: left;
}

.faq-panel {
  display: none;
  padding: 14px 16px;
  border-top: 1px solid #e2e8f0;
  line-height: 1.6;
}

.faq-panel p {
  margin: 0;
}

.faq-item.is-open .faq-panel {
  display: block;
}

.faq-item.is-open .faq-trigger {
  background-color: #ebf8ff;
  color: #2b6cb0;
}

/* モーダル */
.modal-container {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  visibility: hidden;
  transition: opacity 0.2s, visibility 0.2s;
  z-index: 100;
}

.modal-container.is-open {
  opacity: 1;
  visibility: visible;
}

.modal-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5);
}

.modal-window {
  position: relative;
  z-index: 1;
  background: #ffffff;
  width: 90%;
  max-width: 440px;
  border-radius: 8px;
  padding: 24px;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid #e2e8f0;
  padding-bottom: 12px;
  margin-bottom: 16px;
}

.modal-header h3 {
  margin: 0;
}

.close-icon-btn {
  background: none;
  border: none;
  font-size: 1.4rem;
  cursor: pointer;
}

.contact-box {
  background-color: #f7fafc;
  padding: 12px;
  border-radius: 6px;
  line-height: 1.7;
  font-weight: bold;
}

.modal-footer {
  text-align: right;
  margin-top: 16px;
}

.sub-btn {
  padding: 8px 18px;
  background-color: #e2e8f0;
  border: none;
  border-radius: 4px;
  font-weight: bold;
  cursor: pointer;
}
```

`supportPortal/js/main.js`

```javascript
// supportPortal
console.log('supportPortal ready');
```

---

## 5-3. 仕様・要件

### 必須要件（基本機能）

1. **ニュースカテゴリー絞り込み（イベント委譲）**：
	- ボタンの親要素 `#filter-group` 1箇所にクリックイベントを登録し、`e.target.closest('.filter-btn')` でクリックされたボタンを特定すること（ボタン以外なら `return`）。
	- すべての `.filter-btn` に対して排他制御を行い、クリックされたボタンだけに `.is-active` クラスを付与すること。
	- クリックされたボタンの `data-filter` 属性（`'all'`, `'info'`, `'maintenance'`, `'event'`）を取得すること。
	- `for` 文ですべてのニュース項目（`.news-item`）を調べ、選択された値が `'all'` または記事自身の `data-category` 属性と一致する場合は `.is-hidden` クラスを削除（表示）し、一致しない場合は `.is-hidden` クラスを追加（非表示）すること。
2. **FAQアコーディオン（DOMトラバーサル）**：
	- すべての `.faq-trigger` ボタンにクリックイベントを登録すること（または親 `.faq-list` へのイベント委譲で実装しても構いません）。
	- クリックされたボタンの親要素（`.faq-item`）を取得して `.is-open` クラスをトグルすること。
	- `.faq-item` が開いているかどうかに応じて、ボタン内の `.faq-icon` を `'−'` / `'＋'` に切り替え、さらにボタン自身の `aria-expanded` 属性を `'true'` / `'false'` に更新すること。
3. **お問い合わせモーダル（イベント委譲による閉じる統合）**：
	- `#open-contact-btn` がクリックされたら、`#contact-modal` に `.is-open` クラスを追加してモーダルを開くこと。
	- モーダル全体（`#contact-modal`）1箇所にクリックイベントを登録し、クリックされた要素（`e.target`）から **`e.target.closest('.js-close-modal')`** が見つかった場合（背景オーバーレイ、×ボタン、閉じるボタンのいずれか）のみ、`#contact-modal` から `.is-open` クラスを削除して閉じること（白いモーダル本体の中身をクリックしたときは閉じないこと）。

<callout icon="💡" color="gray_bg">
	**ヒント**
	- ニュース絞り込みの条件式は、`if (selectedFilter === 'all' || itemCategory === selectedFilter)` と書くと、1つの `if` 文で「すべて」と「各カテゴリー一致」の両方を綺麗に判定できます。
	- モーダルの閉じる要素（オーバーレイ、`×` ボタン、「閉じる」ボタン）にはすべて共通で `.js-close-modal` クラスが付いているため、`#contact-modal` 1箇所で `e.target.closest('.js-close-modal')` をチェックするだけで3箇所すべての閉じる操作をまとめて処理できます。
</callout>

---

## 5-4. 解答例と解説

自力で実装に挑戦したあと、以下の解答例を開いてコードを確認してみましょう。

- 正解のソースコード（supportPortal/js/main.js）

```javascript
// ====================================================
// 1. ニュースカテゴリー絞り込み（イベント委譲）
// ====================================================
const filterGroup = document.getElementById('filter-group');
const filterBtns = document.querySelectorAll('.filter-btn');
const newsItems = document.querySelectorAll('.news-item');

filterGroup.addEventListener('click', (e) => {
  const targetBtn = e.target.closest('.filter-btn');
  if (!targetBtn) {
    return;
  }

  // ボタンの排他制御
  for (let i = 0; i < filterBtns.length; i++) {
    filterBtns[i].classList.remove('is-active');
  }
  targetBtn.classList.add('is-active');

  // 絞り込み処理
  const selectedFilter = targetBtn.getAttribute('data-filter');

  for (let i = 0; i < newsItems.length; i++) {
    const itemCategory = newsItems[i].getAttribute('data-category');

    if (selectedFilter === 'all' || itemCategory === selectedFilter) {
      newsItems[i].classList.remove('is-hidden');
    } else {
      newsItems[i].classList.add('is-hidden');
    }
  }
});

// ====================================================
// 2. FAQアコーディオン（DOMトラバーサル）
// ====================================================
const faqTriggers = document.querySelectorAll('.faq-trigger');

for (let i = 0; i < faqTriggers.length; i++) {
  faqTriggers[i].addEventListener('click', (e) => {
    // e.currentTarget はイベントを登録した .faq-trigger ボタン自身
    const triggerBtn = e.currentTarget;
    const faqItem = triggerBtn.parentElement;

    faqItem.classList.toggle('is-open');

    const isOpen = faqItem.classList.contains('is-open');
    const icon = triggerBtn.querySelector('.faq-icon');

    if (isOpen) {
      icon.textContent = '−';
      triggerBtn.setAttribute('aria-expanded', 'true');
    } else {
      icon.textContent = '＋';
      triggerBtn.setAttribute('aria-expanded', 'false');
    }
  });
}

// ====================================================
// 3. お問い合わせモーダル（イベント委譲で閉じる統合）
// ====================================================
const openContactBtn = document.getElementById('open-contact-btn');
const contactModal = document.getElementById('contact-modal');

const openModal = () => {
  contactModal.classList.add('is-open');
};

const closeModal = () => {
  contactModal.classList.remove('is-open');
};

openContactBtn.addEventListener('click', () => {
  openModal();
});

// モーダル全体の1箇所でクリックを監視し、.js-close-modal 要素なら閉じる
contactModal.addEventListener('click', (e) => {
  const closeTarget = e.target.closest('.js-close-modal');
  if (closeTarget) {
    closeModal();
  }
});
```

---

## 5-5. 提出方法・期限

`08_traversal` フォルダ内に **`practice01`**、**`practice02`**、**`supportPortal`** の3つのフォルダが揃っていることを確認し、来週の授業開始までにGitHubへ同期（commit & push）してください。
