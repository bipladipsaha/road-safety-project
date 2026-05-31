/*
  ==========================================================
  RoadRaksha AI - Final Hardware Code
  Smart Helmet AutoSOS & Golden Hour Emergency Dispatch System
  ==========================================================

  Features:
  1. Helmet worn detection
  2. Alcohol detection using MQ-3
  3. Ignition lock simulation using relay
  4. Crash/fall detection using MPU6050
  5. 3-second AutoSOS for critical crash
  6. 10-second cancel timer for medium crash
  7. Manual SOS button
  8. Cancel false alert button
  9. GPS location using Neo-6M
  10. GSM SMS using SIM800L/SIM900A
  11. Optional WiFi dashboard update
  12. Optional OLED display
  13. Buzzer alert patterns
  14. Serial demo commands

  IMPORTANT SAFETY NOTE:
  This is for hackathon prototype/demo only.
  Do NOT connect relay directly to a real vehicle ignition.
  Use LED, bulb, or small DC motor to simulate ignition.
*/

#include <Wire.h>
#include <WiFi.h>
#include <HTTPClient.h>
#include <TinyGPSPlus.h>
#include <Adafruit_MPU6050.h>
#include <Adafruit_Sensor.h>

// ===============================
// OPTIONAL OLED
// ===============================

#define USE_OLED 1

#if USE_OLED
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
#endif

// ===============================
// WIFI CONFIGURATION
// ===============================

#define ENABLE_WIFI_DASHBOARD false

const char* WIFI_SSID = "YOUR_WIFI_NAME";
const char* WIFI_PASSWORD = "YOUR_WIFI_PASSWORD";

// Change this when your dashboard backend is ready
String DASHBOARD_API_URL = "http://your-server.com/api/sos";

// ===============================
// RIDER / HELMET CONFIGURATION
// ===============================

String HELMET_ID = "RR-001";
String RIDER_NAME = "Demo Rider";
String VEHICLE_TYPE = "Two Wheeler";

String EMERGENCY_PHONE_1 = "+91XXXXXXXXXX";
String EMERGENCY_PHONE_2 = "+91XXXXXXXXXX";

// Emergency Medical Profile
String BLOOD_GROUP = "B+";
String ALLERGY = "Penicillin";
String EXISTING_DISEASE = "Asthma";
String CURRENT_MEDICINE = "Inhaler";
String MEDICAL_NOTE = "Asthma patient. Keep inhaler support ready.";

// Demo fallback location
float DEFAULT_LATITUDE = 22.5726;
float DEFAULT_LONGITUDE = 88.3639;

// ===============================
// PIN CONFIGURATION
// ===============================

#define MQ3_PIN 34
#define HELMET_SENSOR_PIN 27
#define RELAY_PIN 26
#define BUZZER_PIN 25
#define SOS_BUTTON_PIN 32
#define CANCEL_BUTTON_PIN 33

#define GPS_RX_PIN 16
#define GPS_TX_PIN 17

#define GSM_RX_PIN 4
#define GSM_TX_PIN 2

// ===============================
// SENSOR LOGIC CONFIGURATION
// ===============================

// If using limit switch with INPUT_PULLUP:
// pressed = LOW, not pressed = HIGH
#define HELMET_ACTIVE_LOW true

// Relay active logic
// Many relay modules are active LOW. If your relay works opposite, change this.
#define RELAY_ACTIVE_HIGH true

// MQ-3 threshold must be calibrated by serial monitor
int ALCOHOL_THRESHOLD = 1800;

// Crash thresholds
float LOW_IMPACT_THRESHOLD = 18.0;       // m/s^2
float HIGH_IMPACT_THRESHOLD = 28.0;      // m/s^2
float FALL_TILT_THRESHOLD = 55.0;        // degrees
float GYRO_STILL_THRESHOLD = 0.35;       // rad/s approx
float ACCEL_STABLE_THRESHOLD = 1.2;      // m/s^2 difference

