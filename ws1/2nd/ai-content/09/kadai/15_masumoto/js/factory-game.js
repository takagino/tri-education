// 時間・目標範囲・成功判定を一か所で管理する。
class FactoryGame {
    constructor(onEvent = () => {}, random = Math.random, now = () => performance.now()) {
        this.onEvent = onEvent;
        this.random = random;
        this.now = now;
        this.timeLimit = 30;
        this.holdDuration = 0.85;
        this.reset();
    }
    reset() {
        this.phase = 'idle';
        this.made = 0;
        this.mistakes = 0;
        this.hold = this.over = this.release = this.resultTime = 0;
        this.wasSuccess = false;
        this.goal = 5;
        this.remaining = this.timeLimit;
        this.deadline = null;
        this.targetMin = 0.56;
        this.targetMax = 0.72;
        this.previousTarget = null;
    }
    get targetCenter() { return (this.targetMin + this.targetMax) / 2; }
    get overLimit() { return Math.min(0.94, this.targetMax + 0.12); }
    pickTarget() {
        // 範囲の幅は一定。前の位置から十分離れた候補の中でランダムに選ぶ。
        const candidates = Array.from({ length: 41 }, (_, i) => (34 + i) / 100)
            .filter(center => this.previousTarget === null || Math.abs(center - this.previousTarget) >= 0.179);
        const index = Math.min(candidates.length - 1, Math.max(0, Math.floor(this.random() * candidates.length)));
        const center = candidates[index];
        this.targetMin = center - 0.08;
        this.targetMax = center + 0.08;
        this.previousTarget = center;
    }
    start() {
        this.reset();
        this.pickTarget();
        this.deadline = this.now() + this.timeLimit * 1000;
        this.phase = 'release';
        this.onEvent('start');
    }
    finish(success) {
        this.wasSuccess = success;
        if (success) this.made++;
        else this.mistakes++;
        // 最後の1枚が時間内に焼けた時点で時計を止める。
        if (this.made >= this.goal) this.deadline = null;
        this.phase = 'result';
        this.resultTime = 0;
        this.onEvent(success ? 'success' : 'squash');
    }
    update(dt, pressure, hasInput = true) {
        dt = Math.max(0, Math.min(dt, 0.1));
        pressure = Math.max(0, Math.min(pressure, 1));
        if (['idle', 'complete', 'timeup'].includes(this.phase)) return;
        // 実時間から計算するので、低fpsやタブの切り替えで制限時間が伸びない。
        if (this.deadline !== null) {
            this.remaining = Math.max(0, (this.deadline - this.now()) / 1000);
            if (this.remaining <= 0) {
                this.phase = 'timeup';
                this.hold = this.over = this.release = 0;
                this.deadline = null;
                this.onEvent('timeup');
                return;
            }
        }
        if (this.phase === 'result') {
            this.resultTime += dt;
            if (this.resultTime >= 1.8) {
                this.hold = this.over = this.release = 0;
                if (this.made >= this.goal) {
                    this.phase = 'complete';
                    this.onEvent('complete');
                } else {
                    this.pickTarget();
                    this.phase = 'release';
                    this.onEvent('release');
                }
            }
            return;
        }
        if (!hasInput) {
            this.hold = this.over = this.release = 0;
            return;
        }
        if (this.phase === 'release') {
            this.release = pressure < 0.16 ? this.release + dt : 0;
            if (this.release >= 0.25) {
                this.phase = 'pressing';
                this.onEvent('ready');
            }
            return;
        }
        this.over = pressure > this.overLimit ? this.over + dt : 0;
        this.hold = pressure >= this.targetMin && pressure <= this.targetMax ? this.hold + dt : 0;
        if (this.over >= 0.22) this.finish(false);
        else if (this.hold >= this.holdDuration) this.finish(true);
    }
}
if (typeof module !== 'undefined') module.exports = FactoryGame;
