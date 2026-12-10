// 赤外線距離センサー：信号線を A7 に接続
void setup() {
  Serial.begin(9600);
}

void loop() {
  int sensorValue = analogRead(A7);
  Serial.println(sensorValue);
  delay(50);
}
