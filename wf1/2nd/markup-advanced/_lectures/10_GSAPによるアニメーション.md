# 10_GSAPによるアニメーション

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

[**09_モダンCSSテクニック**](https://app.notion.com/p/09_Modern-CSS)

**10_GSAPによるアニメーション**

---

# 1. はじめに

Webサイトに動きを加える際、ボタンのホバーや簡単な開閉には **CSS（`transition` / `@keyframes`）** が適しています。
しかし、実務のリッチなWebサイトや最終課題のLPで求められる以下のような演出は、CSSだけでは実装や調整が難しくなります。

- 「背景 → ラベル → 見出し → リード文 → ボタン」を**順番に、少しタイミングを重ねて**登場させたい
- 複数のカードを**0.12秒ずつズラして**表示したい（要素数が増えても自動で対応したい）
- スクロールして**画面内に入ったタイミングで発火**させたい
- スクロールの進み具合に合わせて**画像をパララックス（視差効果）**させたり、**画面を固定（ピン留め）**してストーリーを展開したい

そこで使われるのが、Webアニメーションのデファクトスタンダードである JavaScript ライブラリ **GSAP（GreenSock Animation Platform）** です。
本資料では、前期に学んだCSSアニメーションの復習からスタートし、GSAPの基本構文、そしてスクロール連動プラグイン **ScrollTrigger** を使った実践演出・アクセシビリティ対応までをハンズオン形式で習得します。

---

# 2. 今回学ぶこと

| 章 | テーマ | 主なテクニック |
| --- | --- | --- |
| **3章** | **CSSアニメーションの復習** | `transition`、`@keyframes` / `animation`、CSSの得意・不得意の整理 |
| **4章** | **GSAPの基礎と導入** | CDN導入、`gsap.to()` / `from()` / `fromTo()` / `set()`、GPU合成の鉄則 |
| **5章** | **イージングと時間差演出** | `ease`（加減速の設計）、`stagger`（複数要素の順次アニメーション） |
| **6章** | **Timeline（連続演出）** | `gsap.timeline()`、ポジション引数（`"-=0.6"`, `"<0.15"`）、ファーストビュー演出 |
| **7章** | **ScrollTriggerの基礎** | `trigger` / `start` / `markers`、`toggleActions`、`toggleClass`、`toArray()` 一括適用 |
| **8章** | **ScrollTriggerの応用** | `scrub`（進捗同期）、パララックス、`pin`（固定演出）、`gsap.matchMedia()`、CSS変数連動 |
| **9章** | **実務の注意点・a11y** | `prefers-reduced-motion` 対応、チラつき（FOUC）対策、CLS防止と `ScrollTrigger.refresh()` |

---

## 2-1. サンプルデータの準備

本資料の各テクニックは、サンプルサイト **`13-gsap`** の **`TODO`** コメント箇所にコードを追記しながら動作確認できます。

- **作業用フォルダ**：`13-gsap/starter/`（`index.html`・`sass/style.scss`・`js/main.js` に `TODO` 付き）
- **完成見本フォルダ**：`13-gsap/completed/`

1. `13-gsap/starter/sass/style.scss` を開き、**Watch Sass** を起動する（3章のCSS復習で使用します）。
2. `13-gsap/starter/index.html` を **Live Server** で開き、`starter/js/main.js` を編集できる状態にして進めましょう。

---

# 3. CSSアニメーションの復習（`transition` / `@keyframes`）

GSAPに入る前に、前期で学んだ **CSSだけで作れる2つのアニメーション手法** を復習しましょう。単純なUIの動きは、引き続きCSSで書くのが最も軽量でシンプルです。

## 3-1. `transition`：状態と状態のあいだをなめらかに繋ぐ

`:hover`、`:focus-visible`、`:checked`、または `.is-scrolled` クラスの付け外しなど、**「Aの状態 → Bの状態」への変化** に使います。

`13-gsap/starter/sass/style.scss` の **`TODO [3-1]`**（`.btn`）を編集しましょう。

```scss
.btn {
  /* ...既存のスタイル... */
  // 変化させたいプロパティ、時間、イージングを明示する
  transition: transform 0.25s ease-out, background-color 0.25s ease-out;

  &:hover {
    background-color: $color-primary-dark;
    border-color: $color-primary-dark;
    transform: translateY(-3px); // 少し上に浮き上がる
  }
}
```

- **ポイント**：`transition: all 0.3s;` と書くと意図しないプロパティまで反応して描画負荷が増えるため、**`transform` や `opacity`、`background-color` など動かす対象だけを指定する** のが実務の鉄則です。

---

## 3-2. `@keyframes` と `animation`：自動再生・ループ・多段階の動き

ユーザーの操作を待たずに **ページ読み込み直後から動かしたい** 場合や、**ずっとループさせたい** 場合は `@keyframes` と `animation` を使います。

`13-gsap/starter/sass/style.scss` の **`TODO [3-2]`**（`.scroll-arrow`）を編集しましょう。

```scss
// 1. 動きの設計図（キーフレーム）を定義
@keyframes floatDown {
  0% {
    opacity: 0;
    transform: translateY(-6px);
  }
  50% {
    opacity: 1;
  }
  100% {
    opacity: 0;
    transform: translateY(6px);
  }
}

// 2. 要素に適用（名前 時間 イージング 回数）
.scroll-arrow {
  display: inline-block;
  font-weight: 700;
  animation: floatDown 1.8s ease-in-out infinite;
}
```

- **よく使うキーワード**：
  - `infinite`：無限ループ（スクロール誘導矢印やローディングアイコンなど）
  - `forwards`：1回再生したあと、終了時（`100%`）の状態をそのまま維持する

---

## 3-3. CSSからGSAPへ：なぜGSAPが必要になるのか？

`transition` と `@keyframes` で十分な場面も多い一方で、次のような演出になるとCSSだけでは一気に管理が難しくなります。

- **連続タイミングの調整**：5つの要素を順番に動かすとき、`animation-delay` を秒数で手計算しなければならず、1箇所直すと後ろをすべて計算し直すことになる
- **スクロール連動**：スクロール位置に応じたパララックスや、画面固定（`pin`）の制御が難しい

ここからは、これらの課題をスマートに解決できる **GSAP** を使っていきましょう。

---

# 4. GSAPの基礎と導入

## 4-1. CSSアニメーションとGSAPの使い分け

| 比較項目 | CSS（`transition` / `@keyframes`） | GSAP（JavaScript） |
| --- | --- | --- |
| **得意なこと** | `:hover`、`:focus`、`:checked`、`.is-*` との連動、単純ループ | 連続した順番制御、時間差、スクロール連動、バネ等の物理表現 |
| **複数要素の連続制御** | `animation-delay` の手計算が必要で破綻しやすい | `timeline()` や `stagger` で直感的に組める |
| **スクロール連動** | 複雑な発火制御やピン留めには限界がある | **ScrollTrigger** で高精度かつ柔軟に制御可能 |

> 💡 **使い分けの目安**
> ホバーやアコーディオンなど「1対1の状態変化」は **CSS（＋必要なら `:has()` 等）**、ページ全体の「オープニング演出・連続モーション・スクロール連動」は **GSAP** に任せるのが最も保守しやすい設計です。

---

## 4-2. CDNでの導入方法

GSAPは `<script>` タグで読み込むだけで利用できます。`<head>` 内に `defer` 属性付き（または `</body>` 直前）で、**GSAP本体 → プラグイン → 自分のJSファイル** の順番で読み込みます。

1. `13-gsap/starter/index.html` の `<head>` 内（**`TODO [4-2]`**）に以下の2行を追加します。

```html
<!-- GSAP 本体 -->
<script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js" defer></script>
<!-- ScrollTrigger プラグイン -->
<script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/ScrollTrigger.min.js" defer></script>
<!-- 自分のスクリプト（必ずGSAPより後に書く） -->
<script src="./js/main.js" defer></script>
```

2. `13-gsap/starter/js/main.js` の先頭（**`TODO [4-2]`**）で ScrollTrigger プラグインを登録します。

```javascript
// ScrollTrigger を GSAP に登録する（ファイルの先頭に1回だけ書く）
gsap.registerPlugin(ScrollTrigger);
```

---

## 4-3. 基本の3メソッド（`to` / `from` / `fromTo`）と `set`

GSAPの基本構文は **`gsap.メソッド名("対象セレクタ", { プロパティ })`** です。
`13-gsap/starter/js/main.js` の **`TODO [4-3 ①]〜[4-3 ③]`** に記述し、ブラウザの「再生して確認」ボタンを押してみましょう。

### ① `gsap.to()`：現在の状態 → 指定した状態へ動かす

```javascript
// .box-to を「現在の位置」から「右に140px・不透明度0.5」へ 0.8秒かけて動かす
gsap.to(".box-to", {
  x: 140,
  opacity: 0.5,
  duration: 0.8,
  ease: "power2.out",
});
```

### ② `gsap.from()`：指定した状態 → 現在の状態（CSSで組んだ完成形）へ戻す

```javascript
// 下に30px・透明な状態から、本来の位置（CSSの完成形）へフェードイン
gsap.from(".box-from", {
  y: 30,
  opacity: 0,
  duration: 0.8,
  ease: "power2.out",
});
```

> 💡 **`gsap.from()` はレイアウト制作と相性抜群**
> CSS側には「最終的に落ち着く正しいデザイン」をそのまま書いておき、GSAPで「登場前の状態」だけを指定するため、アニメーション完了後にレイアウトが崩れる心配がありません。

### ③ `gsap.fromTo()`：開始状態と終了状態の両方を指定する

```javascript
// 「開始」と「終了」を明示したいときに使う（オブジェクト引数が2つある点に注意）
gsap.fromTo(
  ".box-fromto",
  { scale: 0.4, opacity: 0 }, // 開始状態
  { scale: 1, opacity: 1, duration: 0.8, ease: "back.out(1.7)" } // 終了状態
);
```

### ④ `gsap.set()`：アニメーションなしで即座にスタイルを適用・リセットする

```javascript
// 0秒で初期位置をセットしたいときや、clearProps でインラインスタイルを消したいときに使う
gsap.set(".modal", { y: 30, autoAlpha: 0 });
```

---

## 4-4. よく使うプロパティとパフォーマンスの鉄則

| GSAPプロパティ | 対応するCSS | 意味・用途 |
| --- | --- | --- |
| `x` / `y` | `transform: translateX() / translateY()` | 移動（数値は `px`） |
| `xPercent` / `yPercent` | `transform: translate(-50%, ...)` 等 | 要素自身のサイズに対する `%` 移動（パララックス等で活躍） |
| `scale` / `scaleX` / `scaleY` | `transform: scale()` | 拡大・縮小（`1` が等倍） |
| `rotation` | `transform: rotate()` | 回転（数値は角度 `deg`、`rotation: 360` など） |
| `opacity` | `opacity` | 透明度（`0` 〜 `1`） |
| `autoAlpha` | `opacity` + `visibility` | `0` のとき自動で `visibility: hidden` になり誤クリックも防ぐ |
| `duration` | `animation-duration` | 再生時間（秒）。省略時は `0.5` 秒 |
| `delay` | `animation-delay` | 開始までの待機時間（秒） |

> ⚠️ **レイアウト再計算（リフロー）を起こすプロパティは動かさない**
> [06_Webサイトパフォーマンス](https://app.notion.com/p/06_Performance) で学んだとおり、`width` / `height` / `top` / `left` / `margin` をアニメーションさせると、ブラウザが毎フレームレイアウト計算をやり直すためカクつきや CLS の原因になります。
> 原則として **GPU合成で高速に処理される `transform` 系（`x`, `y`, `scale`, `rotation`）と `opacity`（`autoAlpha`）** を使いましょう。

---

# 5. イージング（`ease`）と時間差演出（`stagger`）

## 5-1. `ease` で動きの「質感」を作る

イージングを指定しないとデフォルトの `"power1.out"` になりますが、目的に合わせて指定すると動きの洗練度が一気に上がります。

| `ease` の値 | 動きの特徴 | 主な使いどころ |
| --- | --- | --- |
| `"power2.out"` / `"power3.out"` | 最初は速く、止まる直前にスッと減速 | **Web制作の王道**（テキスト、カードの登場演出） |
| `"power2.inOut"` | ゆっくり始まり、中間が速く、ゆっくり止まる | モーダル展開、スライド移動 |
| `"back.out(1.7)"` | 目標を少し通り過ぎてから戻る（心地よいバネ感） | バッジ・アイコン・ボタンのポップな登場 |
| `"elastic.out(1, 0.3)"` | ゴムのように弾む | 遊び心のあるアクセント演出 |
| `"none"` | 最初から最後まで一定速度（線形） | **ScrollTrigger の `scrub` 連動時**、無限回転 |

`13-gsap/starter/js/main.js` の **`TODO [5-1]`** に以下の3行を追加し、「イージング比較を再生」ボタンで3つのボールの止まり方を比べてみましょう。

```javascript
gsap.to(".ease-ball--power", { x: moveX, duration: 1.2, ease: "power3.out" });
gsap.to(".ease-ball--back", { x: moveX, duration: 1.2, ease: "back.out(1.7)" });
gsap.to(".ease-ball--none", { x: moveX, duration: 1.2, ease: "none" });
```

---

## 5-2. `stagger` で複数要素を順番に動かす

同じクラスを持つ複数の要素（カード一覧やナビゲーション項目など）を、**少しずつ時間をズラして**アニメーションさせます。

### ① 基本：数値で指定する（`TODO [5-2 ①]`）

```javascript
// 4枚の .stagger-card が 0.12秒 ずつズレて先頭から順番に登場する
gsap.from(".stagger-card", {
  y: 24,
  opacity: 0,
  duration: 0.6,
  ease: "power2.out",
  stagger: 0.12,
});
```

### ② 応用：オブジェクトで開始位置を指定する（`TODO [5-2 ②]`）

```javascript
// 5枚の .gallery__item が「中央（C）」から外側に向かって順番に広がる
gsap.from(".gallery__item", {
  scale: 0.6,
  opacity: 0,
  duration: 0.5,
  ease: "back.out(1.7)",
  stagger: {
    each: 0.08, // 1要素ごとのズレ時間
    from: "center", // "start" / "end" / "center" / "edges" / "random"
  },
});
```

---

# 6. Timeline（`gsap.timeline()`）による連続演出

複数の要素を「Aが終わったらB、Bの途中でC」と順番に動かしたい場合、個別に `delay` を足し算するのは修正時に破綻します。
**`gsap.timeline()`** を使えば、動画編集ソフトのように **1本のタイムライン（時間軸）** の上にアニメーションを並べて管理できます。

## 6-1. タイムラインの基本と `defaults`

```javascript
// 共通の duration や ease を defaults にまとめられる
const tl = gsap.timeline({
  defaults: {
    duration: 0.8,
    ease: "power3.out",
  },
});

// メソッドチェーンで書いた順番に再生される
tl.from(".hero__title", { y: 30, opacity: 0 })
  .from(".hero__lead", { y: 20, opacity: 0 })
  .from(".hero__actions", { y: 15, opacity: 0 });
```

---

## 6-2. ポジション引数でタイミングを重ねる

第3引数（**ポジション引数**）を渡すと、前のアニメーションが終わるのを待たずに少し重ねて開始でき、プロらしいテンポの良い動きになります。

| ポジション引数 | 意味 | よく使う場面 |
| --- | --- | --- |
| 省略 | 前のアニメーションが**終わった直後** | きっちり1つずつ順番に見せたいとき |
| `"-=0.5"` | 前のアニメーションが終わる **0.5秒前**（重ねる） | **テンポの良いオープニング演出（最頻出）** |
| `"+=0.2"` | 前のアニメーションが終わってから **0.2秒後** | 一呼吸おいて見せたいとき |
| `"<"` | 前のアニメーションと**完全に同時開始** | 2つの要素を一緒に動かしたいとき |
| `"<0.15"` | 前のアニメーション開始の **0.15秒後** | 前の動きが始まった直後に追いかけて動かすとき |

### ハンズオン：ファーストビュー（Hero）のオープニング演出（`TODO [6-2]`）

`13-gsap/starter/js/main.js` の `playHeroIntro` 関数内（**`TODO [6-2]`**）に以下を記述し、Hero内の「オープニングを再再生」ボタンで確認してみましょう（ページ読み込み時の自動再生は次の9-1で繋ぎます）。

```javascript
const heroTl = gsap.timeline({
  defaults: { duration: 0.8, ease: "power3.out" },
});

heroTl
  // 1. 背景ビジュアルを少し拡大した状態から等倍へ
  .from(".hero__bg", { scale: 1.12, opacity: 0, duration: 1.2 })
  // 2. 背景が終わる0.7秒前にラベル登場
  .from(".hero__label", { y: 20, opacity: 0 }, "-=0.7")
  // 3. ラベルが終わる0.6秒前にメイン見出し登場
  .from(".hero__title", { y: 30, opacity: 0 }, "-=0.6")
  // 4. 見出しが終わる0.5秒前にリード文登場
  .from(".hero__lead", { y: 20, opacity: 0 }, "-=0.5")
  // 5. リード文の開始から0.15秒遅れてボタン群が登場
  .from(".hero__actions", { y: 15, opacity: 0 }, "<0.15");
```

---

# 7. ScrollTrigger の基礎（スクロール発火）

**ScrollTrigger** を使うと、「要素が画面内に入ったとき」にアニメーションを発火させたり、クラスを切り替えたりできます。

> 💡 **`IntersectionObserver`（単元06）との使い分けは？**
> [06_Webサイトパフォーマンス](https://app.notion.com/p/06_Performance) では標準JSの `IntersectionObserver` でフェードインを実装しました。
> - **外部ライブラリを読み込まない超軽量ページで、単純なクラス付与だけ行う場合** → `IntersectionObserver`
> - **すでにGSAPを導入しており、タイムライン・パララックス等と一元管理したい場合** → **`ScrollTrigger` に統一** するのがコードの見通しが良くおすすめです。

---

## 7-1. 基本プロパティと `start` の読み方

`start: "トリガー要素の位置 画面（ビューポート）の位置"` の2つの値で発火タイミングを指定します。

- `start: "top 80%"` → 要素の **上端（`top`）** が、画面の上から **80%**（下から20%）のラインを通過したとき
- `start: "top center"` → 要素の **上端（`top`）** が、画面の **中央（`center`）** に来たとき
- `end: "+=1200"` → `start` の位置から **1200px スクロールした位置** で終了（8章の `pin` 等で使用）

## 7-2. `toggleActions`：画面に出入りしたときの挙動

スクロールで要素を通過・逆戻りしたときの再生方法を4つのキーワード（`onEnter onLeave onEnterBack onLeaveBack`）で指定します。

| よく使う設定値 | 挙動 |
| --- | --- |
| `"play none none none"` | **デフォルト**：1度だけ再生し、上に戻っても再実行しない（一般的なLPの標準） |
| `"play none none reverse"` | 画面に入ると再生し、上へスクロールして画面下に抜けると逆再生して初期状態に戻る |

`13-gsap/starter/js/main.js` の **`TODO [7-1 & 7-2]`** に記述してスクロールしてみましょう。

```javascript
gsap.from(".about__body", {
  y: 40,
  opacity: 0,
  duration: 0.8,
  ease: "power2.out",
  scrollTrigger: {
    trigger: ".about__body", // 監視する要素
    start: "top 80%", // 要素の上端が画面上から80%に来たら発火
    toggleActions: "play none none reverse",
    markers: true, // 開発中のみ true にしてラインを確認（確認後は消すかコメントアウト！）
  },
});
```

---

## 7-3. `toggleClass`：状態クラス（`.is-*`）を付け外ししてCSSと連携する

GSAPで直接スタイルを動かすだけでなく、**スクロール位置に応じて `.is-scrolled` などの状態クラスを付け外しし、見た目の変化はCSSの `transition` に任せる** パターンも実務でよく使われます。

`13-gsap/starter/js/main.js` の **`TODO [7-3]`** に以下を追記すると、Heroセクションを抜けたタイミングでヘッダーに影と下線が付きます。

```javascript
ScrollTrigger.create({
  trigger: ".hero",
  start: "bottom top+=64", // .hero の下端がヘッダー高さ（64px）の位置を抜けたら
  toggleClass: { targets: ".header", className: "is-scrolled" },
});
```

---

## 7-4. 同じクラスを持つ複数要素への一括適用（`gsap.utils.toArray()`）

ページ内の複数のカードに同じスクロール演出を付けたいとき、そのまま `gsap.from(".js-fade-in", { scrollTrigger: { trigger: ".js-fade-in" } })` と書くと、**最初の1枚目の位置で3枚すべてが同時に発火してしまいます**。

必ず **`gsap.utils.toArray()`** で配列にし、`forEach` で1要素ずつ個別の `trigger: el` を設定します。
`13-gsap/starter/js/main.js` の **`TODO [7-4]`** に記述しましょう。

```javascript
gsap.utils.toArray(".js-fade-in").forEach((el) => {
  gsap.from(el, {
    y: 30,
    opacity: 0,
    duration: 0.7,
    ease: "power2.out",
    scrollTrigger: {
      trigger: el, // ループ中の要素自身（el）をトリガーにする
      start: "top 85%",
    },
  });
});
```

> 💡 **クラス命名のコツ（BEM と `.is-*` / `.js-*` の役割分担）**
> - **BEM（`.feature-card` 等）**：デザイン・レイアウト用のクラス
> - **状態クラス（`.is-scrolled` / `.is-open` 等）**：状態変化に応じた見た目切り替え用
> - **JSフック（`.js-fade-in` / `#js-play-basic` 等）**：CSSの装飾を一切書かず、JavaScriptから要素を取得する目印専用の名前。こう分けておくと「デザイン変更でクラス名を変えたらJSが動かなくなった」という事故を防げます。

---

# 8. ScrollTrigger の応用（`scrub`・パララックス・`pin`・`matchMedia`）

## 8-1. `scrub`：スクロール量とアニメーション進捗を完全同期させる

`scrub: true`（または `scrub: 1` のような数値）を指定すると、時間の経過ではなく **スクロールの位置に応じてアニメーションが進んだり戻ったり** します。

- `scrub: true`：スクロールにピタッと直結する（プログレスバー等）
- `scrub: 1`：スクロールに対して **1秒の滑らかな慣性（遅れ）** を伴って追従する
- **鉄則**：`scrub` を使うときは、勝手に加減速しないよう **`ease: "none"`** を指定します。

`13-gsap/starter/js/main.js` の **`TODO [8-1]`** に追記し、画面最上部の緑のプログレスバーが伸び縮みすることを確認しましょう。

```javascript
gsap.to(".progress-bar", {
  scaleX: 1,
  ease: "none", // scrub 時は必ず "none" にする
  scrollTrigger: {
    trigger: "body",
    start: "top top",
    end: "bottom bottom",
    scrub: true,
  },
});
```

---

## 8-2. 多重レイヤー・パララックス（視差効果）の実装パターン

パララックス（視差効果）の本質は、車窓から景色を見るときのように **「遠くにあるもの（夜空・月・奥の山）と、近くにあるもの（手前の山）で動く速度や方向を変えること」** にあります。

親枠（`.parallax`）に `position: relative; overflow: hidden;` を指定し、`position: absolute;` で4枚の透過レイヤー画像（背景 → 月 → 奥の山 → 手前の山）を重ねます。山などのレイヤーは上下に動かしても端が見切れないよう `height: 135%;` と少し大きめに用意しておくのがコツです。

`13-gsap/starter/js/main.js` の **`TODO [8-2]`** に記述しましょう。6章で学んだ `gsap.timeline()` と **`"<"`（同時進行）** を組み合わせると、4層の動きを1つの ScrollTrigger でスッキリ管理できます。

```javascript
const parallaxTl = gsap.timeline({
  defaults: { ease: "none" },
  scrollTrigger: {
    trigger: ".parallax",
    start: "top bottom", // 枠の上端が画面下端に入った瞬間から
    end: "bottom top", // 枠の下端が画面上端へ抜けるまで
    scrub: true,
  },
});

parallaxTl
  // ① 背景の夜空：ごくわずかに動かす
  .fromTo(".parallax__sky", { yPercent: -6 }, { yPercent: 6 })
  // ② 月：下方向へ移動し、奥の山の向こうへ沈んでいく（"<" で同時進行）
  .fromTo(".parallax__moon", { yPercent: -22 }, { yPercent: 38 }, "<")
  // ③ 奥の山：ゆっくり上方向へせり上がる
  .fromTo(".parallax__back", { yPercent: 12 }, { yPercent: -14 }, "<")
  // ④ 手前の山：一番速く大きくせり上がる（手前ほど速く動くことで強い奥行きが出る）
  .fromTo(".parallax__front", { yPercent: 28 }, { yPercent: -22 }, "<");
```

> 💡 **1枚の写真をパララックスさせたい場合は？**
> レイヤー分けされていない通常の写真1枚でも、同じく親枠に `overflow: hidden;`、中の `<img>` に `height: 125%;` を指定し、`gsap.fromTo(".photo", { yPercent: -15 }, { yPercent: 0, ease: "none", scrollTrigger: { ..., scrub: true } })` とするだけで上品な視差効果を作れます。

---

## 8-3. `pin: true`：画面を固定してストーリー演出を作る

`pin: true` を指定すると、`start` から `end` までのスクロール区間、対象セクションが画面に固定（ピン留め）されます。`gsap.timeline()` と組み合わせることで、「画面は固定されたまま、スクロールするたびにカードが1枚ずつ登場する」演出が作れます。

```javascript
const storyTl = gsap.timeline({
  scrollTrigger: {
    trigger: ".story",
    start: "top top",
    end: "+=1200", // 1200px スクロールする間ピン留めする
    pin: true,
    scrub: 1, // 1秒の慣性付きでスクロールと連動
  },
});

storyTl
  .from(".story__step1", { y: 40, opacity: 0 })
  .from(".story__step2", { y: 40, opacity: 0 })
  .from(".story__step3", { y: 40, opacity: 0 });
```

---

## 8-4. `gsap.matchMedia()`：レスポンシブ分岐と一括クリーンアップ

[08_複雑なレイアウト](https://app.notion.com/p/08_Layout) でも学んだとおり、スマホの縦長画面で `pin: true` による長時間固定や大きな横移動を行うと、かえって閲覧しづらくなります。

**`gsap.matchMedia()`** を使うと、画面幅に応じてアニメーションを出し分けられるだけでなく、**ブラウザ幅をリサイズして条件から外れたときに、`pin` で作られた余白やインラインスタイルをGSAPがすべて自動で解除・リセット** してくれます。

> 💡 **`matchMedia` 内のメディアクエリ記法について**
> CSSでは `@media (width >= 700px)` のレンジ構文を使ってきましたが、JavaScriptの `matchMedia` やGSAP公式ドキュメントでは従来の `(min-width: 700px)` / `(max-width: 699px)` 記法が広く使われています（意味は `width >= 700px` / `width < 700px` と同じです）。さらに `and (prefers-reduced-motion: no-preference)` を繋げることで、画面幅とアクセシビリティ配慮を1行で同時に判定できます。

`13-gsap/starter/js/main.js` の **`TODO [8-3 & 8-4]`** に以下を記述し、PC幅（700px以上）とスマホ幅（699px以下）で `.story` のピン留め有無と `.responsive-card` の動きが変わることを確認しましょう。

```javascript
const mm = gsap.matchMedia();

// PC幅（700px以上）かつ「視差効果を減らす」がオフのとき
mm.add("(min-width: 700px) and (prefers-reduced-motion: no-preference)", () => {
  // 8-3. pin: true による固定ストーリー演出
  const storyTl = gsap.timeline({
    scrollTrigger: {
      trigger: ".story",
      start: "top top",
      end: "+=1200",
      pin: true,
      scrub: 1,
    },
  });

  storyTl
    .from(".story__step1", { y: 40, opacity: 0 })
    .from(".story__step2", { y: 40, opacity: 0 })
    .from(".story__step3", { y: 40, opacity: 0 });

  // 8-4. PCでは左からスライドイン
  gsap.from(".responsive-card", {
    x: -50,
    opacity: 0,
    duration: 0.8,
    ease: "power2.out",
    scrollTrigger: {
      trigger: ".responsive-card",
      start: "top 80%",
    },
  });
});

// スマホ幅（699px以下）では pin を使わず、軽い縦フェードインのみにする
mm.add("(max-width: 699px) and (prefers-reduced-motion: no-preference)", () => {
  gsap.from(".responsive-card", {
    y: 20,
    opacity: 0,
    duration: 0.6,
    ease: "power2.out",
    scrollTrigger: {
      trigger: ".responsive-card",
      start: "top 85%",
    },
  });
});
```

> 💡 **応用コラム：CSSカスタムプロパティ（`--var`）もGSAPで動かせる！**
> [09_モダンCSSテクニック](https://app.notion.com/p/09_Modern-CSS) で学んだ CSS変数（`--var`）は、GSAPから直接アニメーションさせることもできます。例えば `gsap.to("body", { "--theme-bg": "#0f172a", scrollTrigger: { ... } })` のように書くと、あるセクションに入った瞬間にページ全体のテーマカラーを滑らかに切り替える演出も簡単に実装できます。

---

# 9. 実務の注意点・アクセシビリティ（a11y）

## 9-1. `prefers-reduced-motion`（視差効果を減らす設定）への配慮

[07_Webアクセシビリティ](https://app.notion.com/p/07_Accessibility) で学んだとおり、OSの設定で「視差効果を減らす」をオンにしているユーザーに対しては、自動再生される大きな移動アニメーションを控えるのが望ましい設計です。

最後に、`13-gsap/starter/js/main.js` 上部の **`TODO [9-1]`** に以下の4行を追加して、ファーストビューのオープニング演出を完成させましょう。

```javascript
const motionMedia = gsap.matchMedia();
motionMedia.add("(prefers-reduced-motion: no-preference)", () => {
  playHeroIntro();
});
```

## 9-2. パフォーマンス・表示崩れを防ぐ4つの鉄則

1. **本番公開前に `markers: true` を必ず削除（またはコメントアウト）する**。
2. **LCP（ファーストビューのメイン画像）に長い遅延や `opacity: 0` をかけすぎない**：ファーストビュー画像の表示を何秒も遅らせると、Lighthouse の **LCP スコアが大きく低下** します。オープニング演出はテンポよく（全体で1〜1.5秒程度に）まとめましょう。
3. **画像のサイズ（`width` / `height` 属性や `aspect-ratio`）を必ず指定する**：後から画像が読み込まれてページの高さが変わると、ScrollTrigger の `start` 位置がすべてズレてしまいます。
4. **アコーディオン等でページ高さが動的に変わった場合**：開閉後に `ScrollTrigger.refresh()` を呼ぶと、発火位置を正しく再計算できます。

---

# 10. GSAP 実装チェックリスト

最終課題で自分のサイトにアニメーションを組み込む際、以下の項目をセルフチェックしましょう。

- [ ] **【適材適所】** ホバーや単純なループは **CSS**、連続演出やスクロール連動は **GSAP** と役割分担できているか？
- [ ] **【読み込み順】** `gsap.min.js` → `ScrollTrigger.min.js` → 自分のJS の順に `defer` 付きで読み込み、`gsap.registerPlugin(ScrollTrigger)` を記述しているか？
- [ ] **【GPU合成】** `top` / `left` / `width` 等ではなく、`x` / `y` / `scale` / `rotation` / `opacity`（`autoAlpha`）を動かしているか？
- [ ] **【複数要素】** 同じクラスのスクロール発火には `gsap.utils.toArray()` と `forEach` を使っているか？
- [ ] **【レスポンシブ & a11y】** `gsap.matchMedia()` を使い、スマホでの過剰な `pin` 解除や `prefers-reduced-motion` への配慮ができているか？
- [ ] **【公開前確認】** デバッグ用の `markers: true` が残っていないか？また Lighthouse の Performance / Accessibility スコアを損なっていないか？
