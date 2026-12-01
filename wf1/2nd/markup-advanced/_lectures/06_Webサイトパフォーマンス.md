# 06_Webサイトパフォーマンス

### HTML+CSS（火1-2 / 水1）

[00_導入](https://app.notion.com/p/00_-3c8bdf471aca80e3a92afe2bc6031e14?pvs=21)

[01_**環境設定と確認課題**](https://app.notion.com/p/01_-3f0bdf471aca80d0b9acf946b73cceaf?pvs=21)

[**02_CSS設計とBEM**](https://app.notion.com/p/02_CSS-BEM-3f1bdf471aca80f7b23cc380f650eb0f?pvs=21)

[03_CSSプリプロセッサ](https://app.notion.com/p/03_CSS-3f1bdf471aca801aaefedf63d430a800?pvs=21)

[04_相対単位の使い分け](https://app.notion.com/p/04_-405bdf471aca801e8053c3b9af7384d2?pvs=21)

[05_モダン・レスポンシブWebデザイン](https://app.notion.com/p/05_Responsive-41abdf471aca8033990ec380f650eb0f?pvs=21)

[**06_Webサイトパフォーマンス**](https://app.notion.com/p/06_Web-29fbdf471aca8041b8bcda0bb4a2bd70?pvs=21)

---

# 1. はじめに

## 1-1. 前回の復習

前回（`05_モダン・レスポンシブWebデザイン`）では、モバイルファーストの設計思想のもと、Sassのマップと `@mixin mq()` によるブレイクポイントの一元管理、そして最新のCSS仕様を活用したレスポンシブ実装を学びました。

```scss
@use "sass:math";
@use "sass:map";

// 1. ブレイクポイントの一元管理とレンジ構文のMixin
$breakpoints: (
  "md": 700px,
);

@mixin mq($breakpoint: md) {
  $width: map.get($breakpoints, $breakpoint);

  @media (width >= $width) {
    @content;
  }
}

// 2. BEMモジュール内へのメディアクエリのネスト
.btn {
  display: block;
  width: 100%; // モバイルファースト：基本はSP向けの横幅100%

  @include mq(md) {
    width: rem(240); // 700px以上で固定幅に切り替え
  }
}

// 3. メディアクエリに頼らない「内包的レスポンシブ」
.menu__list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: rem(32);
}
```

**【前回学んだ重要ポイント】**
- **モバイルファースト設計：** シンプルなSP（1カラム）をベースに書き、`@media (width >= ...)` で広い画面向けのレイアウトを追加していくことで、無駄な打ち消しコードを排除できる。
- **パーツ完結のネスト設計：** `@mixin mq()` を各BEMセレクタの直下にネストすることで、モジュールの独立性とメンテナンス性を高く保てる。
- **実務のレスポンシブ手法：** 文節を意識した改行制御（`inline-block`, `<wbr>`, `text-wrap: balance / pretty`）、テーブルの横スクロール・カード変形、`<picture>` によるアートディレクションと次世代画像配信。
- **内包的レスポンシブとコンテナクエリ：** `auto-fit` + `minmax()` や `@container` により、画面幅ではなく「親要素のスペース」に応じた自律的なレイアウトが可能になる。

---

## 1-2. 前回の演習の確認

**【見本】**

[KOMA ROASTERY - TOP](https://takagino.github.io/tri-education/wf1/2nd/markup-advanced/07-roastery-responsive/completed/index.html)

[KOMA ROASTERY - ABOUT & INFO](https://takagino.github.io/tri-education/wf1/2nd/markup-advanced/07-roastery-responsive/completed/about.html)

- モバイルファーストで1カラムから2カラムへの切り替えがスムーズに実装できましたか？
- `<picture>` 要素や `srcset` による画像の出し分けが正しく動作しているか、検証ツール（DevTools）で確認できましたか？

---

# 2. 今回学ぶこと

どれだけデザインが美しく、BEMやSassで綺麗に設計されたWebサイトであっても、**「開くのに何秒もかかる」「ボタンを押しても反応が鈍い」「読み込み中に画面がガタガタ動く」** サイトは、ユーザーに強いストレスを与え、すぐに閉じられてしまいます。

本単元では、現代のフロントエンド開発において必須スキルである **「Webサイトパフォーマンス（表示速度と操作性の最適化）」** の仕組みと計測手法を学び、**実際に重くて遅いサンプルサイト（`performance`）をLighthouseで計測しながら100点満点へ改善していくハンズオン** を行います。

1. **Webサイトパフォーマンスの基礎とブラウザ描画の仕組み**（直帰率・SEO、クリティカル・レンダリング・パス）
2. **Core Web Vitals（コアウェブバイタル）の3大指標**（`LCP`, `INP`, `CLS` の意味と合格基準）
3. **計測ツールの使い方**（PageSpeed Insights, Lighthouse, Chrome DevTools の Networkタブ）
4. **具体的な4大改善アプローチ（ハンズオン Step 1〜6）**
   - ① **ファイルサイズを減らす**（次世代画像 WebP/AVIF・リサイズ・圧縮、GIFの動画化、日本語Webフォントのサブセット化、CSS/JSの軽量化）
   - ② **レイアウトシフト（CLS）をゼロにする**（`width`/`height` 属性、`aspect-ratio`、Webフォント最適化）
   - ③ **レンダリング遅延とメインスレッド負荷をなくす**（`defer`、`@import` 廃止、`fetchpriority="high"` と `loading="lazy"`、CSS背景画像の罠と `preload`、YouTubeのファサード化、`IntersectionObserver`）
   - ④ **サーバー配信とページ遷移を爆速化する**（CDN、Speculation Rules API による「0秒ページ遷移」）

---

## 2-1. ハンズオン用サンプルデータの準備

まずはGoogleドライブから **`performance`** フォルダをダウンロードし、普段の授業用フォルダに配置してVS Codeで開いておきましょう。

[HTML+CSS - Google Drive](https://drive.google.com/drive/folders/1TerVbEHQw_gibRX-d6709S3wUu9QeoBk?usp=sharing)

- **ハンズオン作業用フォルダ**：`performance/starter/`（改善前の重いサイト）
- **完成見本フォルダ**：`performance/completed/`（改善後の高速サイト）

**【見本リンク】**
- [LUMINA EXHIBITION 2026（改善前：starter）](https://takagino.github.io/tri-education/wf1/2nd/markup-advanced/performance/starter/index.html)
- [LUMINA EXHIBITION 2026（改善後：completed）](https://takagino.github.io/tri-education/wf1/2nd/markup-advanced/performance/completed/index.html)

---

## 2-2. Webサイトパフォーマンスとは？

Webサイトパフォーマンスとは、そのサイトがどれだけ **「速く表示され」**、**「快適に操作できるか」** を測る総合的な品質指標です。

単に「データのダウンロードが完了するまでの時間」だけではなく、**人間の目と指が感じる「ユーザー体験（UX）の質」** として以下の3つの側面が重視されます。

| 側面 | ユーザーの体感 | 対応する主な指標 |
| --- | --- | --- |
| **1. 表示速度（Loading）** | ページを開いたとき、主要なコンテンツ（メイン画像や見出し）がどれだけ速く目に飛び込んでくるか。 | **LCP** / FCP |
| **2. 応答性（Interactivity）** | ハンバーガーメニューのタップやボタンのクリックに対して、画面が引っかからず即座に反応するか。 | **INP** / TBT |
| **3. 視覚的安定性（Visual Stability）** | ページを読んでいる最中に、遅れて読み込まれた画像や広告のせいで文字やボタンが「ガタン！」とズレないか。 | **CLS** |

---

## 2-3. パフォーマンスがもたらす重大な影響

「たかが1〜2秒の違い」と侮ってはいけません。Webサイトの表示速度は、サイトの成果（売上・問い合わせ・閲覧数）に直結します。

1. **直帰率（離脱率）の急増：**
   Googleの調査によると、モバイルページの読み込み時間が **1秒から3秒に遅くなるだけで直帰率は32%増加** し、**5秒になると90%増加** します。多くのユーザーは3秒以上待ってくれません。
2. **コンバージョン率（CVR・売上）の低下：**
   ECサイトや予約サイトでは、表示が0.1秒速くなるだけで購入完了率が数%〜10%近く向上するという事例（Amazon、Walmart、Rakutenなど）が多数報告されています。
3. **ブランドイメージと信頼性の毀損：**
   反応が鈍いサイトや、タップしようとした瞬間にレイアウトがズレて誤タップを誘発するサイトは、「管理が行き届いていない」「技術力が低い企業」という悪印象を与えます。
4. **SEO（Google検索順位）への影響：**
   Googleは後述する **「Core Web Vitals」を検索ランキングの評価要因（ページエクスペリエンスシグナル）** として公式に組み込んでいます。同等のコンテンツであれば、速くて快適なサイトが上位に表示されます。

---

## 2-4. ブラウザが画面を表示する仕組み（クリティカル・レンダリング・パス）

パフォーマンス改善のテクニックを丸暗記するのではなく、**「ブラウザがHTMLを受け取ってから画面に絵を描くまでの裏側の手順（Critical Rendering Path）」** を知っておくと、なぜ各対策が必要なのかが一発で理解できるようになります。

```mermaid
flowchart LR
    HTML["1. HTML解析<br>(DOMツリー構築)"] --> RENDER["3. レンダーツリー合成"]
    CSS["2. CSS解析<br>(CSSOMツリー構築)"] --> RENDER
    RENDER --> LAYOUT["4. レイアウト (Reflow)<br>位置とサイズの計算"]
    LAYOUT --> PAINT["5. ペイント (Repaint)<br>色・文字・影の描画"]
    PAINT --> COMP["6. コンポジット (Composite)<br>レイヤーの重ね合わせ"]
```

| ステップ | ブラウザが行っている処理 | パフォーマンスが落ちる原因（ボトルネック） |
| --- | --- | --- |
| **1. DOM構築** | HTMLを上から1行ずつ読み解き、要素の親子関係（DOMツリー）を作る。 | 途中で `defer` のない `<script>` に出会うと、**HTMLの解析がそこで一時停止（ブロック）** してしまう。 |
| **2. CSSOM構築** | CSSファイルを読み込み、どの要素にどのスタイルが当たるか（CSSOM）を作る。 | CSSの解析が終わるまで、ブラウザは画面を一切描画できない（**レンダリングブロック**）。だからCSSは `<head>` のなるべく上に置き、`@import` を使わず並列に読み込む必要がある。 |
| **3. レンダーツリー** | DOMとCSSOMを合体させ、「実際に画面に表示される要素だけ」の設計図を作る（`display: none` は除外される）。 | 不要なHTML要素（過剰な `div` ネスト）や複雑すぎるCSSセレクタが多いと合成に時間がかかる。 |
| **4. レイアウト**<br>（Reflow） | 画面幅に合わせて、すべての要素の「正確な座標（X, Y）と幅・高さ」を計算する。 | 画像に `width`/`height` がないと、画像が届いた瞬間に **「4. レイアウト」のやり直し（再レイアウト＝CLS）** が発生する。 |
| **5. ペイント**<br>（Repaint） | 計算された座標の枠内に、文字や色、画像、影（`box-shadow`）を塗る。 | 巨大な未圧縮画像のデコードや、広範囲の `filter: blur()` などはペイント負荷が高い。 |
| **6. コンポジット**<br>（Composite） | 分割されたレイヤーをGPU（グラフィックス処理装置）で重ね合わせて画面に出力する。 | `transform` と `opacity` だけを使ったアニメーションは、**4（レイアウト）と5（ペイント）を飛ばして6（GPU合成）だけで処理できるため、圧倒的に滑らかで軽い！** |

---

# 3. ページ読込速度を計測・診断する

パフォーマンス改善の鉄則は、**「推測するな、計測せよ（Don't guess, measure.）」** です。
まずは現状のスコアとボトルネック（足を引っ張っている原因）をツールで可視化しましょう。

---

## 3-1. 数値で確認する（総合診断ツール）

**目的：** サイトの「総合得点（0〜100点）」と「どの指標が基準を満たしていないか」を素早く把握する。

### ① PageSpeed Insights（Webツール）
URLを入力するだけで、モバイル版・デスクトップ版それぞれのパフォーマンスを診断できるGoogle公式ツールです（※インターネット上に公開されているサイトが対象）。

- [PageSpeed Insights](https://pagespeed.web.dev/)

### ② Lighthouse（Chrome デベロッパー・ツール内蔵）
PageSpeed Insightsと同じ計測エンジンを、手元のChromeブラウザ内で直接実行できる機能です。**制作中のローカル環境（Live Serverなど）でも計測できる** のが最大の強みです。

1. Chromeで検証ツール（`Cmd + Option + I` / `F12`）を開く。
2. 上部タブから **「Lighthouse」** を選択する。
3. モード「ナビゲーション」、デバイス「モバイル（またはデスクトップ）」、カテゴリ「パフォーマンス」にチェックを入れて **「ページ読み込みを分析」** をクリックする。

<aside>
💡

**【重要】Lighthouseで正確に計測するためのコツ**

Chromeの拡張機能（広告ブロッカーや翻訳ツールなど）が動いていると、拡張機能の処理時間が加算されてスコアが低く出てしまいます。Lighthouseを実行する際は、**「シークレットウィンドウ（ゲストモード）」** で開いて計測するのが鉄則です。

</aside>

---

## 3-2. Core Web Vitals（コアウェブバイタル）と主要指標

Googleが「すべてのWebサイトが満たすべき快適なユーザー体験の基準」として定めている最重要の3指標が **Core Web Vitals（`LCP`, `INP`, `CLS`）** です。

（※2024年3月より、従来の応答性指標だった `FID` に代わって、ページ滞在中のすべての操作応答性を測る **`INP`** が正式なCore Web Vitalsとなりました。）

| 指標 | 名称 | 意味（何を測っているか） | 🟢 良好（Good） | 🔴 要改善（Poor） | 主な悪化原因 |
| --- | --- | --- | --- | --- | --- |
| **LCP**<br>★最重要 | Largest Contentful Paint<br>（最大視覚コンテンツの表示） | ファーストビュー内で **一番大きな要素（メインビジュアル画像や大見出し）** が表示されるまでの時間。 | **2.5秒以内** | 4.0秒超 | ・メイン画像の容量が大きすぎる<br>・メイン画像をCSSの `background-image` で読み込んでいる<br>・メイン画像に誤って `loading="lazy"` を付けている |
| **INP**<br>★最重要 | Interaction to Next Paint<br>（次の描画までのインタラクション） | ユーザーがクリック・タップ・キー入力してから、**画面が次の状態に描画されるまでの応答時間**。 | **200ミリ秒以内** | 500ミリ秒超 | ・JavaScriptの処理が重く、メインスレッドを長時間占有している<br>・`scroll` イベント等で毎フレーム重い処理を実行している |
| **CLS**<br>★最重要 | Cumulative Layout Shift<br>（累積レイアウトシフト） | ページの読み込み中〜閲覧中に、**要素が予期せずガタついて移動した距離の合計スコア**。 | **0.1以下** | 0.25超 | ・`<img>` に `width` / `height` 属性がない<br>・`<iframe>` や広告枠の高さが確保されていない<br>・Webフォント読み込み時の文字サイズ変化 |
| **FCP** | First Contentful Paint<br>（最初のコンテンツ表示） | ページを開いてから、**最初の文字や画像など「何かしら1つ目」** が画面に描かれるまでの時間。 | **1.8秒以内** | 3.0秒超 | ・`<head>` 内のCSSや同期JavaScriptが描画をブロックしている<br>・Webフォントの読み込み待ち（FOIT） |
| **TTFB** | Time to First Byte<br>（最初の1バイト到達時間） | ブラウザがリクエストを送ってから、**サーバーから最初の1バイトのデータが返ってくるまでの時間**。 | **0.8秒以内** | 1.8秒超 | ・レンタルサーバー自体の性能不足<br>・WordPress（PHP/データベース）の動的生成処理が重い<br>・キャッシュやCDNが効いていない |

---

## 3-3. パフォーマンススコア（0〜100点）の内訳指標

Lighthouseの総合スコア（0〜100点）の計算には、上記の `LCP`（配点25%）、`CLS`（配点25%）、`FCP`（配点10%）に加えて、以下の2つのラボ計測指標が使われます。

| 指標 | 名称・配点 | 意味 | 主な原因 |
| --- | --- | --- | --- |
| **TBT** | Total Blocking Time<br>（合計ブロッキング時間 / **配点30%**） | 読み込み中にメインスレッドが50ミリ秒以上フリーズし、**ユーザーの操作を受け付けられなかった合計時間**（※ラボ環境における `INP` の代替指標）。 | ・重すぎるJavaScriptライブラリやアニメーション処理<br>・YouTubeやSNS埋め込みなどのサードパーティ製スクリプトの過剰な読み込み |
| **SI** | Speed Index<br>（スピードインデックス / **配点10%**） | ページを開いてから、**目に見える範囲のコンテンツがどれだけ素早く埋まっていくか** の視覚的な平均速度。 | ・ファーストビュー付近に重い画像やレンダリングブロック要素が集中している |

---

## 3-4. データの読み込み順とファイル容量を調べる（Networkタブ）

**目的：** 「なぜ遅いのか」「どのファイルが犯人なのか」をファイル単位で特定する。

Chromeデベロッパー・ツールの **「Network（ネットワーク）」タブ** を使うと、ページが読み込んでいるすべてのファイル（HTML, CSS, JS, 画像, フォント）の容量と読み込み時間（ウォーターフォール）を精密検査できます。

1. 検証ツールを開き、**「Network」タブ** を選択する。
2. 上部の **「キャッシュを無効化（Disable cache）」** にチェックを入れる（※初回訪問者の状態を再現するため）。
3. その状態で **「スーパーリロード」**（Mac: `Cmd + Shift + R` / Windows: `Ctrl + Shift + R`）を実行する。
4. 一覧の **「Size（サイズ）」** や **「Time（時間）」** の列見出しをクリックして降順ソートし、数百KB〜数MBある巨大な画像・フォントや読み込みの遅いファイルを特定する。
5. 画面最下部のサマリーバーで、ページ全体の **「リクエスト数」「転送サイズ合計（Transferred）」「リソースサイズ合計（Resources）」** を確認する。

---

## 🛠 ハンズオン Step 0：改善前のサイト（`starter/`）を計測してみよう！

実際に改善を始める前に、`performance/starter/index.html` の現状を計測して記録しておきましょう。

1. VS Code で `performance/starter/index.html` を **Live Server** で起動する。
2. ブラウザのURL（`http://127.0.0.1:5500/...`）をコピーし、Chromeの **シークレットウィンドウ（`Cmd + Shift + N`）** を開いて貼り付ける。
3. **Networkタブで確認：**
   - 検証ツールの「Network」タブを開き、「キャッシュを無効化」にチェックを入れて `Cmd + Shift + R`（スーパーリロード）を押す。
   - 👉 `pic_hero.png`（3.5MB）をはじめとする巨大なPNG画像により、**合計容量が「約 12.6 MB〜14 MB」** にも膨れ上がっていることを確認しよう！
4. **Lighthouseタブで計測：**
   - 「Lighthouse」タブ（ナビゲーション / モバイル / パフォーマンス）で **「ページ読み込みを分析」** を実行する。
   - 👉 改善前の総合スコアと、下部に表示される **`INSIGHTS`（インサイト）** および **`DIAGNOSTICS`（診断）** の警告項目を以下の対応表と照らし合わせてみよう！

### 📋 Lighthouse の警告項目とハンズオン解決策の対応早見表

#### ① `INSIGHTS`（インサイト）に表示される項目

| Lighthouse の警告項目（英語 / 日本語） | 原因（`starter` で起きていること） | 解決するステップ |
| --- | --- | --- |
| 🔺 **`Improve image delivery`**<br>（画像配信の改善 — `Est savings of 12,761 KiB`） | 3000px超の未圧縮PNG画像4枚（約12.6MB）とPNGロゴをそのまま配信している。 | **【Step 1-1 & 1-2（4-1）】**<br>画像の一括リサイズ＆**WebP変換**、ロゴの **SVG化** |
| 🔺 **`Render-blocking requests`**<br>（レンダリングを妨げるリクエスト） | `<head>` 内の `<script src="./js/main.js">` に `defer` がなく、さらにCSS内で `@import` を使っている。 | **【Step 4 & Step 6-1（6-1 / 6-5）】**<br>・CSSの `@import` を削除し `<link>` 化（Step 4）<br>・`<script>` に **`defer`** を付与（Step 6-1） |
| 🔺 **`Font display`**<br>（フォント表示） | Google FontsのURLに `&display=swap` がなく、フォント読込完了まで文字描画が待たされている。 | **【Step 7（8-2）】**<br>Google Fontsに **`&display=swap`** と **`preconnect`** を追加 |
| 🔺 **`LCP request discovery`**<br>（LCPリクエストの検出） | ファーストビューのメイン画像（`.hero__img`）に誤って **`loading="lazy"`** が付いており、優先度指定もない。 | **【Step 5（6-2）】**<br>メイン画像の `loading="lazy"` を削除し、**`fetchpriority="high"`** を追加 |
| 🔺 **`Network dependency tree`**<br>（ネットワーク依存関係ツリー） | `HTML` ➔ `style.css` ➔ `@import`（Google Fonts）➔ `フォントファイル` という直列の数珠つなぎ通信が発生している。 | **【Step 4（6-1）】**<br>`style.scss` から `@import` を消し、`<head>` の `<link>` で並列化 |
| 🟧 **`Use efficient cache lifetimes`** / **`Document request latency`** | Googleマップ（外部サーバー）のリソースやローカルLive Serverの仕様による通知。 | **【Step 5（6-2）】**<br>Googleマップの `<iframe>` に **`loading="lazy"`** を追加して初期通信から除外（※本番サーバーのキャッシュは7-1参照） |

#### ② `DIAGNOSTICS`（診断）に表示される項目

| Lighthouse の警告項目（英語 / 日本語） | 原因（`starter` で起きていること） | 解決するステップ |
| --- | --- | --- |
| 🔺 **`Reduce unused CSS`**<br>（使用していないCSSの削減 — `178 KiB`） | Google Fontsで不要な6ウェイト全てを読み込んでいるため未使用の `@font-face` CSSが余っている（＋初回に読み込まれるGoogleマップのCSS）。 | **【Step 5 & Step 7（6-2 / 8-1）】**<br>・Googleマップに **`loading="lazy"`** を付与（Step 5）<br>・フォントを **`wght@400;700` の2ウェイトのみ** に絞る（Step 7） |
| 🔺 **`Minify CSS`**<br>（CSSの最小化 — `18 KiB`） | `style.css` が改行・コメント付きの `expanded` のまま読み込まれている。 | **【Step 2（4-4）】**<br>Live Sass Compilerで **`style.min.css`（`compressed`）** を出力して読み込む |
| 🟧 **`Image elements do not have explicit width and height`**<br>（画像要素に明示的な `width` と `height` が指定されていない） | 5箇所の `<img>` すべてに `width` と `height` 属性がなく、CLS（レイアウトシフト）を起こしている。 | **【Step 3-1（5-1）】**<br>全 `<img>` に **`width` と `height` 属性**（整数値）を記述 |
| 🟧 **`Avoid enormous network payloads`**<br>（巨大なネットワークペイロードの回避 — `14,221 KiB`） | 未圧縮PNG画像4枚（12.6MB）＋6ウェイト分の日本語フォントで総容量が約14MBになっている。 | **【Step 1-1, 1-2 & Step 7（4-1 / 8-1）】**<br>画像のリサイズ＆**WebP化**（Step 1-1〜1-2）とフォントのウェイト削減（Step 7） |
| 🟧 **`Reduce JavaScript execution time`** / **`Minimize main-thread work`** / **`Avoid long main-thread tasks`** | `js/main.js` 内の重い初期化ループ（450msロック）と旧来の `scroll` イベント監視（＋初期読込時のGoogleマップJS）。 | **【Step 5 & Step 6-2（6-2 / 6-6）】**<br>・`main.js` を **`IntersectionObserver`** に変更（Step 6-2）<br>・Googleマップに **`loading="lazy"`** を付与（Step 5） |

#### ③ `PASSED AUDITS`（合格している監査項目 — 自分のブログや進級展作品で警告が出たときの対策）

今回の `starter` では最初から合格（緑丸・白丸）になっていますが、自分のブログ（WordPress）や進級展の作品を計測した際によく警告が出る13項目の意味と対策です。

| 監査項目（英語 / 日本語） | 何をチェックしているか（意味） | 警告が出たときの具体的な改善策 |
| --- | --- | --- |
| 🟢 **`Layout shift culprits`**<br>（レイアウトシフトの原因） | 読み込み中に画面のガタつき（CLS）を引き起こした具体的な犯人要素の特定。 | 指摘された画像に **`width` / `height` 属性** を付けるか、親要素に **`aspect-ratio` / `min-height`** を指定して事前にスペースを確保する（**5章参照**）。 |
| 🟢 **`Optimize DOM size`**<br>（DOMサイズの最適化） | 1ページ内のHTMLタグの総数（目安：1,400個以下）や入れ子（ネスト）の深さ（32階層以下）が過剰でないか。 | 不要なラッパー `<div>` の多重ネストを減らし、CSS Grid等でシンプルなHTML構造にする（**2-4参照**）。 |
| 🟢 **`Duplicated JavaScript`**<br>（重複したJavaScript） | 同じJSライブラリ（例：jQueryのバージョン違いや複数のスライダー系プラグイン）が2重に読み込まれていないか。 | `<head>` や `<footer>` を見直し、重複している `<script>` タグや不要なWordPressプラグインを削除する。 |
| 🟢 **`Forced reflow`**<br>（強制リフロー / 強制同期レイアウト） | JSでスタイルを変更した直後に `offsetWidth` や `getBoundingClientRect()` 等で座標を毎フレーム読み取り、ブラウザに強制的な再レイアウトを強いていないか。 | `scroll` イベントでの座標計算をやめ、**`IntersectionObserver`** に置き換える（**6-6参照**）。 |
| ⚪️ **`INP breakdown`**<br>（INPの内訳） | クリックやタップ操作時に発生した遅延の内訳（入力遅延・処理時間・描画遅延）。 | クリックイベント内で重いループ処理や大量のDOM書き換えを行わないようにする。 |
| 🟢 **`Legacy JavaScript`**<br>（レガシーJavaScript） | モダンブラウザでは標準対応している機能を、古いブラウザ（IE等）向けの巨大な変換コード（Polyfill）付きで配信していないか。 | 古いjQueryプラグインを廃止し、モダンな標準JS（Vanilla JS）や最新版のライブラリに置き換える。 |
| 🟢 **`Modern HTTP`**<br>（最新のHTTP：HTTP/2・HTTP/3） | サーバーが多重化通信に対応した **HTTP/2 または HTTP/3** でファイルを配信しているか。 | GitHub Pages / Cloudflare / モダンなレンタルサーバーを利用していれば自動で合格になる（**7-1参照**）。 |
| 🟢 **`Optimize viewport for mobile`**<br>（モバイル向けビューポートの最適化） | `<meta name="viewport" content="width=device-width, initial-scale=1.0">` が設定されており、タップ遅延が解消されているか。 | `<head>` 内に適切な `viewport` メタタグを記述する（前回講義 **05の3-2参照**）。 |
| 🟢 **`Minify JavaScript`**<br>（JavaScriptの最小化） | JavaScriptファイルの空白・改行・コメントが圧縮（Minify）されているか。 | 外部ライブラリは `.min.js` 版を読み込み、自作の大きなJSファイルはビルドツールやMinifierで圧縮する（**4-4参照**）。 |
| 🟢 **`Reduce unused JavaScript`**<br>（使用していないJavaScriptの削減） | 読み込んでいるのにそのページで一切実行されていないJSコード（赤色領域）が多くないか。 | 使っていないアニメーションライブラリ・SNSウィジェット・不要なWordPressプラグインを削除するか、YouTube埋め込みをファサード化する（**4-4 / 6-4参照**）。 |
| ⚪️ **`User Timing marks and measures`**<br>（User Timingのマークと計測） | 開発者が `performance.mark()` 等で独自計測した区間データの表示欄（情報表示のみ・スコアへの影響なし）。 | 特に対策不要（大規模アプリ開発で独自計測を行う際に使用する項目）。 |
| ⚪️ **`Avoid non-composited animations`**<br>（非合成アニメーションの回避） | CSSアニメーションがGPU合成（コンポジット）されず、`top`, `left`, `width`, `height` 等で毎フレーム再レイアウト・再ペイントを起こしていないか。 | アニメーションさせるプロパティを **`transform`** と **`opacity`** に変更する（**2-4 / 6-6参照**）。 |
| 🟢 **`Page didn't prevent back/forward cache restoration`**<br>（bfcacheの復元を妨げていない） | ブラウザの「戻る・進む」ボタンを押した際、ページを一瞬で復元する **bfcache（バックフォワードキャッシュ）** が有効に機能しているか。 | JSで非推奨の `window.addEventListener("unload", ...)` を使わないようにする（これを書くとbfcacheが無効化されて「戻る」が遅くなる）。 |

---

## 3-5. パフォーマンス改善の4大方針

原因が特定できたら、効果の高い以下の4つのアプローチで順番に改善を進めていきます。

| アプローチ | 改善される主な指標 | 主な施策内容 |
| --- | --- | --- |
| **4. ファイルサイズを減らす** | **LCP** / FCP | 画像のWebP・AVIF・SVG化とリサイズ、GIFの動画化、Webフォント軽量化、CSS/JSのMinify |
| **5. レイアウトシフトを防ぐ** | **CLS** | `<img>` への `width`/`height` 指定、`<iframe>` への `aspect-ratio` 指定、`display=swap` |
| **6. レンダリング遅延・負荷軽減** | **LCP** / **INP** / **TBT** | JSの `defer` 化、CSS `@import` 廃止、`fetchpriority="high"` と `loading="lazy"`、`IntersectionObserver` |
| **7. サーバー配信と遷移の高速化** | **TTFB** / 体感速度 | 高速ホスティング・CDNの活用、Speculation Rules API による0秒ページ遷移 |

---

# 4. ファイルサイズを減らす（最重要：LCP / FCP 改善）

Webページの総データ容量のうち、**約70%〜85%を占めているのは「画像・動画・Webフォント」** です。
まずはここを削減することが、最も少ない労力で劇的な効果を生む最優先事項です。

![#sanpo.JPG](../_backup/2025-lecture/06_Web%E3%82%B5%E3%82%A4%E3%83%88%E3%83%91%E3%83%95%E3%82%A9%E3%83%BC%E3%83%9E%E3%83%B3%E3%82%B9/sanpo.jpg)

---

## 4-1. 画像の最適化（フォーマット選択・リサイズ・圧縮）

画像をWebサイトに載せる際は、**「① 適切なピクセル寸法にリサイズ ➔ ② 最適なフォーマット（WebP / AVIF / SVG）を選択 ➔ ③ 圧縮ツールで軽量化＆不要メタデータ（Exif）削除」** をセットで行います。

| フォーマット | 特徴・得意な画像 | 透過 | アニメーション | 2026年現在の推奨度・用途 |
| --- | --- | --- | --- | --- |
| **WebP** | 写真も透過イラストも高圧縮できるGoogle開発の次世代形式。JPEG比で25〜35%軽量。 | ⭕️ | ⭕️ | **◎ 第一選択（標準）**<br>全モダンブラウザ対応（サポート率98%超）。写真・バナーの基本形式。 |
| **AVIF** | WebPをさらに上回る圧倒的な圧縮率（JPEG比で約50%軽量）を誇る最新形式。 | ⭕️ | ⭕️ | **◎ 最高効率**<br>全主要ブラウザ対応（サポート率94%超）。特にメインビジュアル等の大きな写真に最適。 |
| **SVG** | 座標と数式で描画するベクター形式。どれだけ拡大しても一切ボヤけず、容量も極小。 | ⭕️ | ⭕️ (CSS/JS) | **◎ ロゴ・アイコンの絶対標準**<br>ロゴ、アイコン、単純な図形・イラスト、数文字のデザイン見出しはすべてSVGにする。 |
| **JPG (JPEG)** | フルカラーの写真やグラデーションに向く従来形式。 | ❌ | ❌ | **◯ フォールバック・変換元用**<br>新規制作ではWebP/AVIFへの変換元、または古い環境向けのフォールバックとして使用。 |
| **PNG** | 可逆圧縮でクッキリ表現でき、半透明（アルファチャンネル）に対応。ただし写真に使うと容量が数MBに肥大化する。 | ⭕️ | ❌ (APNGは可) | **△ 限定的**<br>写真への使用は厳禁。SVG化できない複雑な透過画像で、WebPが使えない場合のみ。 |
| **GIF** | 最大256色しか扱えない古い形式。アニメーション用途で使われてきたが、ファイルサイズが異常に重くなる。 | ⭕️ (1bit) | ⭕️ | **❌ 原則非推奨**<br>静止画ならSVG/WebP、アニメーションなら **`<video>`（MP4/WebM）** に置き換える。 |

### 目的別：おすすめの画像変換・圧縮ツール（メタデータ削除も同時に完了します）

カメラやスマホで撮影した画像には「撮影日時」「GPS位置情報」などの不要なメタデータ（Exif情報）が含まれていますが、以下の変換・圧縮ツールを通すことで **メタデータの削除・減色圧縮・フォーマット変換が1ステップで同時に完了** します。用途に合わせて使い分けましょう。

| やりたいこと | おすすめツール | 特徴・メリット |
| --- | --- | --- |
| **🥇 複数枚の画像を一括リサイズ＆<br>WebPに一括変換したい**<br>（一番おすすめ！） | **① [サルワカ道具箱：画像を一括リサイズ](https://saruwakakun.com/tools/image-resize/)**<br>**② [サルワカ道具箱：WebP一括変換](https://saruwakakun.com/tools/png-jpeg-to-webp/)** | インストール不要。①で最大横幅を指定して一括リサイズし、②にまとめてドラッグ＆ドロップするだけで一括WebP変換（ZIPダウンロード）が完了する。 |
| **🥈 元の形式（JPG/PNG/WebP）のまま<br>一括で容量だけ劇的に減らしたい** | **[TinyPNG](https://tinypng.com/)**<br>（または **[あっしゅくま](https://imguma.com/)**） | HTMLの拡張子（`.jpg` / `.png`）を書き換えずに、複数枚まとめて画質を保ったまま50〜80%一括圧縮できる定番Webツール。 |
| **🥉 PCアプリでフォルダごと<br>WebP / AVIF へ一括変換したい** | **[Crushee](https://crushee.app/)**<br>（Mac / Windows 無料アプリ） | 大量の画像をAVIFやWebPへ一括変換・リサイズできるデスクトップアプリ。進級展などの長期制作で自分のPCに入れておくと便利。 |
| **💡 1枚ずつ画質の劣化を<br>目視で比較しながら極限まで削りたい** | **[Squoosh](https://squoosh.app/)**<br>（Google公式Webツール） | 1枚ずつ専用。画面中央のスライダーで「変換前とAVIF/WebPの画質・容量差」をリアルタイムに比較できるため、メインビジュアルの微調整に最適。 |

### 実装方法（`<img>` 単体 または `<picture>` 要素）

2026年現在、**WebPはほぼすべてのブラウザ（98%以上）で完全サポート** されているため、通常の案件では `<picture>` を使わず `<img src="photo.webp">` と直接記述しても実務上問題ありません。

さらに軽量な **AVIF** を優先配信しつつ、非対応環境向けにWebPやJPGへ安全にフォールバックさせたい場合は、前回学んだ `<picture>` 要素を使用します。

```html
<picture>
  <!-- 1. AVIF対応ブラウザには最軽量のAVIFを配信 -->
  <source srcset="./images/pic_hero.avif" type="image/avif">
  <!-- 2. フォールバック兼、WebPの配信と属性定義 -->
  <img src="./images/pic_hero.webp" alt="LUMINA EXHIBITION 2026 メインビジュアル" width="1200" height="640">
</picture>
```

<aside>
⚠️

**【超重要】表示サイズに合わせたリサイズを忘れずに！**

画面上で「横幅 400px（Retina考慮で最大 800px）」でしか表示しないカード画像に、デジカメやスマホで撮影した **「横幅 3000px × 2000px」の元画像をそのまま読み込ませるのは絶対NG** です。フォーマット変換の前に、必ず必要なピクセル寸法（表示サイズの最大2倍程度）にリサイズしましょう。

</aside>

---

## 🛠 ハンズオン Step 1-1：画像を適切なサイズにリサイズ＆WebP変換しよう

`performance/starter/images/` に入っている合計 **12.6MB** の巨大PNG画像を、「① 一括リサイズ ➔ ② WebP一括変換」の2ステップで軽量なデータに作り直します。

1. **画像を一括リサイズする：**
   - **[サルワカ道具箱：画像を一括リサイズ](https://saruwakakun.com/tools/image-resize/)** をブラウザで開く。
   - **メインビジュアル**：「画像の最大幅」に **`1200`** を入力し、`starter/images/pic_hero.png`（3000×1600 / 3.5MB）をドロップして「リサイズする」を押し、ダウンロードする。
   - **展示カード画像3枚**：「画像をクリア」を押した後、「画像の最大幅」に **`600`** を入力し、`pic_exhibit01.png` 〜 `03.png`（2400×1680 / 各約3MB）の3枚をまとめてドロップして「リサイズする」を押し、「すべてダウンロード（ZIP）」で保存・解凍する。
2. **リサイズした4枚をWebPに一括変換する：**
   - **[サルワカ道具箱：WebP一括変換](https://saruwakakun.com/tools/png-jpeg-to-webp/)** をブラウザで開く。
   - 1でリサイズした4枚のPNG画像（`pic_hero.png`, `pic_exhibit01.png` 〜 `03.png`）を一度にまとめてドロップする。
   - 「すべてダウンロード（ZIP）」を押して解凍し、出来上がった4枚のWebP画像（**`pic_hero.webp`**, **`pic_exhibit01.webp` 〜 `03.webp`**）を `starter/images/` フォルダに入れる。

---

## 🛠 ハンズオン Step 1-2：HTMLの画像パスをWebP・SVGに書き換えて通信量を確認しよう（`starter/index.html`）

1. ヘッダーのロゴ画像 `./images/logo.png` を、すでにフォルダ内に入っているSVGファイル **`./images/logo.svg`** に書き換える。
2. メインビジュアルと展示カード3枚の `src` を、それぞれ `.png` から Step 1-1 で作成した **`.webp`** に書き換えて保存する。
3. **Networkタブで確認：**
   - シークレットウィンドウでスーパーリロード（`Cmd + Shift + R`）し、Networkタブの下部を見てみよう。**12.6 MB あった通信量が一気に数十KB（99%以上削減！）** に激減しているはずです！

---

## 4-2. 巨大なGIFアニメを `<video>`（MP4 / WebM）に置き換える

制作現場や進級展作品でよく見かける「数秒間のループアニメーション」に `.gif` を使うと、たった5秒で **5MB〜20MB** もの巨大なファイルになり、ページの読み込みを壊滅的に遅くします。

これを MP4（または WebM）動画に変換し、HTMLの `<video>` タグで貼り付けると、**画質が劇的に向上するにもかかわらず、ファイルサイズは10分の1以下（数百KB）** に激減します。

```html
<!-- ❌ NG：数MB〜十数MBある巨大なGIFアニメーション -->
<img src="./images/demo.gif" alt="操作デモ">

<!-- ⭕️ OK：軽量・高画質な <video> による自動再生ループ（GIFと同じ見た目で容量1/10！） -->
<video src="./movies/demo.mp4" autoplay loop muted playsinline width="800" height="450"></video>
```

- **`autoplay`**：自動再生する
- **`loop`**：繰り返し再生する
- **`muted`**：無音にする（※モダンブラウザでは `muted` がないと自動再生がブロックされます）
- **`playsinline`**：iPhone（iOS Safari）で勝手に全画面プレーヤーが立ち上がるのを防ぎ、ページ内で再生させる

---

## 4-3. CSS・JavaScriptの軽量化（Minifyと不要コードの削除）

### ① VS Code「Live Sass Compiler」で自動Minify（`.min.css` 同時出力）する
私たちがコードを読みやすくするために書いている「改行」「インデント（空白）」「コメント」は、ブラウザがページを描画する上では不要です。
Live Sass Compiler の設定（`settings.json`）に **`compressed`（`.min.css`）** の設定を追加すると、コンパイル時に通常の読みやすい `style.css` と同時に、空白やコメントが除去された軽量な **`style.min.css`** も自動出力されるようになります。

```json
// VS Code の settings.json
"liveSassCompile.settings.formats": [
  {
    "format": "expanded",
    "extensionName": ".css",
    "savePath": "~/../css"
  },
  {
    "format": "compressed", // expandedからcompressedに変更すると自動Minifyされる
    "extensionName": ".min.css",
    "savePath": "~/../css"
  }
]
```

### ② 未使用のCSS・JS（デッドコード）を見つけて削除する
- たった1つの簡単な動きのためだけに読み込んでいる巨大なJavaScriptライブラリや、使われなくなったCSSルールを見直します。
- Chrome検証ツールのコマンドパレット（`Cmd + Shift + P`）から **`Show Coverage`（カバレッジを表示）** を開いてリロードすると、**「読み込まれたCSS/JSのうち、現在のページで実際に使われていないコードの割合（赤色バー）」** を一目で特定できます。
- 参考記事：[そのCSS、もっと簡潔に書けるかも - Qiita](https://qiita.com/hibikikudo/items/99f70793628ad3568b78)

---

## 🛠 ハンズオン Step 2：Live Sass Compiler で `.min.css` を出力して読み込もう！

1. VS Code の設定（`settings.json`）を開き、`liveSassCompile.settings.formats` に上記の **`"format": "compressed"`（`"extensionName": ".min.css"`）** のブロックを追加して保存する。
2. `performance/starter/sass/style.scss` を開いて **Watch Sass** を起動し、上書き保存（`Cmd + S`）する。
3. `performance/starter/css/` フォルダ内に、新しく **`style.min.css`**（改行やコメントが取り除かれて1行に圧縮されたファイル）が生成されたことを確認する。
4. `performance/starter/index.html` の `<head>` 内で読み込んでいるCSSを `./css/style.css` から **`./css/style.min.css`** に書き換えよう！（※以降のハンズオン中はそのまま `Watch Sass` を動かしておきましょう）

---

# 5. レイアウトシフト（CLS）をゼロにする

ページを読んでいる最中に、後から読み込まれた画像やフォントによって画面が「ガタン！」とズレる現象（レイアウトシフト）を防ぎ、**CLSスコア 0.1以下（理想は 0.000）** を目指します。

鉄則は、**「後から読み込まれる要素のために、あらかじめ正確な縦横スペースを確保しておくこと」** です。

---

## 5-1. 画像によるレイアウトシフトを防ぐ（最重要）

`<img>` タグにサイズ指定がないと、ブラウザは画像データのダウンロードが完了するまで「高さ 0px」として扱います。そして画像が届いた瞬間に突然場所を押し広げるため、下の文章がガタンと押し下げられてしまいます。

**対策：すべての `<img>` タグに `width` と `height` 属性を必ず記述する。**

```html
<!-- ❌ NG：画像が読み込まれるまで高さが分からず、レイアウトシフト（CLS）を起こす -->
<img src="./images/pic_hero.webp" alt="メインビジュアル">

<!-- ⭕️ OK：ブラウザが読み込み前に「1200:640」のアスペクト比を認識して場所を確保する！ -->
<img src="./images/pic_hero.webp" alt="メインビジュアル" width="1200" height="640">
```

<aside>
💡

**レスポンシブCSS（`max-width: 100%; height: auto;`）と併用して大丈夫？**

**まったく問題ありません（むしろ併用が必須です）！**
現在のモダンブラウザは、HTMLの `width="1200" height="640"` を見ると、それを「固定ピクセル」としてではなく **「縦横比（アスペクト比）のヒント」** として賢く計算します。
そのため、CSS側に `img { max-width: 100%; height: auto; }` が書いてあれば、スマホ画面でも横幅100%にフィットした上で、最初から正確な高さの空き枠を確保してくれます。

- `width` / `height` 属性には **単位（`px`）や `%` は付けず、整数値のみ** を記述します。

</aside>

### `width` / `height` に設定する数値の考え方（3パターン）

「比率さえ合っていれば `width="16" height="9"` でもいいの？」と思うかもしれませんが、それはNGです。
ブラウザはこの属性を **「アスペクト比」と同時に「CSSで幅を指定していないときのデフォルト表示サイズ」** としても扱うため、`16` と書くと本当に16pxの豆粒サイズで表示されてしまうことがあります。

基本的には **「デザインカンプ上の表示サイズ（1xのピクセル数）」** を基準に、以下の3パターンで記述します。

| パターン | 画像ファイルの実際の寸法 | HTMLに書く `width` / `height` の値 | 考え方のポイント |
| --- | --- | --- | --- |
| **① 通常の画像**<br>（等倍書き出し） | `600px × 420px` | **`width="600" height="420"`** | 画像の実寸＝カンプの表示サイズなので、そのままの数値を記述する。 |
| **② Retina対応画像**<br>（2倍 `@2x` で書き出したロゴや写真） | `400px × 72px`<br>（カンプ上は 200×36） | **`width="200" height="36"`**<br>（※半分の1xサイズを書く） | 実寸の `400` を書くと、CSSで幅を固定していないロゴやアイコンが2倍に巨大化してしまうため、**カンプ上の本来の表示サイズ（1x）** を書く（比率は同じなのでCLSも防げる）。 |
| **③ `<picture>` でPC/SPで縦横比が変わる場合** | PC用: `1200×520`<br>SP用: `680×560` | `<source>` と `<img>` の**両方にそれぞれのサイズ**を書く（下記コード参照） | 現在のHTML仕様では **`<source>` タグにも `width` / `height` 属性を指定可能**。PCとSPで異なる縦横比の空き枠をそれぞれ正確に確保できる。 |

```html
<!-- ③ <picture> でPCとSPで縦横比（アスペクト比）が異なる場合のベストプラクティス -->
<picture class="hero__image">
  <source media="(width >= 700px)" srcset="./images/pic_hero_pc.webp" width="1200" height="520">
  <source srcset="./images/pic_hero_sp.webp" width="680" height="560">
  <img src="./images/pic_hero_pc.webp" alt="メインビジュアル" width="1200" height="520">
</picture>
```

---

## 🛠 ハンズオン Step 3-1：すべての `<img>` に `width` と `height` を追加しよう（`starter/index.html`）

1. `performance/starter/index.html` を開き、5箇所の `<img>` タグすべてに `width` と `height` 属性を追加して保存する。
   - ヘッダーのロゴ（`logo.svg`）：**`width="180" height="32"`**
   - メインビジュアル（`pic_hero.webp`）：**`width="1200" height="640"`**
   - 展示カード画像3枚（`pic_exhibit01.webp` 〜 `03.webp`）：**`width="600" height="420"`**

---

## 5-2. 動画やマップ（`<iframe>`）やカード画像の枠を `aspect-ratio` で確保する

GoogleマップやYouTubeの埋め込み `<iframe>`、あるいはCMS（WordPress等）でユーザーが様々なサイズの画像を投稿するサムネイル枠では、CSSの **`aspect-ratio` プロパティ** を使ってあらかじめ比率を固定します。

```html
<div class="access__map">
  <iframe
    src="https://www.google.com/maps/embed?pb=..."
    title="会場アクセスマップ"
    width="600"
    height="338"
    style="border:0;"
    allowfullscreen=""
    loading="lazy"
    referrerpolicy="no-referrer-when-downgrade"
  ></iframe>
</div>
```

```scss
.access__map {
  width: 100%;
  aspect-ratio: 16 / 9; // 読み込み前から「16:9」のスペースをピタッと確保！

  iframe {
    width: 100%;
    height: 100%;
  }
}
```

---

## 🛠 ハンズオン Step 3-2：Googleマップの枠を `aspect-ratio` で事前確保しよう（`starter/sass/style.scss`）

1. `performance/starter/sass/style.scss` の下部にある `.access` 内の `&__map` を以下のように修正して保存する。
   ```scss
   &__map {
     width: 100%;
     aspect-ratio: 16 / 9; // ← 追加！
     border-radius: rem(12);
     overflow: hidden;
     border: 1px solid $color-border;

     iframe {
       width: 100%;
       height: 100%; // ← rem(320) から 100% に変更！
     }
   }
   ```

---

# 6. レンダリング遅延とメインスレッド負荷をなくす（LCP / INP / TBT 改善）

ブラウザがHTMLを上から順番に読み込んで画面を描画する際、重いJavaScriptや画面外の画像が邪魔をして描画が止まってしまう現象（レンダリングブロック）や、操作時のカクつき（INP悪化）を解消します。

---

## 6-1. CSSの読み込み位置と `@import` の禁止

CSSの読み込みが遅れると、スタイルが当たっていないHTMLが一瞬表示されたり（FOUC）、CSSOMの構築待ちによってファーストビューの描画が止まります。

1. **`<link rel="stylesheet">` は `<head>` のなるべく上部に配置する。**
2. **CSSファイル内で `@import url("...");` は絶対に使わない。**

```css
/* ❌ NG：CSSファイルの中で @import を使う（直列読み込みになり表示が遅れる） */
@import url("https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@100;300;400;500;700;900");
```

`@import` を使うと、ブラウザは「① HTMLを読む ➔ ② メインCSSをダウンロードする ➔ ③ その中に書かれた `@import` を見つけてから初めて別のCSSやフォントをダウンロードしに行く」という **数珠つなぎ（直列）の待ち時間** が発生します。
複数のSCSSファイルをまとめる際は Sass の **`@use`** を使い、外部CSSやWebフォントは必ずHTMLの **`<head>` 内の `<link>` タグ** で並列に読み込ませましょう。

---

## 🛠 ハンズオン Step 4：CSSの `@import` を廃止しよう！

1. `performance/starter/sass/style.scss` の7行目にある以下の `@import` を**削除**して保存する。
   ```scss
   // ❌ この1行を削除！
   @import url("https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@100;300;400;500;700;900");
   ```
   （※ Google Fonts の最適な `<link>` 読み込み設定は、**8. Webフォントの最適化とセルフホスティング（Step 7）** で追加します）

---

## 6-2. 画像の読み込み優先度を制御する（`loading="lazy"` と `fetchpriority="high"`）

ページを開いた瞬間に、画面のはるか下（フッター付近など）にある何十枚もの画像を同時に読み込もうとすると、通信帯域が奪われ、一番最初に見せたいメインビジュアル（LCP）の表示が遅くなります。

ここでの2026年現在のベストプラクティスは、**「ファーストビューの画像」と「スクロールしないと見えない画像」で属性を明確に使い分けること** です。

```html
<!-- ① ファーストビューのメインビジュアル（LCP要素） -->
<!-- ❗️ loading="lazy" は絶対につけない！ fetchpriority="high" で最優先ダウンロードさせる -->
<img
  class="hero__img"
  src="./images/pic_hero.webp"
  alt="LUMINA EXHIBITION 2026 メインビジュアル"
  width="1200"
  height="640"
  fetchpriority="high"
>

<!-- ② スクロールしないと見えない2画面目以降の画像やGoogleマップ -->
<!-- ⭕️ loading="lazy" と decoding="async" で遅延読み込みさせる -->
<img
  src="./images/pic_exhibit01.webp"
  alt="01 / PRISM HORIZON"
  width="600"
  height="420"
  loading="lazy"
  decoding="async"
>
```

| 配置場所 | 推奨する属性 | 理由 |
| --- | --- | --- |
| **ファーストビューの画像**<br>（特にメインビジュアル＝LCP要素） | **`fetchpriority="high"`**<br>（※`loading="lazy"` は**厳禁**） | ブラウザに「この画像がページの主役（LCP）なので最優先でダウンロードして！」と伝え、LCPを劇的に短縮する。 |
| **スクロール下の画像・`<iframe>`**<br>（2画面目以降・YouTube・Googleマップ） | **`loading="lazy"`**<br>**`decoding="async"`** | ユーザーが近くまでスクロールしてくるまで読み込みを後回しにし、初回表示の通信量とメインスレッド負荷を大幅に減らす。 |

<aside>
⚠️

**【初心者が最もやりがちなミス】LCP画像への `loading="lazy"` 付与**

「画像は全部 `loading="lazy"` にすれば速くなる！」と勘違いして、**一番上のメインビジュアルにまで `loading="lazy"` を付けてしまうミス** が非常に多く見られます。
これをやると、ブラウザは「画面レイアウトの計算がすべて終わるまでメイン画像の読み込みを開始しない」ため、**LCPスコアが大幅に悪化し、PageSpeed Insightsで赤点（警告）になります。** ファーストビューの画像には絶対に `loading="lazy"` を付けないでください。

</aside>

---

## 🛠 ハンズオン Step 5：`fetchpriority="high"` と `loading="lazy"` を正しく設定しよう！

`performance/starter/index.html` を開いて、画像の読み込み優先度を修正しましょう。

1. **メインビジュアル（`.hero__img`）：**
   - 誤って付いている **`loading="lazy"` を削除** し、代わりに **`fetchpriority="high"`** を追加する。
2. **展示カード3枚の画像（`.card__pic img`）：**
   - 3枚すべてに **`loading="lazy" decoding="async"`** を追加する。
3. **会場アクセスのGoogleマップ（`.access__map iframe`）：**
   - `<iframe>` タグに **`loading="lazy"`** を追加する。

---

## 6-3. メインビジュアルをCSSの `background-image` にする罠と `rel="preload"`

進級展の作品などで、ファーストビューの大きなメインビジュアルの上に文字を重ねたいとき、CSSの **`background-image: url(...)`** を使って実装していませんか？

実は、**LCP（メインビジュアル）にCSSの `background-image` を使うと、表示速度が大きく遅れます。**
なぜなら、ブラウザは「① HTMLを読む ➔ ② CSSファイルをダウンロードする ➔ ③ CSSを解析してDOMと照合する」という手順を踏むまで、**背景画像の存在に気づくことすらできない** ためです。

### 解決策A（推奨）：HTMLの `<img>`（または `<picture>`）＋ `object-fit: cover` で実装する
HTML内に `<img fetchpriority="high">` として記述しておけば、ブラウザはHTMLを開いた0.01秒後にすぐ画像のダウンロードを開始できます。文字を重ねたい場合は、CSS Gridの同一セル重ね合わせや `position: absolute;` を使います。

```scss
// <img> を使いつつ、背景画像のように領域いっぱいに敷き詰めるモダン実装
.hero {
  position: relative;
  min-height: 100dvh;
  display: grid;
  place-items: center;

  &__bg {
    position: absolute;
    inset: 0; // top: 0; right: 0; bottom: 0; left: 0; の省略記法
    width: 100%;
    height: 100%;
    object-fit: cover; // アスペクト比を保ったまま背景のようにトリミング
    z-index: -1;
  }
}
```

### 解決策B：どうしても `background-image` を使う場合は `<link rel="preload">` で先読みさせる
設計上の都合でどうしてもCSSの背景画像にする場合は、HTMLの `<head>` 内に **`rel="preload"`（プリロード：強制先読み）** を記述し、CSSの解析を待たずに最優先で画像をダウンロードさせます。

```html
<head>
  <!-- CSSの解析を待たず、HTMLを開いた瞬間にメイン背景画像を最優先で先読みさせる！ -->
  <link rel="preload" as="image" href="./images/bg_hero.webp" fetchpriority="high">
  <link rel="stylesheet" href="./css/style.css">
</head>
```

---

## 6-4. YouTube・SNS埋め込みの重さを解消する「ファサード（Facade）パターン」

ページ内にYouTube動画やInstagram・X（旧Twitter）の埋め込みコードをそのまま2〜3個貼り付けると、たとえユーザーが再生ボタンを押さなくても、裏側で **数MBにおよぶ大量の外部JavaScriptプレイヤーが強制的に読み込まれ、TBT（ブロッキング時間）が悪化してスコアが30〜40点急落** します。

### 対策：最初は「軽い画像（ダミーの看板＝Facade）」だけを表示する
最初は「軽量なサムネイル画像＋再生ボタンアイコン」だけを表示しておき、**ユーザーがクリックした瞬間に初めて本物の `<iframe>` を生成して再生する** 手法を **「ファサード（Facade＝建物の正面外観）パターン」** と呼びます。

GoogleのChrome開発チームも推奨している軽量Webコンポーネント **`lite-youtube-embed`** を使えば、通常の `<iframe>` と比べて **読み込み速度が約90%以上高速化** されます。

- [paulirish/lite-youtube-embed（GitHub）](https://github.com/paulirish/lite-youtube-embed)

```html
<!-- lite-youtube-embed の読み込み（わずか数KB） -->
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/lite-youtube-embed@0.3.3/src/lite-yt-embed.min.css">
<script src="https://cdn.jsdelivr.net/npm/lite-youtube-embed@0.3.3/src/lite-yt-embed.min.js" defer></script>

<!-- 使い方：videoid にYouTubeのIDを指定するだけ！クリックされるまで重いJSを一切読み込まない -->
<lite-youtube videoid="ここにYouTubeのID" playlabel="紹介動画を再生"></lite-youtube>
```

---

## 6-5. JavaScriptの読み込みを最適化する（`defer` / `type="module"`）

デフォルトの `<script src="main.js"></script>` は、ブラウザがその行に到達した瞬間、**HTMLの解析と画面の描画を完全にストップ（フリーズ）** させ、JSファイルのダウンロードと実行が終わるまで待ち続けます。これがファーストビューの表示を遅らせる最大の原因です。

**対策：`<head>` 内に書く `<script>` タグには、必ず `defer` 属性（または `type="module"`）を付ける。**

```html
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>LUMINA EXHIBITION 2026</title>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/destyle.css/destyle.min.css">
  <link rel="stylesheet" href="./css/style.css">
  <!-- ⭕️ defer を付けることで、HTMLの描画を一切止めずに裏で読み込み、HTML解析完了後に実行される！ -->
  <script src="./js/main.js" defer></script>
</head>
```

| 記述方法 | HTML解析（画面描画）への影響 | 実行されるタイミング | 主な用途 |
| --- | --- | --- | --- |
| `<script src="...">`<br>（属性なし） | ❌ **HTML解析を一時停止してブロックする** | ダウンロード完了直後 | **原則非推奨**（昔の書き方） |
| **`<script src="..." defer>`** | ⭕️ **止めない**（裏で並行ダウンロード） | **HTMLの解析がすべて完了した直後**（記述順を保証） | **◎ 通常のJSファイルの標準** |
| **`<script type="module" src="...">`** | ⭕️ **止めない**（自動的に `defer` と同じ挙動になる） | **HTMLの解析がすべて完了した直後** | **◎ モダンJS（ES Modules）の標準** |
| `<script src="..." async>` | △ ダウンロード中は止めないが、完了した瞬間にHTML解析を割り込み停止して実行する | ダウンロードが終わった順（順序保証なし） | Google Analytics等の独立した外部計測タグのみ |

---

## 🛠 ハンズオン Step 6-1：`<script>` に `defer` を追加しよう（`starter/index.html`）

1. `performance/starter/index.html` を開き、`<head>` 内にある `<script src="./js/main.js"></script>` を **`<script src="./js/main.js" defer></script>`** に変更して保存する。
2. これにより、HTMLの解析・描画をブロックせずに裏でJavaScriptを読み込めるようになります。

---

## 6-6. スクロール演出とアニメーションの軽量化（INP / TBT 対策）

進級展の作品でよく実装する「スクロールしたら要素がフワッと現れる演出」やホバーアニメーションも、書き方を間違えるとスマホで画面がカクつく原因になります。

### ① `scroll` イベントの監視をやめ、`IntersectionObserver` を使う
昔のコードのように `window.addEventListener("scroll", ...)` でスクロールするたびに各要素の座標（`getBoundingClientRect()`）を計算させると、1秒間に何十回も重い処理が走り、メインスレッドが詰まって `INP` が悪化します。

現在は、**「要素が画面内（ビューポート）に交差した瞬間だけ1回だけ通知してくれる」ブラウザ標準API `IntersectionObserver`** を使うのが鉄則です。

```javascript
// ⭕️ モダンで超軽量なスクロール出現検知（IntersectionObserver）
const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target); // 1回表示したら監視を解除してメモリを節約！
    }
  });
});

document.querySelectorAll(".fade-in").forEach((el) => observer.observe(el));
```

### ② アニメーションは `transform` と `opacity` で実装する
2-4（クリティカル・レンダリング・パス）で学んだ通り、`width`, `height`, `top`, `left`, `margin` をアニメーションさせると、毎フレーム「レイアウトの再計算（Reflow）」が発生して画面がカクつきます。
移動や拡大縮小は **`transform: translate() / scale()`**、フェード表示は **`opacity`** を使うことで、GPU合成のみで滑らかに動作します。

```scss
// ⭕️ GPU合成だけで動く超軽量なフェードイン演出
.fade-in {
  opacity: 0;
  transform: translateY(24px); // top や margin-top ではなく transform を使う！
  transition: opacity 0.6s ease, transform 0.6s ease;

  &.is-visible {
    opacity: 1;
    transform: translateY(0);
  }
}
```

### ③ 長大なページの描画をスキップする `content-visibility: auto`
縦に非常に長いLP（ランディングページ）やブログ記事において、画面外のセクションに `content-visibility: auto;` を指定すると、ブラウザはそのセクションが画面に近づくまで **レンダリング（描画計算）自体をスキップ** し、初期表示速度を大幅に高速化できます。

```scss
// 画面下部の重いセクションの描画計算をスキップするモダンCSS
.lower-section {
  content-visibility: auto;
  contain-intrinsic-size: auto 600px; // スキップ中の仮の高さ（スクロールバーのガタつき防止）
}
```

---

## 🛠 ハンズオン Step 6-2：スクロール演出を軽量化（`IntersectionObserver` & GPU合成）して最終計測しよう！

いよいよ最後の仕上げです！メインスレッドの負荷をなくし、TBT（合計ブロッキング時間）を `0ms` に改善しましょう。

1. **`IntersectionObserver` に切り替え（`starter/js/main.js`）：**
   - `starter/js/main.js` を開き、前半の「❌ 改善前のコード」を削除し、後半の **「⭕️ 改善後のコード（`IntersectionObserver`）」のコメント（`/*` と `*/`）を外して保存** する。
2. **アニメーションをGPU合成に切り替え（`starter/sass/style.scss`）：**
   - `.fade-in` のスタイルを、`top: 24px` から **`transform: translateY(24px)`** に書き換えて保存する。
   ```scss
   .fade-in {
     opacity: 0;
     transform: translateY(24px);
     transition: opacity 0.6s ease, transform 0.6s ease;

     &.is-visible {
       opacity: 1;
       transform: translateY(0);
     }
   }
   ```
3. **🎉 最終計測（After計測）：**
   - シークレットウィンドウの **Lighthouse** で再度「ページ読み込みを分析」を実行しよう！
   - `LCP`, `TBT`, `CLS` の数値が大きく改善され、パフォーマンススコアが **90〜100点（緑色の合格ライン）** に到達したことを確認してください！

### 💡 改善後も残るLighthouseの項目について（気にしなくてOKな項目と発展対策）

Step 6-2 まで完了しても、Lighthouseの `INSIGHTS` 欄にいくつか項目が残ることがあります。**スコアが90点以上（緑）になっていれば実務上まったく問題ありません** が、「なぜ残っているのか」を把握しておきましょう。

#### ① 構造上・ローカル環境上「気にしなくてOK」な項目

| 項目 | なぜ消えないのか（理由） |
| --- | --- |
| 🟧 **`Use efficient cache lifetimes`** / **`Document request latency`** | VS Code の **Live Server（開発用サーバー）はブラウザキャッシュや圧縮配信（Gzip/Brotli）を行わない** ため、ローカル環境で計測する限り必ず表示されます。GitHub Pages や本番レンタルサーバーに公開すれば解消します。 |
| ⚪️ **`LCP breakdown`** / **`3rd parties`** | 警告（減点）ではなく、**単なる「内訳レポート（情報表示）」** です。白丸（グレー）の項目はエラーではないため消す対象ではありません。 |

#### ② さらに手を加えれば消せる「上級者向け」の項目

| 項目 | 原因と、さらに削りたい場合の発展対策 |
| --- | --- |
| 🔺 **`Render-blocking requests`**<br>（CSSのレンダリングブロック） | `<head>` 内の **CSS3本（`destyle.min.css`、Google Fonts、`style.min.css`）** が「画面描画前に読み込まれる必須CSS」として検出されています。<br>・`destyle.min.css` をCDNから読まず、自分のSCSSに統合してCSSを1本に減らす。<br>・Google Fontsの `<link>` を非同期化する（`media="print" onload="this.media='all'"`）か、OS標準フォントのみにする。 |
| 🔺 **`Network dependency tree`** | `HTML` ➔ `Google FontsのCSS` ➔ `実際のフォントファイル(.woff2)` という2段階の通信ツリーが残っているため表示されます。Webフォントを使わずOS標準フォントのみにすると消えます。 |
| 🟧 **`Improve image delivery`**<br>（約 11 KiB 程度の微細な提案） | スマホの画面幅（約360〜412px）に対して、`600px` 幅のカード画像などが「表示サイズより少し大きい」と判定されています（わずか十数KB程度のため、実務上は無視して問題ありません）。 |

---

# 7. サーバー配信とページ遷移の高速化（TTFB / 体感速度 改善）

## 7-1. 高速なホスティングとCDN（コンテンツ・デリバリー・ネットワーク）の活用

どれほどHTML・CSS・画像を完璧に軽量化しても、データを送り出すサーバー自体が遅ければ表示は速くなりません。

- **モダンなホスティングの活用：** 静的サイト（HTML/CSS/JS）であれば、**GitHub Pages、Cloudflare Pages、Vercel、Netlify** などを利用すると、世界中に配置されたエッジサーバー（CDN）からユーザーに最も近い拠点経由で超高速に配信され、ブラウザキャッシュも自動で最適化されます。
- **WordPress等のレンタルサーバー：** 動的サイトを運用する場合は、最新の通信規格（HTTP/3）とサーバーサイドキャッシュ機能が充実した高速なサーバーを選定し、必要に応じてキャッシュプラグインを導入します。
  - 参考：[CDNとは | CDNの仕組みとメリット | Cloudflare](https://www.cloudflare.com/ja-jp/learning/cdn/what-is-a-cdn/)
  - 参考：[WordPress高速化プラグインの速度ランキング | マニュオン](https://wp-search.org/ja/blog/wordpress-plugin-speed-ranking/)

<aside>
💡

**豆知識：HTTP/2・HTTP/3 の「多重化通信」により、無理なファイル結合は不要に！**

昔のWeb制作（HTTP/1.1時代）では同時接続数が制限されていたため、「リクエスト（ファイル）の数を1つでも減らすために、複数のアイコンを1枚の画像に繋ぎ合わせる（CSSスプライト）」といった工夫が必要でした。
しかし現在のサーバーは、1度の接続で何十個ものファイルを同時に並列ダウンロードできる **HTTP/2・HTTP/3** に標準対応しているため、リクエスト数を過度に気にする必要はなくなっています。

</aside>

---

## 7-2. 【2026年の最新標準】Speculation Rules API による「0秒ページ遷移」

最後に、自分のブログや複数ページ構成の進級展作品の **体感速度を劇的に別次元へ引き上げる最新のWeb標準技術「Speculation Rules API（投機的ルールAPI）」** を紹介します。

通常、Webサイトは「ユーザーがリンクをクリックしてから」次のページの読み込みを始めます。
しかし、以下の `<script type="speculationrules">` をHTMLの `<head>` 内（または `</body>` 直前）に数行貼り付けるだけで、**「ユーザーがリンクにマウスカーソルを乗せた（またはスマホでタッチし始めた）瞬間、裏側で次のページを先回りして事前描画（prerender）する」** ようになります！

結果として、ユーザーがクリックを終えた瞬間にはすでに次のページの描画が完了しており、**待ち時間 0.0秒（一瞬）でページが切り替わります。**

```html
<!-- 複数ページあるサイトの <head> 内または </body> 直前に貼り付けるだけ！ -->
<script type="speculationrules">
  {
    "prerender": [
      {
        "where": {
          "href_matches": "/*"
        },
        "eagerness": "moderate"
      }
    ]
  }
</script>
```

- **`"href_matches": "/*"`**：同じサイト内のすべてのページリンクを対象にする。
- **`"eagerness": "moderate"`**：ユーザーがリンクに200ミリ秒ホバーした（またはポインターダウンした）タイミングで、無駄な通信を抑えつつ賢く事前描画を開始する推奨設定。

---

# 8. Webフォントの最適化とセルフホスティング

進級展やポートフォリオ制作で、画像と並んでパフォーマンスの大きなボトルネックになりやすいのが **Webフォント** です。ここでは「容量の削減」「表示遅延・ガタつき（CLS）の防止」「セルフホスティング（`.woff2`）」をまとめて整理します。

---

## 8-1. 日本語Webフォントの容量肥大化を防ぐ（進級展で最頻出の減点原因！）

デザインにこだわるあまり **Google Fonts で日本語フォントを2〜3種類（ゴシック＋明朝＋手書き風など）、さらに太さ（ウェイト）を何種類も読み込んでしまい、フォントだけで 5MB〜10MB の通信が発生してスコアが赤点になるケース** が非常に多く見られます。

アルファベット（英数字）が数十文字しかない欧文フォント（約20KB）に対し、日本語フォントは漢字・ひらがな・カタカナを数千文字収録しているため、**1ウェイトあたり数MB** と桁違いに重いことを必ず意識しましょう。

### ① 「本文はOS標準フォント」＋「見出しだけWebフォント」のハイブリッド設計
長文の本文（`<p>`）には、ダウンロード不要（0バイト）で一瞬で表示されるOS標準フォント（ヒラギノ角ゴ / 游ゴシック）を指定し、デザインの印象を決める **セクション見出し（`h1`, `h2`）や欧文サブタイトルにだけWebフォントを適用する** のがプロの定石です。

### ② 数文字だけのキャッチコピーやロゴは「SVG（アウトライン化）」にする
「ファーストビューのメインコピー15文字だけ特殊な明朝体やデザイン書体を使いたい」という場合、その15文字のために数MBのフォントファイルを丸ごと読み込むのは大きな無駄です。FigmaやIllustratorで文字をアウトライン化して **SVG画像（数KB）** として書き出せば、通信量を99%削減できます。

### ③ Google Fonts の `text=` パラメータで必要な文字だけを抽出（サブセット化）する
もし「見出しで使う特定の文字だけ」をGoogle Fontsで読み込みたい場合、URLの末尾に **`&text=使いたい文字列`** を追加すると、Googleのサーバーがその文字だけを含んだ超軽量なフォントファイル（数KB）を動的に生成して返してくれます！

```html
<!-- 「LUMINA」と「光と音が交差する、未体験のイマーシブ空間へ。」の文字だけを抽出してダウンロード（容量90%以上削減！） -->
<link
  href="https://fonts.googleapis.com/css2?family=Shippori+Mincho:wght@700&display=swap&text=LUMINA光と音が交差する、未体験のイマーシブ空間へ。"
  rel="stylesheet"
>
```

### ④ 読み込む太さ（ウェイト）を最大2種類までに絞る
Google Fontsの選択画面で `100, 300, 400, 500, 700, 900` と片っ端からチェックを入れるのは厳禁です。実際にCSSで指定する **`400`（標準）と `700`（太字）の2つだけ** に絞りましょう。

---

## 8-2. Webフォントによるレイアウトシフト（FOIT / FOUT）を防ぐ

対策をせずにWebフォントを読み込むと、以下の2つの問題を引き起こします。

- **FOIT（Flash of Invisible Text）：** フォントのダウンロードが終わるまで数秒間、**画面の文字が真っ白で何も表示されない**（FCP / LCP の大幅悪化）。
- **FOUT（Flash of Unstyled Text）によるCLS：** 最初にシステムフォントが表示され、Webフォントに切り替わった瞬間に文字幅や行間が変わってレイアウトがガタつく。

### 対策：`preconnect`（事前接続）と `display=swap` を必ず指定する

Google Fontsを使用する場合は、`<head>` 内に **`rel="preconnect"`**（フォントサーバーへのDNS・TLS接続準備を先回りして行う指定）と、URL末尾の **`&display=swap`**（読み込み中はシステムフォントを即座に表示し、完了後に差し替える指定）をセットで記述します。

```html
<!-- Google Fonts の最適な読み込みコード -->
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@400;700&display=swap" rel="stylesheet">
```

---

## 🛠 ハンズオン Step 7：Webフォントを最適化して読み込もう！（`starter/index.html`）

1. `performance/starter/index.html` の `<head>` 内（`destyle.min.css` のすぐ上）に、事前接続（`preconnect`）と使う2ウェイト（`400;700`）＋ `display=swap` に絞った以下の3行を追加する。
   ```html
   <link rel="preconnect" href="https://fonts.googleapis.com">
   <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
   <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@400;700&display=swap" rel="stylesheet">
   ```
2. シークレットウィンドウの **Lighthouse** で再度計測し、`Font display` などのフォント関連の警告が解消されていることを確認しよう！

---

## 8-3. 日本語サイトの `font-family` ベストプラクティス

結局どう書けばよいか迷ったときは、サイトの目的に応じて以下の2パターンのどちらかを選べば間違いありません。

### パターン①：システムフォントのみを使う場合（パフォーマンス最優先・通信量0バイト）
読み物サイト・コーポレートサイト・ブログなど、**表示速度やLighthouseスコアを最優先したい場合** の鉄板指定です。外部通信が発生せず、FOIT/FOUT（文字のちらつき・ガタつき）も完全にゼロになります。

```css
body {
  font-family: "Helvetica Neue", Arial, "Hiragino Kaku Gothic ProN", "Hiragino Sans", Meiryo, sans-serif;
}
```

- **ポイント：**
  - 欧文（`"Helvetica Neue"`, `Arial`）を先に書くことで、英数字はスマートな欧文フォント、日本語は各OS標準の美しいゴシック体（Mac/iOSはヒラギノ、Windowsはメイリオ）が選ばれます。
  - `"ヒラギノ角ゴ ProN"` のように日本語で書くと文字コード違いで認識されないことがあるため、**必ず英語表記** で指定します。
  - Windows の游ゴシック（`Yu Gothic`）は環境によって標準の太さ（400）が細くかすれて見える問題があるため、迷ったら `Meiryo` にしておくのが安全です。

### パターン②：`Noto Sans JP`（Webフォント）を使う場合（OS間のデザイン統一優先）
進級展作品やブランドサイトなど、**Windows と Mac どちらで見ても同じ書体・同じ雰囲気に揃えたい場合** の最適化セットです。

```html
<!-- HTML（<head> 内）：preconnect と 2ウェイト（400;700）＋ display=swap を必ずセットで記述 -->
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@400;700&display=swap" rel="stylesheet">
```

```css
/* CSS：先頭に "Noto Sans JP" を置き、後ろにシステムフォント（フォールバック）を並べる */
body {
  font-family: "Noto Sans JP", "Hiragino Sans", "Hiragino Kaku Gothic ProN", Meiryo, sans-serif;
}
```

- **ポイント：**
  - `display=swap` によって読み込み完了まで一時的に代替フォントが表示されるため、後ろにも同じゴシック系のシステムフォントを並べておくと切り替え時の違和感が最小限になります。
  - 見出し（`h1`, `h2`）やキャッチコピーだけ特別なWebフォントにしたい場合は、**`body` にはパターン①（システムフォント）** を指定し、見出しクラスにだけ個別の `font-family` を上書きする「ハイブリッド設計」が最も軽量でおすすめです。

---

## 8-4. 【発展】Google Fonts をセルフホスティングする（`.ttf` → `.woff2` 変換と `@font-face`）

Google Fonts に外部通信せず、自分のサーバーにフォントファイルを置いて `@font-face` で読み込む方法です。フォーマットは最も圧縮率の高い **`.woff2`** を使用し、**`font-display: swap;`** を必ず追加します。

```scss
// 通常（400）の定義
@font-face {
  font-family: "MyWebFont";
  src: url("../fonts/myfont-regular.woff2") format("woff2");
  font-weight: 400; // normal と同じ
  font-style: normal;
  font-display: swap; // 読み込み完了まで代替フォントを即座に表示する
}

// 太字（700 / bold）の定義：font-family名は同じにして、font-weight と src を変える！
@font-face {
  font-family: "MyWebFont";
  src: url("../fonts/myfont-bold.woff2") format("woff2");
  font-weight: 700; // bold と同じ（font-weight: bold; を指定した箇所に適用される）
  font-style: normal;
  font-display: swap;
}

// 使うときは同じ font-family を指定し、太字にしたい箇所に font-weight: bold;（または 700）を書く
body {
  font-family: "MyWebFont", sans-serif;
}

h1,
strong {
  font-weight: bold; // → 自動的に myfont-bold.woff2 が使われる
}
```

※ 太字用の `@font-face` を用意せずに `font-weight: bold;` を使うと、ブラウザが通常のフォントを無理やり太らせる（疑似ボールド）ため文字が潰れたり滲んだりします。使うウェイト分だけ `.woff2` を用意して `font-weight` を分けて定義しましょう。（※ バリアブルフォントを使う場合は `font-weight: 100 900;` のように範囲指定できます）

### Q. Google Fonts の `.ttf` を `.woff2` に変換して使うのは合法？
**はい、合法です。** Google Fonts で公開されているフォントはすべてオープンソースライセンス（主に **SIL Open Font License 1.1**、一部 Apache 2.0 など）で提供されており、**商用利用・Webサイトへのセルフホスティング・`.woff2` への形式変換は許可されています。**

ただし、以下の2点には注意しましょう：
1. **ライセンスファイル（`OFL.txt` 等）の保持**：ダウンロードしたZIPに含まれる `OFL.txt`（著作権・ライセンス表記）を削除せず、フォントフォルダ内などに残しておきます（※フォント単体の販売は禁止）。念のため各フォントページの「License」タブも確認してください。
2. **日本語フォントの容量に注意**：日本語フォント（`Noto Sans JP` など）は文字数が非常に多く、`.ttf` をそのまま `.woff2` に変換しても数MBと重くなります。**欧文フォント（数十KB）はこの手順でそのまま軽量化できますが、日本語フォントをセルフホスティングする場合は不要な文字を削る「サブセット化」が必須**です。

### 手順：Google Fonts から `.ttf` をダウンロードして `.woff2` に変換・読み込みする
1. **フォントをダウンロードする**：[Google Fonts](https://fonts.google.com/) で使いたいフォントを選び、右上の「Get font」→「Download all」からZIPをダウンロード・解凍し、使いたいウェイト（例：`...-Regular.ttf`）を取り出す。
2. **オンラインツールで `.woff2` に変換する**：[CloudConvert（TTF to WOFF2）](https://cloudconvert.com/ttf-to-woff2) などの変換サイトに `.ttf` ファイルをアップロードし、形式を **WOFF2** にして変換・ダウンロードする。
   - ※ 日本語フォントをサブセット化したい場合は「サブセットフォントメーカー」等のツールや、[google-webfonts-helper](https://gwfh.mranftl.com/fonts)（最初から `.woff2` と `@font-face` 用CSSをセットで取得可能）も便利です。
3. **プロジェクトに配置して `@font-face` で読み込む**：変換した `.woff2`（と `OFL.txt`）を `fonts/` フォルダに置き、上記の `@font-face` を記述したうえで `font-family: "MyWebFont", sans-serif;` を指定する。

- **【より高度な対策】** [Self-HostなGoogle Fontsを使ってPageSpeedに怒られないようにする](https://tm23forest.com/contents/selfhosted-googlewebfonts-psi-okoraren)

---

# 9. パフォーマンス改善チェックリスト

自分のサイトを高速化する際、以下の項目を上から順番にチェックして潰していきましょう。

- [ ] **【計測】** シークレットウィンドウの Lighthouse（または PageSpeed Insights）で改善前のスコアと `LCP`, `INP`, `CLS` を記録したか？
- [ ] **【画像最適化】** 表示サイズに合わせてリサイズし、写真は **WebP（またはAVIF）**、ロゴ・アイコン・数文字の装飾見出しは **SVG** に変換・圧縮したか？
- [ ] **【動画化】** 容量の重いアニメーションGIFを `<video autoplay loop muted playsinline>`（MP4/WebM）に置き換えたか？
- [ ] **【Webフォント】** 日本語Webフォントを読み込みすぎていないか？ `preconnect` と `display=swap` を指定し、不要な太さ（ウェイト）の削除や `text=` によるサブセット化を行ったか？
- [ ] **【CLS対策】** すべての `<img>` タグに **`width` と `height` 属性**（単位なしの整数）が記述されているか？
- [ ] **【CLS対策】** GoogleマップやYouTubeなどの `<iframe>` 枠に CSS の **`aspect-ratio`** で高さを確保しているか？
- [ ] **【LCP対策】** ファーストビューのメイン画像には `loading="lazy"` を付けず、**`fetchpriority="high"`** を指定したか？（CSS背景画像なら `rel="preload"` を指定したか？）
- [ ] **【遅延読込】** 2画面目以降の画像や `<iframe>` には **`loading="lazy"`** を指定したか？（YouTubeが複数ある場合は `lite-youtube-embed` 等のファサード化を検討したか？）
- [ ] **【JS・演出】** `<head>` 内の `<script>` には **`defer`** を付け、スクロール検知は **`IntersectionObserver`**、アニメーションは **`transform` / `opacity`** で実装しているか？
- [ ] **【CSS・遷移】** CSSファイル内で `@import` を使わず Live Sass Compiler で圧縮（`compressed`）出力し、複数ページサイトでは `speculationrules` による先読みを導入したか？

---

# 10. 実践課題

**サイトのデザインやレイアウトが崩れないよう気をつけながら、「自分のブログ」や「進級展の作品」をできる限り高速化させてください。**

### 実践の進め方
1. **現状の計測（Before）：**
   PageSpeed Insights または Chrome の Lighthouse（シークレットウィンドウ）で現在のサイトを計測し、モバイル・デスクトップのスコアとボトルネック項目を確認する。
2. **改善の実施：**
   今日のハンズオン（Step 1〜7）と「9. パフォーマンス改善チェックリスト」に沿って、画像のWebP/AVIF化・リサイズ・圧縮、Webフォントの整理、`width`/`height` 属性の付与、`loading="lazy"` と `fetchpriority="high"` の適切な設定、JavaScriptの `defer` 化、Speculation Rules API の導入などを1つずつ適用する。
3. **再計測と検証（After）：**
   改善後に再度 Lighthouse で計測し、表示崩れがないか、LCP・INP・CLS・総合スコアがどれだけ向上したかを確認する。