// Timing
unsigned long CRITICAL_SOS_DELAY = 3000;     // 3 sec
unsigned long MEDIUM_SOS_DELAY = 10000;      // 10 sec
unsigned long NO_MOVEMENT_TIME = 3000;       // 3 sec
unsigned long STATUS_PRINT_INTERVAL = 1000;

// ===============================
// OBJECTS
// ===============================

TinyGPSPlus gps;
HardwareSerial gpsSerial(2);
HardwareSerial gsmSerial(1);
Adafruit_MPU6050 mpu;

#if USE_OLED
#define SCREEN_WIDTH 128
#define SCREEN_HEIGHT 64
#define OLED_RESET -1
Adafruit_SSD1306 display(SCREEN_WIDTH, SCREEN_HEIGHT, &Wire, OLED_RESET);
bool oledAvailable = false;
#endif

// ===============================
// SYSTEM STATE
// ===============================

enum AlertState {
  READY,
  MEDIUM_COUNTDOWN,
  CRITICAL_COUNTDOWN,
  SOS_SENT,
  SOS_CANCELLED
};

AlertState alertState = READY;

bool helmetWorn = false;
bool alcoholSafe = false;
bool deviceConnected = true;
bool ignitionUnlocked = false;

bool gpsFixAvailable = false;
bool fallDetected = false;
bool noMovementDetected = false;
bool sosAlreadySent = false;

String crashSeverity = "None";
String caseStatus = "Ready";

float currentLatitude = 22.5726;
float currentLongitude = 88.3639;

float lastAccelMagnitude = 9.8;
unsigned long stillStartTime = 0;
bool stillTimerRunning = false;

unsigned long countdownStartTime = 0;
unsigned long lastStatusPrint = 0;
unsigned long lastButtonAction = 0;
unsigned long debounceDelay = 300;

// ===============================
// SETUP
// ===============================

void setup() {
  Serial.begin(115200);
  delay(1000);

  Serial.println();
  Serial.println("==========================================");
  Serial.println("RoadRaksha AI - Final Helmet System");
  Serial.println("==========================================");

  pinMode(MQ3_PIN, INPUT);
  pinMode(HELMET_SENSOR_PIN, INPUT_PULLUP);

  pinMode(RELAY_PIN, OUTPUT);
  pinMode(BUZZER_PIN, OUTPUT);

  pinMode(SOS_BUTTON_PIN, INPUT_PULLUP);
  pinMode(CANCEL_BUTTON_PIN, INPUT_PULLUP);

  setRelay(false);
  digitalWrite(BUZZER_PIN, LOW);

  Wire.begin(21, 22);

  initMPU6050();
  initGPS();
  initGSM();

#if USE_OLED
  initOLED();
#endif

#if ENABLE_WIFI_DASHBOARD
  connectWiFi();
#endif

  currentLatitude = DEFAULT_LATITUDE;
  currentLongitude = DEFAULT_LONGITUDE;

  beepStartup();

  Serial.println("System Ready.");
  Serial.println("Serial demo commands:");
  Serial.println("critical | medium | minor | sos | cancel | reset | status");
}

// ===============================
// MAIN LOOP
// ===============================

void loop() {
  readGPS();
  readHelmetStatus();
  readAlcoholLevel();
  updateIgnitionLock();

  handleButtons();
  handleSerialCommands();

  readMPU6050AndDetectCrash();
  handleCountdownState();

#if USE_OLED
  updateOLED();
#endif

  printStatusEverySecond();

  delay(50);
}

// ===============================
// INITIALIZATION FUNCTIONS
// ===============================

void initMPU6050() {
  Serial.println("Initializing MPU6050...");

  if (!mpu.begin()) {
    Serial.println("ERROR: MPU6050 not found. Check wiring.");
    while (true) {
      beepError();
      delay(1000);
    }
  }

  mpu.setAccelerometerRange(MPU6050_RANGE_8_G);
  mpu.setGyroRange(MPU6050_RANGE_500_DEG);
  mpu.setFilterBandwidth(MPU6050_BAND_21_HZ);

  Serial.println("MPU6050 initialized successfully.");
}

