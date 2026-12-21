// =================================================================
//  10_GSAPによるアニメーション ハンズオン（starter）
// =================================================================

// TODO [4-2]: ScrollTrigger プラグインを GSAP に登録しよう（gsap.registerPlugin(ScrollTrigger);）


// =================================================================
//  6章: Timeline によるファーストビュー（Hero）登場演出
// =================================================================
const playHeroIntro = () => {
  // TODO [6-2]: gsap.timeline() を使って、.hero__bg → .hero__label → .hero__title → .hero__lead → .hero__actions を順番に登場させよう

};

// TODO [9-1]: gsap.matchMedia() の "(prefers-reduced-motion: no-preference)" を使って、視差効果を減らす設定がオフのときだけ playHeroIntro() を自動実行しよう


document.querySelector("#js-replay-hero").addEventListener("click", () => {
  playHeroIntro();
});

// =================================================================
//  4章: 基本の3メソッド（to / from / fromTo）
// =================================================================
document.querySelector("#js-play-basic").addEventListener("click", () => {
  if (typeof gsap === "undefined") return;
  gsap.set([".box-to", ".box-from", ".box-fromto"], { clearProps: "all" });

  // TODO [4-3 ①]: gsap.to() で .box-to を右へ 140px、不透明度 0.5 に動かそう


  // TODO [4-3 ②]: gsap.from() で .box-from を下 30px・不透明度 0 の状態から本来の位置へ戻そう


  // TODO [4-3 ③]: gsap.fromTo() で .box-fromto を { scale: 0.4, opacity: 0 } から { scale: 1, opacity: 1 } へ動かそう

});

document.querySelector("#js-reset-basic").addEventListener("click", () => {
  if (typeof gsap === "undefined") return;
  gsap.set([".box-to", ".box-from", ".box-fromto"], { clearProps: "all" });
});

// =================================================================
//  5章: イージング（ease）と時間差演出（stagger）
// =================================================================
// 5-1. ease 比較
document.querySelector("#js-play-ease").addEventListener("click", () => {
  if (typeof gsap === "undefined") return;
  const lane = document.querySelector(".ease-track__lane");
  const moveX = lane.clientWidth - 48;

  gsap.set(".ease-ball", { x: 0 });

  // TODO [5-1]: .ease-ball--power（"power3.out"）、.ease-ball--back（"back.out(1.7)"）、.ease-ball--none（"none"）を x: moveX まで 1.2秒で動かそう

});

// 5-2 ① stagger（先頭から順番に 0.12秒ずつズラす）
document.querySelector("#js-play-stagger").addEventListener("click", () => {
  // TODO [5-2 ①]: gsap.from() と stagger: 0.12 を使って .stagger-card を順番に登場させよう

});

// 5-2 ② stagger オブジェクト指定（中央から外側へ）
document.querySelector("#js-play-center").addEventListener("click", () => {
  // TODO [5-2 ②]: stagger: { each: 0.08, from: "center" } を使って .gallery__item を中央から広げよう

});

// =================================================================
//  7章: ScrollTrigger の基礎（スクロール発火）
// =================================================================
// TODO [7-1 & 7-2]: .about__body が画面の上から80%（start: "top 80%"）に入ったら下からフェードインさせよう


// TODO [7-3]: ScrollTrigger.create() と toggleClass を使って、.hero を抜けたら .header に "is-scrolled" クラスを付け外ししよう


// TODO [7-4]: gsap.utils.toArray(".js-fade-in").forEach(...) を使って、複数のカードをそれぞれの位置で発火させよう


// =================================================================
//  8章: ScrollTrigger の応用（scrub / パララックス / pin / matchMedia）
// =================================================================
// TODO [8-1]: scrub: true と ease: "none" を使って、ページ全体のスクロールに合わせて .progress-bar の scaleX を 1 まで伸ばそう


// TODO [8-2]: gsap.timeline({ scrollTrigger: { scrub: true } }) と "<"（同時進行）を使って、
// .parallax__sky / .parallax__moon / .parallax__back / .parallax__front の4層を異なる移動量で動かそう


// TODO [8-3 & 8-4]: gsap.matchMedia() を使い、PC幅（700px以上）のときだけ .story を pin: true で固定して3枚のカードを順番に登場させ、.responsive-card の動きを PC / スマホで出し分けよう

