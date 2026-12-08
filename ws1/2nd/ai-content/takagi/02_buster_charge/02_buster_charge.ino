/**
 * 02_buster_charge.ino
 * =================================================================
 * 【機能】
 * ダンボール製バズーカに仕込んだ3軸加速度センサー（ADXL335）の
 * X・Y・Z軸のアナログ値を読み取り、"x,y,z\n" の形式でPCへ送信します。
 *
 * 【配線（ADXL335）】
 * - VCC ── Arduino 3.3V（※ 5Vではなく3.3V推奨）
 * - GND ── Arduino GND
 * - X   ── Arduino A0
 * - Y   ── Arduino A1
 * - Z   ── Arduino A2
 * =================================================================
 */

const int PIN_X = A0;
const int PIN_Y = A1;
const int PIN_Z = A2;

void setup() {
  Serial.begin(9600);
}

void loop() {
  int x = analogRead(PIN_X);
  int y = analogRead(PIN_Y);
  int z = analogRead(PIN_Z);

  Serial.print(x);
  Serial.print(",");
  Serial.print(y);
  Serial.print(",");
  Serial.println(z);

  delay(30);
}
