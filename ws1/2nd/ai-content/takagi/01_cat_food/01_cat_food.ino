/**
 * 01_cat_food.ino
 * =================================================================
 * 【機能】
 * 左右2つの箱に入れた距離センサー（A0, A1）の値を読み取り、
 * "左の値,右の値\n" の形式でPCへ送信します。
 *
 * 【配線】
 * - 左の距離センサー出力 ── Arduino A0
 * - 右の距離センサー出力 ── Arduino A1
 * - 各センサーの VCC / GND ── Arduino 5V / GND
 * =================================================================
 */

const int PIN_SENSOR_LEFT  = A0;
const int PIN_SENSOR_RIGHT = A1;

void setup() {
  Serial.begin(9600);
}

void loop() {
  int leftVal  = analogRead(PIN_SENSOR_LEFT);
  int rightVal = analogRead(PIN_SENSOR_RIGHT);

  Serial.print(leftVal);
  Serial.print(",");
  Serial.println(rightVal);

  delay(50);
}
