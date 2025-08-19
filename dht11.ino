#include <WiFi.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>
#include "DHT.h"

// Wi-Fi
#define WIFI_SSID "wifi ismi"
#define WIFI_PASSWORD "wifi sifresi"

// Supabase bağlantısı 
String SUPABASE_URL = "**"; // Proje url i + tablo ismi
String SUPABASE_API_KEY = "***";  // API Key
#define DHTPIN 4
#define DHTTYPE DHT11
DHT dht(DHTPIN, DHTTYPE);

void setup() {
  Serial.begin(115200);
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  Serial.print("WiFi baglaniyor...");
  while (WiFi.status() != WL_CONNECTED) {
    Serial.print(".");
    delay(500);
  }
  Serial.println(" Baglandi!");
  dht.begin();
}

void loop() {
  float temperature = dht.readTemperature();
  float humidity = dht.readHumidity();

  if (isnan(temperature) || isnan(humidity)) {
    Serial.println("DHT11 okuma hatasi!");
    delay(3000);
    return;
  }

  // JSON verisi
  StaticJsonDocument<200> doc;
  doc["temperature"] = temperature;
  doc["humidity"] = humidity;

  String jsonString;
  serializeJson(doc, jsonString);

  if (WiFi.status() == WL_CONNECTED) {
    HTTPClient http;
    http.begin(SUPABASE_URL);
    http.addHeader("Content-Type", "application/json");
    http.addHeader("apikey", SUPABASE_API_KEY);
    http.addHeader("Authorization", "Bearer " + SUPABASE_API_KEY);

    int httpResponseCode = http.POST(jsonString);

    if (httpResponseCode > 0) {
      Serial.printf("Veri gonderildi! HTTP Kod: %d\n", httpResponseCode);
    } else {
      Serial.printf("HTTP hata: %s\n", http.errorToString(httpResponseCode).c_str());
    }

    http.end();
  }

  delay(3000);
}
