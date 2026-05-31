# RoadRaksha AI - Hardware

This folder contains the firmware and hardware documentation for the RoadRaksha AI Smart Helmet system.

## Components
- **Microcontroller**: ESP32 (Recommended due to WiFi/Bluetooth capabilities)
- **Sensors**: 
  - MPU6050 (Accelerometer & Gyroscope for fall/crash detection)
  - MQ-3 (Alcohol Sensor for drunk driving prevention)
  - Limit Switch / IR Sensor (Helmet worn detection)
- **Modules**:
  - Neo-6M GPS (Location tracking)
  - SIM800L / SIM900A GSM (SMS alerts)
  - 0.96" OLED Display (Optional dashboard)
- **Actuators**:
  - Relay Module (Ignition lock simulation)
  - Buzzer (Audio feedback/alarms)

## Pin Configuration (ESP32)
| Component | Pin | Notes |
| :--- | :--- | :--- |
| MQ-3 | 34 | Analog Input |
| Helmet Sensor | 27 | Digital Input (Pullup) |
| Ignition Relay | 26 | Digital Output |
| Buzzer | 25 | Digital Output |
| SOS Button | 32 | Digital Input (Pullup) |
| Cancel Button | 33 | Digital Input (Pullup) |
| GPS RX/TX | 16/17 | Hardware Serial 2 |
| GSM RX/TX | 4/2 | Hardware Serial 1 |
| MPU6050 (I2C) | 21/22 | SDA/SCL |

## How to Flash
1. Open `RoadRaksha_AI/RoadRaksha_AI.ino` in the Arduino IDE.
2. Install necessary libraries: `TinyGPSPlus`, `Adafruit MPU6050`, `Adafruit SSD1306`.
3. Select your ESP32 board in the Tools menu.
4. Update `EMERGENCY_PHONE_1` and `WIFI_SSID` variables in the code.
5. Compile and upload.