void initGPS() {
  gpsSerial.begin(9600, SERIAL_8N1, GPS_RX_PIN, GPS_TX_PIN);
  Serial.println("GPS serial started.");
}

void initGSM() {
  gsmSerial.begin(9600, SERIAL_8N1, GSM_RX_PIN, GSM_TX_PIN);
  delay(1000);

  Serial.println("Initializing GSM module...");

  gsmSerial.println("AT");
  delay(500);
  gsmSerial.println("AT+CMGF=1");
  delay(500);

  Serial.println("GSM initialized.");
}

#if USE_OLED
void initOLED() {
  Serial.println("Initializing OLED...");

  if (display.begin(SSD1306_SWITCHCAPVCC, 0x3C)) {
    oledAvailable = true;
    display.clearDisplay();
    display.setTextColor(SSD1306_WHITE);
    display.setTextSize(1);
    display.setCursor(0, 0);
    display.println("RoadRaksha AI");
    display.println("Smart Helmet");
    display.println("Starting...");
    display.display();
    delay(1000);
    Serial.println("OLED initialized.");
  } else {
    oledAvailable = false;
    Serial.println("OLED not found. Continuing without display.");
  }
}
#endif

void connectWiFi() {
  Serial.println("Connecting to WiFi...");
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);

  int attempts = 0;

  while (WiFi.status() != WL_CONNECTED && attempts < 20) {
    delay(500);
    Serial.print(".");
    attempts++;
  }

  Serial.println();

  if (WiFi.status() == WL_CONNECTED) {
    Serial.println("WiFi connected.");
    Serial.println(WiFi.localIP());
  } else {
    Serial.println("WiFi failed. GSM fallback will be used.");
  }
}

// ===============================
// HELMET + ALCOHOL + IGNITION
// ===============================

void readHelmetStatus() {
  int value = digitalRead(HELMET_SENSOR_PIN);

  if (HELMET_ACTIVE_LOW) {
    helmetWorn = (value == LOW);
  } else {
    helmetWorn = (value == HIGH);
  }
}

void readAlcoholLevel() {
  int alcoholValue = analogRead(MQ3_PIN);

  if (alcoholValue < ALCOHOL_THRESHOLD) {
    alcoholSafe = true;
  } else {
    alcoholSafe = false;
  }
}

void updateIgnitionLock() {
  if (helmetWorn && alcoholSafe && deviceConnected) {
    ignitionUnlocked = true;
    setRelay(true);
  } else {
    ignitionUnlocked = false;
    setRelay(false);
  }
}

void setRelay(bool on) {
  if (RELAY_ACTIVE_HIGH) {
    digitalWrite(RELAY_PIN, on ? HIGH : LOW);
  } else {
    digitalWrite(RELAY_PIN, on ? LOW : HIGH);
  }
}

// ===============================
// GPS
// ===============================

void readGPS() {
  while (gpsSerial.available() > 0) {
    gps.encode(gpsSerial.read());
  }

  if (gps.location.isValid()) {
    gpsFixAvailable = true;
    currentLatitude = gps.location.lat();
    currentLongitude = gps.location.lng();
  } else {
    gpsFixAvailable = false;
  }
}

String getMapLink() {
  String link = "https://maps.google.com/?q=";
  link += String(currentLatitude, 6);
  link += ",";
  link += String(currentLongitude, 6);
  return link;
}

// ===============================
// BUTTONS
// ===============================

void handleButtons() {
  bool sosPressed = digitalRead(SOS_BUTTON_PIN) == LOW;
  bool cancelPressed = digitalRead(CANCEL_BUTTON_PIN) == LOW;

  if (millis() - lastButtonAction < debounceDelay) {
    return;
  }

  if (sosPressed) {
    lastButtonAction = millis();
    Serial.println("Manual SOS button pressed.");
    manualSOS();
  }

  if (cancelPressed) {
    lastButtonAction = millis();
    Serial.println("Cancel button pressed.");
    cancelSOS();
  }
}

