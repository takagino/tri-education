# 09_モダンCSSテクニック

### HTML+CSS（火1-2 / 水1）

[00_導入](https://app.notion.com/p/00_-3c8bdf471aca80e3a92afe2bc6031e14?pvs=21)

[01_**環境設定と確認課題**](https://app.notion.com/p/01_-3f0bdf471aca80d0b9acf946b73cceaf?pvs=21)

[**02_CSS設計とBEM**](https://app.notion.com/p/02_CSS-BEM-3f1bdf471aca80f7b23cc380f650eb0f?pvs=21)

[03_CSSプリプロセッサ](https://app.notion.com/p/03_CSS-3f1bdf471aca801aaefedf63d430a800?pvs=21)

[04_相対単位の使い分け](https://app.notion.com/p/04_-405bdf471aca801e8053c3b9af7384d2?pvs=21)

[**05_モダン・レスポンシブWebデザイン**](https://app.notion.com/p/05_Responsive-41abdf471aca8033990ec380f650eb0f?pvs=21)

[**06_Webサイトパフォーマンス**](https://app.notion.com/p/06_Performance)

[**07_Webアクセシビリティ**](https://app.notion.com/p/07_Accessibility)

[**08_複雑なレイアウト**](https://app.notion.com/p/08_Layout)

**09_モダンCSSテクニック**

---

# 1. はじめに

これまでの授業では、BEMによるCSS設計、Sass、レスポンシブ対応、パフォーマンス、アクセシビリティ、そして複雑なレイアウトパターンを学んできました。

かつてのWeb制作では、「親要素の見た目を変える」「パーツの幅に合わせてデザインを切り替える」「入力中やチェック状態で親カードを装飾する」といった処理の多くに、**JavaScriptや大量の補助クラス** が必要でした。

しかし現在のCSSは大きく進化し、**CSSだけで賢く条件分岐・状態制御・詳細度管理ができる** ようになっています。
本単元では、JavaScriptに頼らずCSSの力で設計をシンプルにし、次の **単元10（GSAP等のアニメーション）** や **最終課題** でそのまま即戦力になるモダンCSSテクニックを習得します。

---

# 2. 今回学ぶこと

| 章 | テーマ | 主なテクニック |
| --- | --- | --- |
| **3章** | **条件分岐するセレクタ** | **`:has()`**（親・兄弟での条件分岐）、**`:not()`**（除外指定） |
| **4章** | **セレクタ整理と詳細度制御** | **`:is()`**（セレクタの短縮）、**`:where()`**（詳細度ゼロの活用） |
| **5章** | **動的に使えるCSS変数** | CSSカスタムプロパティ（**`--var`**）とSass変数（**`$var`**）の違い・活用 |
| **6章** | **最終課題で差がつくフォームUI** | **`:focus-within`** / **`accent-color`** / **`:user-invalid`** / 自作ラジオ・チェックボックス |

---

## 2-1. サンプルデータの準備

本資料の各テクニックは、サンプルサイト **`12-modern-css`** で実際にコードを追加・編集しながら動作確認できます。

- **作業用フォルダ**：**`12-modern-css/starter/`**（実装箇所に **`TODO`** コメント付き）
- **完成見本フォルダ**：**`12-modern-css/completed/`**

1. **`12-modern-css/starter/sass/style.scss`** を開き、**Watch Sass** を起動する。
2. **`12-modern-css/starter/index.html`** を **Live Server** で開き、**`completed/`** と見比べながら進める準備をしよう。

---

# 3. 条件分岐する最強セレクタ：**`:has()`** と **`:not()`**

## 3-1. 親や兄弟の状態でスタイルを変える「親セレクタ」：**`:has()`**

従来のCSSは「親から子（**`.card .card__title`**）」しか指定できず、**「子要素の状態を見て親のスタイルを変える」** ことはできませんでした。
**`:has()`** を使うと、**「特定の要素や状態を持っている親（または兄要素）」** をCSSだけで選択できます。

```css
/* 従来のCSS（親から子）：.parent の中にある .child を装飾する */
.parent .child { ... }

/* :has() を使ったCSS（子から親）：.child を持っている .parent 自体を装飾する */
.parent:has(.child) { ... }
```

### ① 画像の有無でカードのレイアウトを切り替える

同じ **`.card`** コンポーネントでも、「サムネイル画像があるカード」だけ横並び2カラムにしたい場面で威力を発揮します。

```scss
.card {
  display: grid;
  gap: rem(16);
  padding: rem(24);
  background-color: #fff;

  // 画像（.card__thumb）を持っているカードだけ、横並び2カラムにする！
  &:has(.card__thumb) {
    grid-template-columns: 160px 1fr;
  }
}
```

### ② チェックボックスやラジオボタンで「親カード全体」をハイライトする

アンケートや料金プラン選択で、中の **`<input type="radio">`** や **`<input type="checkbox">`** がチェックされたとき、JavaScriptなしでカード全体の枠線や背景色を変えられます。

```html
<label class="plan-card">
  <input type="radio" name="plan" value="standard">
  <span class="plan-card__title">スタンダードプラン</span>
</label>
```

```scss
.plan-card {
  display: block;
  padding: rem(20);
  border: 2px solid #cbd5e1;
  border-radius: rem(12);
  cursor: pointer;
  transition: border-color 0.2s, background-color 0.2s;

  // 中の input が :checked になったとき、親の .plan-card を装飾！
  &:has(input:checked) {
    border-color: #256be6;
    background-color: #eff6ff;
  }
}
```

### ③ ドロワーメニューやモーダルが開いたら「背面のスクロール」を止める

以前は JS で **`document.body.classList.add('is-fixed')`** のように制御していた背面スクロール禁止も、**`body:has(...)`** で1行で書けます。

```css
/* .gnav に .is-open が付いたとき（または <dialog open> が開いているとき）背面スクロールを停止 */
body:has(.gnav.is-open),
body:has(dialog[open]) {
  overflow: hidden;
}
```

### ④ サブメニューを持つナビ項目にだけ矢印を付ける

```scss
// 子要素に .gnav__sub を持つメニュー項目にだけ下向きアイコンを表示
.gnav__item:has(> .gnav__sub) > .gnav__link::after {
  content: "▼";
  margin-left: rem(6);
  font-size: 0.75em;
}
```

### 📝 練習問題 1（**`:has()`**）
**`12-modern-css/starter/sass/style.scss`** の **`TODO [練習1]`** を実装しよう。
- **お題**：入力グループ **`.ex-has-group`** の中に必須の入力欄（**`[required]`**）があるときだけ、その中にあるラベル（**`.ex-has-group__label`**）の後ろ（**`::after`**）に **`" ※必須"**`** を赤文字（`**#dc2626`）で自動表示してみよう。

<details>
<summary>解答例を見る</summary>

```scss
.ex-has-group:has([required]) .ex-has-group__label::after {
  content: " ※必須";
  color: #dc2626;
  font-size: 0.85em;
}
```

</details>

---

## 3-2. 特定の要素・状態を除外する：**`:not()`**

**`:not()`** は、**「指定した条件に当てはまらない要素だけ」** を選択する疑似クラスです。

### ① 最後の要素以外にだけ境界線や余白を入れる

```scss
// 最後の <li> 以外にだけ下線を引く
.news__item:not(:last-child) {
  border-bottom: 1px solid #e2e8f0;
  padding-bottom: rem(16);
  margin-bottom: rem(16);
}
```

※ 単純な「要素間の余白」だけであれば、今は親に **`display: flex; flex-direction: column; gap: rem(16);`** や **`display: grid; gap: rem(16);`** を書く方がよりシンプルです。**`border-bottom`** のように「余白以外のスタイルを最後だけ消したい」場合に **`:not(:last-child)`** が活躍します。

### ② 無効状態のボタンをホバー対象から外す

現在の **`:not()`** は **カンマ区切りで複数の条件** をまとめて書けます。

```scss
// disabled 属性も .is-disabled クラスも付いていないボタンだけホバーで浮かせる
.btn:not(:disabled, .is-disabled):hover {
  transform: translateY(-2px);
  opacity: 0.9;
}
```

### ③ 見出しやアイコン以外のテキストだけを狙う

```scss
// 先頭の要素（:first-child）以外の段落に上余白をつける
.article__body > p:not(:first-child) {
  margin-top: 1.5em;
}
```

> 💡 **注意：**`:not()`** の詳細度**
> **`:not()`** 自体は詳細度を持ちませんが、**カッコの中に書いたセレクタの詳細度はそのまま加算** されます。たとえば **`.btn:not(.is-disabled)`** はクラス2個分の詳細度（**`0, 2, 0`**）になります。

### 📝 練習問題 2（**`:not()`**）
**`12-modern-css/starter/sass/style.scss`** の **`TODO [練習2]`** を実装しよう。
- **お題**：パンくずリスト **`.ex-breadcrumb`** の各 **`<li>`** の後ろ（**`::after`**）に区切り文字 **`" > "`** を表示したいが、**最後の項目（**`:last-child`**）の後ろには付けない** ように **`:not()`** を使って書いてみよう。

<details>
<summary>解答例を見る</summary>

```scss
.ex-breadcrumb li:not(:last-child)::after {
  content: " > ";
  color: #94a3b8;
  margin-inline: 6px;
}
```

</details>

---

## 3-3. 【応用】**`:has()`** ＋ **`:not()`** で「ホバーしたカード以外」を薄くする

**`:has()`** と **`:not()`** の両方を組み合わせると、ギャラリーやメニュー一覧で **「マウスを乗せた項目を引き立たせるために、それ以外の項目を少し薄くする」** 演出が JavaScript なしで書けます。

```scss
// 親（.gallery）の中に :hover されたカードがあるとき、「:hover されていないカード」だけ薄くする
.gallery:has(.gallery__item:hover) .gallery__item:not(:hover) {
  opacity: 0.45;
  transition: opacity 0.25s;
}
```

---

# 4. セレクタを整理し、詳細度を操る：**`:is()`** と **`:where()`**

## 4-1. 長いセレクタをスッキリまとめる：**`:is()`**

### ① 複数の見出しをスッキリ1行にまとめる

同じスタイルを複数の見出しや子要素に当てたいとき、何度も親セレクタを書き直す手間を省けます。

```css
/* ❌ 旧来：親の .article を何度も書く必要がある */
.article h2,
.article h3,
.article h4 {
  margin-top: 2em;
  line-height: 1.4;
}

/* ⭕️ モダン：:is() でスッキリ1行にまとめる */
.article :is(h2, h3, h4) {
  margin-top: 2em;
  line-height: 1.4;
}
```

### ② グローバルメニューの **`:hover`** と **`.is-active`** に同じスタイルをまとめる（**`&:is(:hover, .is-active)`**）

現在開いているページ（**`.is-active`**）とマウスを乗せたとき（**`:hover`**）を同じ見た目にしたい場合、セレクタを2回書かずに **`:is()`** で1つにまとめられます（**`:focus-visible`** も同様に追加できます）。

```scss
.gnav__link {
  color: #475569;

  // ホバー時と現在ページ（.is-active）の両方に同じスタイルを適用
  &:is(:hover, .is-active) {
    color: #256be6;
    border-bottom: 2px solid #256be6;
  }
}
```

### ③ 同じ要素の複数 Modifier に共通スタイルをまとめる（**`&:is(&--a, &--b)`**）

```scss
.services__item {
  // --large と --wide の両方で共通のスタイルを1回だけ書く
  &:is(&--large, &--wide) {
    color: #fff;
  }
}
```

---

## 4-2. 詳細度「0」で上書きしやすい設計を作る：**`:where()`**

**`:where()`** は、書き方も見た目も **`:is()`** とまったく同じですが、**「カッコ内に何を入れても、全体の詳細度が必ず **`0`** になる」** という強力な特徴があります。

```css
/* :is() の場合 → IDセレクタ(#header)に引きずられて詳細度が「1, 0, 1」と非常に強くなる */
:is(#header, .footer) a {
  color: #334155;
}

/* :where() の場合 → 何を書いても詳細度が「0, 0, 0」！ */
:where(#header, .footer) a {
  color: #334155;
}
```

### なぜ詳細度 **`0`** がうれしいのか？（BEM設計との相性）

第2回「CSS設計とBEM」で学んだとおり、CSSは詳細度が高くなりすぎると **「後からModifierクラスで上書きしたいのに負けて効かない！」** という事故が起きます。

共通のベーススタイルや簡易リセットを **`:where()`** で囲っておくと、**あとから単体クラス（**`.btn--primary`** など）を書くだけで必ず上書きできる** ようになります。

### 具体例：ブログ・お知らせ・WordPress の「本文エリア」のデザイン

記事詳細ページでは、クラス名の付いていない素の **`<h2>`**・**`<h3>`**・**`<p>`** が並びます。
基本は **`:where(.article) :where(h2, h3)`** で本文全体の見出しデザインを一括で当てておき、途中に「注意ボックス」や「キャンペーン枠（**`.box__title`**）」のような別デザインを入れたいときに、単体クラス1個で確実に上書きできます。

```scss
// 1. 記事本文のベース見出しを :where() で書いておく（詳細度 0）
:where(.article) :where(h2, h3) {
  margin-top: rem(32);
  color: #1e293b;
}

// 2. 記事途中の「注意ボックス」などの見出しだけ単体クラスで簡単に上書き！
.box__title {
  margin-top: 0;
  color: #b45309;
}
```

---

## 4-3. **`:is()`** と **`:where()`** の違いまとめ

| 擬似クラス | 働き | 詳細度（Specificity） | 主な使いどころ |
| --- | --- | --- | --- |
| **`:is(...)`** | 複数のセレクタをまとめる | **カッコ内で最も強いセレクタ** に合わせる | セレクタの短縮、**`:is(:hover, :focus-visible)`** |
| **`:where(...)`** | 複数のセレクタをまとめる | **常に `0`（最弱）** | リセットCSS、ベーススタイル、上書きを前提とした共通パーツ |

---

# 5. ブラウザ上で動的に変わる変数：CSSカスタムプロパティ（**`--var`**）

第3回「CSSプリプロセッサ（Sass）」で **`$color-main: #256be6;`** のような **Sass変数** を学びました。
一方で、ブラウザ標準の機能として **`--main-color: #256be6;`** のように書く **CSSカスタムプロパティ（CSS変数）** があります。

## 5-1. Sass変数（**`$var`**）と CSS変数（**`--var`**）の決定的な違い

| 比較項目 | Sass変数（**`$color-main`**） | CSS変数（**`--color-main`**） |
| --- | --- | --- |
| **変換のタイミング** | コンパイル時（CSS書き出し時に固定値になる） | **ブラウザの実行時（動的に書き換え可能）** |
| **メディアクエリでの変更** | 同じ変数の中身を **`@media`** 内で差し替えられない | **`@media` 内で値を1回書き換えるだけで全箇所に反映** |
| **ホバー・JSからの変更** | 不可（すでに数値に展開されているため） | **`:hover` や JavaScript（GSAP等）から動的に変更できる** |

---

## 5-2. 実務で超便利な3つの使い方（Sassのみ vs CSS変数）

### ① ライトモードとダークモードを切り替える

すべてのセレクタに毎回ダークモード用のスタイルを書くのではなく、**`:root`** の変数を1回差し替えるだけで、ページ全体の背景色・文字色・枠線色を一斉に切り替えられます。

```scss
// ❌ Sassだけで書いた場合：ライト用とダーク用の変数を分け、すべてのパーツに毎回 @media を書く必要がある
$color-bg: #ffffff;
$color-bg-dark: #0f172a;
$color-text: #334155;
$color-text-dark: #e2e8f0;

body {
  background-color: $color-bg;
  color: $color-text;

  @media (prefers-color-scheme: dark) {
    background-color: $color-bg-dark;
    color: $color-text-dark;
  }
}

.card {
  color: $color-text;

  @media (prefers-color-scheme: dark) {
    color: $color-text-dark;
  }
}
```

```scss
// ⭕️ CSS変数を使った場合：:root に1回だけ @media を書けば全パーツが自動で切り替わる！
:root {
  --color-bg: #ffffff;
  --color-text: #334155;

  @media (prefers-color-scheme: dark) {
    --color-bg: #0f172a;
    --color-text: #e2e8f0;
  }
}

body {
  background-color: var(--color-bg);
  color: var(--color-text);
}

.card {
  color: var(--color-text);
}
```

---

### ② ブレイクポイントごとに余白やサイズを自動切り替え

```scss
// ❌ Sassだけで書いた場合：余白を使うすべてのセクションに毎回 @include mq(md) を書く必要がある
$space-sp: rem(48);
$space-pc: rem(96);

.section {
  padding-block: $space-sp;

  @include mq(md) {
    padding-block: $space-pc;
  }
}

.footer {
  padding-block: $space-sp;

  @include mq(md) {
    padding-block: $space-pc;
  }
}
```

```scss
// ⭕️ CSS変数を使った場合：:root だけでブレイクポイントを管理できる
:root {
  --space-section: #{rem(48)};

  @include mq(md) {
    --space-section: #{rem(96)};
  }
}

.section,
.footer {
  // ここに @media を書かなくても、画面幅に応じて 48px ↔ 96px が切り替わる！
  padding-block: var(--space-section);
}
```

> 💡 **Sassと組み合わせるときの注意**：Sassの関数（**`rem(48)`** や変数 **`$color-main`**）をCSS変数の中に入れたいときは、**`#{...}`（インターポレーション）** で囲みます。

---

### ③ 親から子要素の色をまとめて切り替える（暗い背景のカードなど）

親の Modifier ごとに子要素（**`.card__title`** など）を毎回書き直さなくても、親に CSS変数を持たせておけば、**変数を差し替えるだけで子要素の色まで一括で切り替わります**（次の単元10の JS/GSAP からも同じ仕組みで動的に値を変えられます）。

```scss
// ❌ Sassだけで書いた場合：Modifierの中に子要素（.card__title）をネストして上書きする必要がある
.card {
  background-color: #fff;

  &--dark {
    background-color: #0f172a;

    .card__title {
      color: #fff;
    }
  }

  &__title {
    color: #0f172a;
  }
}
```

```scss
// ⭕️ CSS変数を使った場合：親で変数だけ差し替えれば子要素の色も一括で切り替わる！
.card {
  --card-bg: #fff;
  --card-title: #0f172a;

  background-color: var(--card-bg);

  &--dark {
    --card-bg: #0f172a;
    --card-title: #fff;
  }

  &__title {
    color: var(--card-title);
  }
}
```

### 📝 練習問題 3（CSSカスタムプロパティ **`--var`**）
**`12-modern-css/starter/sass/style.scss`** の **`TODO [練習3]`** を実装しよう。
- **お題**：**`.ex-btn`** に **`--btn-bg: #2563eb;`** と **`--btn-color: #ffffff;`** を設定し、CSS変数の差し替えだけで **`.ex-btn--danger`**（背景 **`#dc2626`**）と **`.ex-btn--ghost`**（背景 **`transparent`**、文字 **`#2563eb`**）を作ってみよう。

<details>
<summary>解答例を見る</summary>

```scss
.ex-btn {
  --btn-bg: #2563eb;
  --btn-color: #ffffff;
  background-color: var(--btn-bg);
  color: var(--btn-color);
  border: 2px solid #2563eb;

  &--danger {
    --btn-bg: #dc2626;
    border-color: #dc2626;
  }

  &--ghost {
    --btn-bg: transparent;
    --btn-color: #2563eb;
  }
}
```

</details>

---

# 6. フォームUIのモダンCSS

お問い合わせフォームや検索バー、アンケート画面など、最終課題で必ず作る「フォーム部品」をスマートかつデザイン性高く実装するテクニックです。

## 6-1. フォーム操作・バリデーションをスマートにするテクニック

### ① 親要素ごとフォーカスを光らせる：**`:focus-within`**

検索ボックスやアイコン付き入力欄で、「中の **`<input>`** にフォーカスが当たったとき、外側の枠線全体を光らせたい」場合に使います。

```scss
.search-box {
  display: flex;
  align-items: center;
  border: 2px solid #cbd5e1;
  border-radius: rem(8);
  padding: rem(4) rem(12);

  // 中の input や button がフォーカスされたら親枠の色を変える！
  &:focus-within {
    border-color: #256be6;
    box-shadow: 0 0 0 3px rgb(37 107 230 / 0.2);
  }
}
```

### ② チェックボックス・ラジオボタンの色を1行で統一：**`accent-color`**

ブラウザ標準の青いチェックボックスやラジオボタンを、サイトの世界観に合わせたブランドカラーに1行で変更できます（アクセシビリティを保ったまま配色だけ統一できる安全な方法です）。

```css
:root {
  accent-color: #256be6;
}
```

> ⚠️ **`destyle.css` などのリセットCSSを使っている場合の注意点**
> **`destyle.css`** は **`input`** 要素に **`appearance: none;`** を当てるため、そのままだとチェックボックスやラジオボタンの丸・四角自体が消えて見えなくなります。
> ブラウザ標準のUIを復活させて **`accent-color`** を効かせるには、ベースCSSに以下の3行を追加してリセットを解除します（入力欄の枠線も消えているため、テキスト系 **`<input>`** には **`border`** を指定します）。
>
> ```css
> input[type="checkbox"],
> input[type="radio"] {
>   appearance: auto; /* destyle.css で消されたチェックボックス・ラジオボタンを復活 */
> }
> ```

### ③ 入力した「後」だけエラー表示する：**`:user-invalid`**

従来の **`:invalid`** は、ページを開いた直後（まだユーザーが何も入力していない必須項目）まで最初から赤枠になってしまい、ユーザー体験がよくありませんでした。
**`:user-invalid`** を使えば、**「ユーザーが入力・フォーカスを外した後に不備があるときだけ」** エラー枠を出せます。

```scss
.form__input {
  border: 1px solid #cbd5e1;

  // ユーザーが操作した後に不正な値だった場合だけ赤枠にする
  &:user-invalid {
    border-color: #dc2626;
    background-color: #fef2f2;
  }
}
```

---

## 6-2. ラジオボタン・チェックボックスを自作デザインにする

**`accent-color`** は1行で色を変えられて手軽ですが、「丸の大きさや線の太さを変えたい」「デザインカンプどおりのチェックマークにしたい」という場合は、**`appearance: none;` を使ってCSSで自作** します。

> ⚠️ **アクセシビリティ上の絶対ルール：**`display: none;`** で隠さない！**
> 昔よく見かけた「**`<input>`** を **`display: none;`** で消して **`<span>`** で見た目を作る」方法は、キーボード（**`Tab`** / 矢印 / **`Space`**）操作やスクリーンリーダーでの操作ができなくなるため **NG** です。
> 現在は **`<input>**` 要素そのものに `**appearance: none;` を指定して直接装飾する** ことで、HTMLを増やさず・キーボード操作も保ったままデザインできます。

### ① 自作ラジオボタン（擬似要素なし・CSSだけで完結）

**`<input type="radio">`** 本体にサイズ・枠線・角丸を付け、**`:checked`** のときだけ **`background-color`** と内側の白い余白（**`box-shadow: inset`**）を付けます。

```html
<label class="radio-item">
  <input class="custom-radio" type="radio" name="contact" value="email" checked>
  <span>メールで返信希望</span>
</label>
```

```scss
.radio-item {
  display: inline-flex;
  align-items: center;
  gap: rem(8);
  cursor: pointer;
}

.custom-radio {
  appearance: none; // ブラウザ標準の丸を消し、自作デザインに切り替える
  width: rem(20);
  height: rem(20);
  border: 2px solid #94a3b8;
  border-radius: 50%;
  background-color: #fff;
  cursor: pointer;
  transition: border-color 0.2s, background-color 0.2s;

  &:checked {
    border-color: #256be6;
    background-color: #256be6;
    // 内側に白い輪（4px）を作って二重丸を表現！
    box-shadow: inset 0 0 0 4px #fff;
  }

  &:focus-visible {
    outline: 3px solid #93c5fd;
    outline-offset: 2px;
  }
}
```

### ② 自作チェックボックス（**`::after`** でチェックマークを描く）

チェックボックスも同様に **`appearance: none;`** を使い、**`:checked::after`** で傾けたL字線（**`border-right`** + **`border-bottom`** + **`rotate(45deg)`**）を描画します。

```scss
.custom-check {
  appearance: none;
  position: relative;
  width: rem(20);
  height: rem(20);
  border: 2px solid #94a3b8;
  border-radius: rem(4);
  background-color: #fff;
  cursor: pointer;
  transition: border-color 0.2s, background-color 0.2s;

  &:checked {
    border-color: #256be6;
    background-color: #256be6;

    // チェックマーク（✔）をCSSだけで描画
    &::after {
      content: "";
      position: absolute;
      top: 2px;
      left: 6px;
      width: 5px;
      height: 10px;
      border-right: 2px solid #fff;
      border-bottom: 2px solid #fff;
      transform: rotate(45deg);
    }
  }
}
```

---

## 6-3. フォーム制作で知っておくべきHTML・UXの必須知識

見た目のCSSだけでなく、HTML構造やスマホでの入力体験を押さえておくと、実務レベルのフォームになります（第7回「Webアクセシビリティ」で学んだ **`<label>`**・**`autocomplete`**・**`aria-describedby`** と合わせて使いましょう）。

### ① ラジオボタン・チェックボックスのグループには **`<fieldset>`** と **`<legend>`** を使う

複数のラジオボタンやチェックボックスを束ねるとき、質問タイトルをただの **`<p>`** や **`<div>`** にすると、スクリーンリーダーでは「どの質問に対する選択肢か」が紐づきません。
必ず **`<fieldset>**`** でグループを囲み、質問タイトルに **`**<legend>`** を使います。

```html
<fieldset class="contact-form__group">
  <legend class="contact-form__label">ご連絡方法</legend>
  <label class="control-item">
    <input class="custom-radio" type="radio" name="contact" value="email" checked>
    <span>メールで返信希望</span>
  </label>
  <label class="control-item">
    <input class="custom-radio" type="radio" name="contact" value="tel">
    <span>お電話で返信希望</span>
  </label>
</fieldset>
```

- **メリット**：**`<fieldset disabled>`** と書けば、グループ内のすべての入力欄を一括で無効化することもできます。

### ② スマホのキーボードを出し分ける：**`type`** と **`inputmode`**

- **`type="email"**`** / **`**type="tel"**`**：`**@` や数字キーが出やすい専用キーボードが表示されます。
- **`inputmode="numeric"**`**：郵便番号や会員番号など「数字キーボードを出したいが、`**type="number"**` の上下矢印や先頭 `**0**` が消える問題（`**0123**` → `**123**`）を避けたい」ときに使います（`**<input type="text" inputmode="numeric">`）。

### ③ iOS Safari の自動ズームを防ぐ：**`font-size`** は **`16px`** 以上にする

iPhone（iOS Safari）では、**`<input>`**・**`<select>`**・**`<textarea>`** の文字サイズが **`16px`** 未満だと、入力欄をタップした瞬間に **画面が勝手に拡大されて元に戻らない** 仕様があります。入力欄の文字サイズは最低 **`16px**`（`**1rem`）以上** にしましょう。

### ④ **`<textarea>`** の横崩れを防ぐ：**`resize: vertical;`**

**`<textarea>`** は標準で縦横にドラッグ伸縮できるため、横に伸ばされてレイアウトが崩れることがあります。CSSで **`resize: vertical;`** を指定し、縦方向だけに制限するのが定石です。

```css
input,
select,
textarea {
  font-size: 1rem; /* 16px未満によるiOSの自動ズームを防止 */
}

textarea {
  resize: vertical; /* 横方向へのリサイズによるレイアウト崩れを防止 */
}
```

### 📝 練習問題 4（フォームUI）
**`12-modern-css/starter/sass/style.scss`** の **`TODO [練習4]`** を実装しよう。
- **お題**：**`.ex-form`** 内の **`<textarea>`** を縦方向のみリサイズ可能（**`resize: vertical;`**）にし、同意チェックボックス **`.ex-agree`** を **`appearance: none;`** を使って **丸型・チェック時オレンジ（**`#f97316`**）の自作チェックボックス** に仕上げよう。

<details>
<summary>解答例を見る</summary>

```scss
.ex-form textarea {
  resize: vertical;
}

.ex-agree {
  appearance: none;
  position: relative;
  width: 20px;
  height: 20px;
  border: 2px solid #94a3b8;
  border-radius: 50%;
  cursor: pointer;

  &:checked {
    border-color: #f97316;
    background-color: #f97316;

    &::after {
      content: "";
      position: absolute;
      top: 3px;
      left: 6px;
      width: 5px;
      height: 9px;
      border-right: 2px solid #fff;
      border-bottom: 2px solid #fff;
      transform: rotate(45deg);
    }
  }
}
```

</details>

---

# 7. モダンCSS 実装チェックリスト & 実践ワーク

これまでの復習や最終課題に向けて、自分のコードに以下のテクニックを取り入れられる箇所がないかチェックしてみましょう。

- [ ] **【**`:has()`**】** 親要素に余計な状態クラスをJSで付け足している箇所を、**`:has()`** に置き換えられないか？
- [ ] **【**`:not()`** / **`:is()`** / **`:where()`**】** 長いセレクタを **`:is()`** で整理し、上書きされるべき共通スタイルを **`:where()`** で詳細度 **`0`** にできているか？
- [ ] **【CSS変数】** ブレイクポイントやModifierごとに同じプロパティを何度も書かず、**`--var`** の値の差し替えだけで管理できているか？
- [ ] **【フォームUI】** **`:focus-within`**、**`accent-color`**、**`:user-invalid`** や **`appearance: none;`** を使ったアクセシブルな自作ラジオ・チェックボックスを取り入れているか？

### 実践ワーク（ミニ演習）
手元の過去課題（または最終課題のプロトタイプ）を1つ開き、以下の **3つ以上** を実際に導入して動作を確認してみよう。

1. カードまたはフォームの選択UIに **`:has()`** を使って、JSなしで親要素の見た目を切り替える。
2. 共通パーツのスタイルに **`:where()`** を使い、Modifierクラスで無理なく上書きできることを確認する。
3. コンポーネントに **CSSカスタムプロパティ（**`--var`**）** を導入し、Modifierやテーマ切り替えをシンプルに書く。
4. フォームに **`:focus-within**`** と **`**accent-color**`**（または **`**appearance: none;` の自作ラジオボタン**）を適用する。
