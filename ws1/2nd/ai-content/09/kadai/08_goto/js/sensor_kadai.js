// 距離でアニメーションの段を切り替える。値の取得には授業の js/sensor.js を使います。
let sensorMessage = 'CキーでArduinoに接続してください';

const SensorGuide = {
  stage: 'far',
  candidate: 'far',
  candidateSince: 0,
  wasConnected: false,
  connecting: false,
  animationStartedAt: 0
};

async function connectSensor() {
  if (Sensor.isConnected || SensorGuide.connecting) return;
  SensorGuide.connecting = true;
  sensorMessage = 'Arduinoのシリアルポートを選んでください';
  try {
    // connect() は接続中、センサーの読み取りを続けます。
    await Sensor.connect();
  } finally {
    SensorGuide.connecting = false;
    Sensor.isConnected = false;
    sensorMessage = '未接続：CキーでArduinoに接続してください';
  }
}

function updateSensorGuide() {
  if (!Sensor.isConnected) {
    if (SensorGuide.wasConnected) {
      SensorGuide.stage = 'far';
      SensorGuide.candidate = 'far';
      SensorGuide.animationStartedAt = millis();
    }
    SensorGuide.wasConnected = false;
    return;
  }
  if (!SensorGuide.wasConnected) {
    SensorGuide.wasConnected = true;
    SensorGuide.stage = 'far';
    SensorGuide.candidate = 'far';
    SensorGuide.candidateSince = millis();
    SensorGuide.animationStartedAt = millis();
  }

  Sensor.update();
  const next = getDistanceStage(Sensor.value, SensorGuide.stage);
  if (next !== SensorGuide.candidate) {
    SensorGuide.candidate = next;
    SensorGuide.candidateSince = millis();
  }
  // 手の揺れで段がちらつかないよう、350ms同じ段階が続いたら確定。
  if (next !== SensorGuide.stage && millis() - SensorGuide.candidateSince >= 350) {
    SensorGuide.stage = next;
    SensorGuide.animationStartedAt = millis();
  }
}

function getDistanceStage(value, current) {
  // 近づく境界は0.25と0.70。離れる境界は少しずらして誤反応を防ぐ。
  if (current === 'near' && value >= 0.64) return 'near';
  if (value >= 0.70) return 'near';
  if (current !== 'far' && value >= 0.19) return 'mid';
  if (value >= 0.25) return 'mid';
  return 'far';
}