// ===============================
// SERIAL DEMO COMMANDS
// ===============================

void handleSerialCommands() {
  if (!Serial.available()) {
    return;
  }

  String cmd = Serial.readStringUntil('\n');
  cmd.trim();
  cmd.toLowerCase();

  if (cmd == "critical") {
    Serial.println("DEMO: Critical crash triggered.");
    triggerCriticalCrash();
  } else if (cmd == "medium") {
    Serial.println("DEMO: Medium crash triggered.");
    triggerMediumCrash();
  } else if (cmd == "minor") {
    Serial.println("DEMO: Minor jerk triggered.");
    crashSeverity = "Low";
    caseStatus = "Minor jerk detected. No SOS.";
    beepShort();
  } else if (cmd == "sos") {
    Serial.println("DEMO: Manual SOS triggered.");
    manualSOS();
  } else if (cmd == "cancel") {
    Serial.println("DEMO: Cancel triggered.");
    cancelSOS();
  } else if (cmd == "reset") {
    resetSystem();
  } else if (cmd == "status") {
    printFullStatus();
  } else {
    Serial.println("Unknown command.");
    Serial.println("Use: critical | medium | minor | sos | cancel | reset | status");
  }
}

// ===============================
// CRASH DETECTION
// ===============================

void readMPU6050AndDetectCrash() {
  if (alertState != READY) {
    return;
  }

  if (sosAlreadySent) {
    return;
  }

  sensors_event_t accel;
  sensors_event_t gyro;
  sensors_event_t temp;

  mpu.getEvent(&accel, &gyro, &temp);

  float ax = accel.acceleration.x;
  float ay = accel.acceleration.y;
  float az = accel.acceleration.z;

  float gx = gyro.gyro.x;
  float gy = gyro.gyro.y;
  float gz = gyro.gyro.z;

  float accelMagnitude = sqrt(ax * ax + ay * ay + az * az);
  float gyroMagnitude = sqrt(gx * gx + gy * gy + gz * gz);

  float tiltX = atan2(ax, sqrt(ay * ay + az * az)) * 180.0 / PI;
  float tiltY = atan2(ay, sqrt(ax * ax + az * az)) * 180.0 / PI;
  float maxTilt = max(fabs(tiltX), fabs(tiltY));

  bool highImpact = accelMagnitude > HIGH_IMPACT_THRESHOLD;
  bool mediumImpact = accelMagnitude > LOW_IMPACT_THRESHOLD;
  fallDetected = maxTilt > FALL_TILT_THRESHOLD;

  updateNoMovement(accelMagnitude, gyroMagnitude);

  if (highImpact && fallDetected) {
    triggerCriticalCrash();
  } else if (mediumImpact && fallDetected) {
    triggerMediumCrash();
  } else if (mediumImpact && !fallDetected) {
    crashSeverity = "Low";
    caseStatus = "Minor jerk detected. No SOS.";
    beepShort();
  }

  lastAccelMagnitude = accelMagnitude;
}

void updateNoMovement(float accelMagnitude, float gyroMagnitude) {
  float accelDiff = fabs(accelMagnitude - lastAccelMagnitude);

  bool stableAccel = accelDiff < ACCEL_STABLE_THRESHOLD;
  bool lowGyro = gyroMagnitude < GYRO_STILL_THRESHOLD;

  if (stableAccel && lowGyro) {
    if (!stillTimerRunning) {
      stillTimerRunning = true;
      stillStartTime = millis();
    }

    if (millis() - stillStartTime >= NO_MOVEMENT_TIME) {
      noMovementDetected = true;
    }
  } else {
    stillTimerRunning = false;
    noMovementDetected = false;
  }
}

void triggerCriticalCrash() {
  if (alertState != READY || sosAlreadySent) {
    return;
  }

  crashSeverity = "Critical";
  caseStatus = "Critical crash detected";
  alertState = CRITICAL_COUNTDOWN;
  countdownStartTime = millis();

  Serial.println("CRITICAL CRASH DETECTED!");
  Serial.println("3-second AutoSOS countdown started.");

  beepFast();
}

