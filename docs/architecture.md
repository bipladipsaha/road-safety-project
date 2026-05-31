# System Architecture

The RoadRaksha AI system is divided into two primary tiers: the Edge (Hardware) and the Cloud (Software Dashboard).

## 1. Edge Layer (Smart Helmet)
The smart helmet operates on an ESP32 microcontroller, constantly sampling data from attached sensors.

**Sensors & Input:**
- **MPU6050**: Monitors multi-axis acceleration and angular velocity. Evaluates impact force and tilt angle to classify crash severity (Critical, Medium, Minor).
- **MQ-3**: Samples ambient air inside the helmet to detect alcohol concentration.
- **Helmet Switch**: Confirms the helmet is actively worn by the user.

**Communication & Actuation:**
- **Relay Lock**: Interacts with the vehicle's ignition circuit. Prevents engine start if safety conditions (Helmet ON, Sober) are unmet.
- **GPS & GSM**: Upon crash detection, retrieves satellite coordinates and sends SMS payloads containing rider medical info and Google Maps links.
- **WiFi Module**: Dispatches HTTP POST requests to the centralized dashboard for immediate visibility.

## 2. Cloud Layer (Web Dashboard)
The dashboard provides a centralized view for emergency responders or fleet managers.

**Frontend Application:**
- Built using React and Vite.
- Polls or listens via WebSocket/API for incoming distress signals from helmets.
- Visualizes crash severity, rider medical profiles (Blood Group, Allergies, Pre-existing conditions), and exact geolocation on a map interface.

## Flow Diagram

```mermaid
graph TD
    A[Helmet Worn?] -->|Yes| B{Alcohol Detected?}
    B -->|No| C[Unlock Ignition]
    B -->|Yes| D[Lock Ignition]
    A -->|No| D

    C --> E(Continuous Monitoring)
    E --> F{Crash Detected?}
    F -->|Yes, Critical| G[Auto SOS 3s]
    F -->|Yes, Medium| H[Auto SOS 10s countdown]
    F -->|No| E

    G --> I[Fetch GPS Location]
    H --> I
    I --> J[Send SMS to Emergency Contacts]
    I --> K[Send Data to Cloud Dashboard]
```
