# RoadRaksha AI 🛡️

**Smart Helmet AutoSOS & Golden Hour Emergency Dispatch System**

RoadRaksha AI is an integrated IoT and Web platform designed to enhance rider safety. By utilizing smart helmet technology and a real-time monitoring dashboard, it aims to prevent accidents and rapidly dispatch help during the critical "Golden Hour" following a crash.

## Features
- **Accident Prevention**: 
  - Drunk driving detection via MQ-3 alcohol sensor.
  - Ignition locking mechanism ensures the bike only starts if the rider is wearing the helmet and is sober.
- **Crash Detection & AutoSOS**:
  - High-accuracy fall and crash detection using an MPU6050 accelerometer/gyroscope.
  - Automatic SOS dispatch with GPS location to emergency contacts and dashboard if a critical crash is detected.
- **Real-Time Monitoring**:
  - Web dashboard to track rider status, visualize alerts, and coordinate emergency responses.

## Repository Structure

- `Hardware/`: Contains the Arduino firmware (`RoadRaksha_AI.ino`) for the ESP32 and circuit documentation.
- `Software/`: Contains the React/Vite web application for the monitoring dashboard.
- `docs/`: System architecture and additional documentation.

## Getting Started

### Hardware Setup
Navigate to the `Hardware/` directory and read the [Hardware README](Hardware/README.md) for pin configurations and flashing instructions.

### Software Dashboard
Navigate to the `Software/` directory and read the [Software README](Software/README.md) to start the local development server.

## License
This project is open-source and available under the MIT License.