void triggerMediumCrash() {
  if (alertState != READY || sosAlreadySent) {
    return;
  }

  crashSeverity = "Medium";
  caseStatus = "Medium crash detected";
  alertState = MEDIUM_COUNTDOWN;
  countdownStartTime = millis();

  Serial.println("MEDIUM CRASH DETECTED!");
  Serial.println("10-second cancel timer started.");

  beepFast();
}

// ===============================
// COUNTDOWN STATE HANDLER
// ===============================

void handleCountdownState() {
  if (alertState == CRITICAL_COUNTDOWN) {
    unsigned long elapsed = millis() - countdownStartTime;
    int remaining = (CRITICAL_SOS_DELAY - elapsed) / 1000 + 1;

    static int lastRemainingCritical = -1;

    if (remaining != lastRemainingCritical && remaining > 0) {
      lastRemainingCritical = remaining;
      Serial.print("Critical AutoSOS in ");
      Serial.print(remaining);
      Serial.println(" sec");
      beepCountdown();
    }

    if (elapsed >= CRITICAL_SOS_DELAY) {
      lastRemainingCritical = -1;
      sendSOS("Critical");
    }
  }

  if (alertState == MEDIUM_COUNTDOWN) {
    unsigned long elapsed = millis() - countdownStartTime;
    int remaining = (MEDIUM_SOS_DELAY - elapsed) / 1000 + 1;

    static int lastRemainingMedium = -1;

    if (remaining != lastRemainingMedium && remaining > 0) {
      lastRemainingMedium = remaining;
      Serial.print("Medium crash SOS in ");
      Serial.print(remaining);
      Serial.println(" sec. Press cancel if safe.");
      beepCountdown();
    }

    if (elapsed >= MEDIUM_SOS_DELAY) {
      lastRemainingMedium = -1;
      sendSOS("Medium");
    }
  }
}

// ===============================
// SOS FUNCTIONS
// ===============================

void manualSOS() {
  if (sosAlreadySent) {
    Serial.println("SOS already sent. Ignoring manual SOS.");
    return;
  }

  crashSeverity = "Manual SOS";
  caseStatus = "Manual SOS triggered";
  sendSOS("Manual SOS");
}

void cancelSOS() {
  if (alertState == SOS_SENT) {
    Serial.println("SOS already sent. Cannot cancel.");
    return;
  }

  alertState = SOS_CANCELLED;
  crashSeverity = "Cancelled";
  caseStatus = "SOS cancelled by rider";
  sosAlreadySent = false;

  Serial.println("SOS cancelled.");
  beepCancelled();
}

void sendSOS(String severity) {
  if (sosAlreadySent) {
    Serial.println("Duplicate SOS blocked.");
    return;
  }

  readGPS();

  sosAlreadySent = true;
  alertState = SOS_SENT;
  crashSeverity = severity;
  caseStatus = "SOS Sent";

  String mapLink = getMapLink();
  String emergencyMessage = buildEmergencyMessage(severity, mapLink);

  Serial.println();
  Serial.println("======================================");
  Serial.println("SOS SENT");
  Serial.println("Severity: " + severity);
  Serial.println("Location: " + mapLink);
  Serial.println("======================================");
  Serial.println(emergencyMessage);
  Serial.println("======================================");

  beepSOSSent();

  sendSMS(EMERGENCY_PHONE_1, emergencyMessage);
  delay(1000);
  sendSMS(EMERGENCY_PHONE_2, emergencyMessage);

#if ENABLE_WIFI_DASHBOARD
  if (WiFi.status() == WL_CONNECTED) {
    sendToDashboard(severity, mapLink);
  } else {
    Serial.println("WiFi unavailable. GSM SMS fallback used.");
  }
#else
  Serial.println("WiFi dashboard disabled. GSM SMS fallback used.");
#endif
}

