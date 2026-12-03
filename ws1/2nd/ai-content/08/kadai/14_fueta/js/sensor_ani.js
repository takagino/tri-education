let onigiriNextJumpAt = 0;
let onigiriJumpInProgress = false;

function updateOnigiriAnimation() {
    const v = Sensor.value; // 0=遠い、1=近い
    const grounded = onigiri.colliding(floor);
    let justJumped = false;

    // ジャンプ中は着地するまでジャンプアニメを続ける
    if (onigiriJumpInProgress) {
        if (grounded && onigiri.vel.y >= 0) {
            onigiriJumpInProgress = false;
        } else {
            onigiri.vel.x = 0;
            onigiri.changeAni('jump');
            return 'ジャンプ中';
        }
    }

    if (v >= 0.85) {
        // 近い：ジャンプ
        if (grounded && millis() >= onigiriNextJumpAt) {
            onigiri.vel.y = -6;
            onigiriNextJumpAt = millis() + 650;
            onigiriJumpInProgress = true;
            justJumped = true;
        }

        onigiri.vel.x = 0;
        onigiri.changeAni(!grounded || justJumped ? 'jump' : 'stand');
        return '近い：ジャンプ';
    }

    if (v > 0.4) {
        // 中くらい：ころころ
        onigiri.vel.x = 0;
        onigiri.changeAni('roll');
        onigiri.ani.offset.y = 15;
        return '中くらい：ころころ';
    }

    // 遠い：待機
    onigiri.vel.x = 0;
    onigiri.changeAni(grounded ? 'stand' : 'jump');
    return '遠い：待機';
}