String buildEmergencyMessage(String severity, String mapLink) {
  String msg = "";
  msg += "Emergency SOS Alert!\n";
  msg += "RoadRaksha AI Helmet ID: " + HELMET_ID + "\n";
  msg += "Rider: " + RIDER_NAME + "\n";
  msg += "Vehicle: " + VEHICLE_TYPE + "\n";
  msg += "Severity: " + severity + "\n";
  msg += "Rider may be unable to respond.\n";
  msg += "Location: " + mapLink + "\n";
  msg += "Blood Group: " + BLOOD_GROUP + "\n";
  msg += "Allergy: " + ALLERGY + "\n";
  msg += "Disease: " + EXISTING_DISEASE + "\n";
  msg += "Medicine: " + CURRENT_MEDICINE + "\n";
  msg += "Medical Note: " + MEDICAL_NOTE + "\n";
  msg += "Please send help immediately.";
  return msg;
}

// ===============================
// GSM SMS
// ===============================

void sendSMS(String phoneNumber, String message) {
  if (phoneNumber == "+91XXXXXXXXXX") {
    Serial.println("Emergency phone number not configured. SMS skipped.");
    return;
  }

  Serial.println("Sending SMS to: " + phoneNumber);

  gsmSerial.println("AT");
  delay(500);

  gsmSerial.println("AT+CMGF=1");
  delay(500);

  gsmSerial.print("AT+CMGS=\"");
  gsmSerial.print(phoneNumber);
  gsmSerial.println("\"");
  delay(500);

  gsmSerial.print(message);
  delay(500);

  gsmSerial.write(26);
  delay(5000);

  Serial.println("SMS command sent.");
}

// ===============================
// DASHBOARD API
// ===============================

void sendToDashboard(String severity, String mapLink) {
  HTTPClient http;

  http.begin(DASHBOARD_API_URL);
  http.addHeader("Content-Type", "application/json");

  String payload = "{";
  payload += "\"helmetId\":\"" + HELMET_ID + "\",";
  payload += "\"riderName\":\"" + RIDER_NAME + "\",";
  payload += "\"vehicleType\":\"" + VEHICLE_TYPE + "\",";
  payload += "\"severity\":\"" + severity + "\",";
  payload += "\"helmetWorn\":";
  payload += helmetWorn ? "true" : "false";
  payload += ",";
  payload += "\"alcoholSafe\":";
  payload += alcoholSafe ? "true" : "false";
  payload += ",";
  payload += "\"fallDetected\":";
  payload += fallDetected ? "true" : "false";
  payload += ",";
  payload += "\"noMovementDetected\":";
  payload += noMovementDetected ? "true" : "false";
  payload += ",";
  payload += "\"latitude\":";
  payload += String(currentLatitude, 6);
  payload += ",";
  payload += "\"longitude\":";
  payload += String(currentLongitude, 6);
  payload += ",";
  payload += "\"mapLink\":\"" + mapLink + "\",";
  payload += "\"bloodGroup\":\"" + BLOOD_GROUP + "\",";
  payload += "\"allergy\":\"" + ALLERGY + "\",";
  payload += "\"existingDisease\":\"" + EXISTING_DISEASE + "\",";
  payload += "\"currentMedicine\":\"" + CURRENT_MEDICINE + "\",";
  payload += "\"medicalNote\":\"" + MEDICAL_NOTE + "\",";
  payload += "\"caseStatus\":\"SOS Sent\"";
  payload += "}";

  int code = http.POST(payload);

  Serial.print("Dashboard HTTP response: ");
  Serial.println(code);

  if (code > 0) {
    Serial.println(http.getString());
  } else {
    Serial.println("Dashboard update failed.");
  }

  http.end();
}

// ===============================
// OLED
// ===============================

#if USE_OLED
void updateOLED() {
  if (!oledAvailable) {
    return;
  }

  display.clearDisplay();
  display.setTextSize(1);
  display.setCursor(0, 0);

  display.println("RoadRaksha AI");
  display.println("----------------");

  display.print("Helmet: ");
  display.println(helmetWorn ? "WORN" : "NO");

  display.print("Alcohol: ");
  display.println(alcoholSafe ? "SAFE" : "HIGH");

  display.print("Ignition: ");
  display.println(ignitionUnlocked ? "UNLOCK" : "LOCK");

  display.print("GPS: ");
  display.println(gpsFixAvailable ? "FIX" : "FALLBACK");

  display.print("Severity: ");
  display.println(crashSeverity);

  display.print("Status: ");
  display.println(caseStatus);

  display.display();
}
#endif

// ===============================
// BUZZER PATTERNS
// ===============================

void beepStartup() {
  for (int i = 0; i < 2; i++) {
    digitalWrite(BUZZER_PIN, HIGH);
    delay(100);
    digitalWrite(BUZZER_PIN, LOW);
    delay(100);
  }
}

void beepShort() {
  digitalWrite(BUZZER_PIN, HIGH);
  delay(100);
  digitalWrite(BUZZER_PIN, LOW);
}

void beepCountdown() {
  digitalWrite(BUZZER_PIN, HIGH);
  delay(180);
  digitalWrite(BUZZER_PIN, LOW);
}

void beepFast() {
  for (int i = 0; i < 4; i++) {
    digitalWrite(BUZZER_PIN, HIGH);
    delay(80);
    digitalWrite(BUZZER_PIN, LOW);
    delay(80);
  }
}

void beepSOSSent() {
  for (int i = 0; i < 3; i++) {
    digitalWrite(BUZZER_PIN, HIGH);
    delay(350);
    digitalWrite(BUZZER_PIN, LOW);
    delay(200);
  }
}

void beepCancelled() {
  for (int i = 0; i < 2; i++) {
    digitalWrite(BUZZER_PIN, HIGH);
    delay(100);
    digitalWrite(BUZZER_PIN, LOW);
    delay(100);
  }
}

void beepError() {
  digitalWrite(BUZZER_PIN, HIGH);
  delay(800);
  digitalWrite(BUZZER_PIN, LOW);
}

// ===============================
// RESET + STATUS
// ===============================

void resetSystem() {
  alertState = READY;
  helmetWorn = false;
  alcoholSafe = false;
  ignitionUnlocked = false;
  gpsFixAvailable = false;
  fallDetected = false;
  noMovementDetected = false;
  sosAlreadySent = false;
  crashSeverity = "None";
  caseStatus = "Ready";
  stillTimerRunning = false;

  setRelay(false);

  Serial.println("System reset complete.");
  beepStartup();
}

void printStatusEverySecond() {
  if (millis() - lastStatusPrint >= STATUS_PRINT_INTERVAL) {
    lastStatusPrint = millis();
    printFullStatus();
  }
}

void printFullStatus() {
  int alcoholValue = analogRead(MQ3_PIN);

  Serial.println();
  Serial.println("------------- ROADRAKSHA STATUS -------------");

  Serial.print("Helmet Worn: ");
  Serial.println(helmetWorn ? "YES" : "NO");

  Serial.print("Alcohol Value: ");
  Serial.println(alcoholValue);

  Serial.print("Alcohol Safe: ");
  Serial.println(alcoholSafe ? "YES" : "NO");

  Serial.print("Ignition: ");
  Serial.println(ignitionUnlocked ? "UNLOCKED" : "LOCKED");

  Serial.print("GPS Fix: ");
  Serial.println(gpsFixAvailable ? "YES" : "NO/FALLBACK");

  Serial.print("Latitude: ");
  Serial.println(currentLatitude, 6);

  Serial.print("Longitude: ");
  Serial.println(currentLongitude, 6);

  Serial.print("Fall Detected: ");
  Serial.println(fallDetected ? "YES" : "NO");

  Serial.print("No Movement: ");
  Serial.println(noMovementDetected ? "YES" : "NO");

  Serial.print("Crash Severity: ");
  Serial.println(crashSeverity);

  Serial.print("Case Status: ");
  Serial.println(caseStatus);

  Serial.print("SOS Sent: ");
  Serial.println(sosAlreadySent ? "YES" : "NO");

  Serial.println("----------------------------------------------");
}