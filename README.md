# Electrical Energy Conversion Lab Simulator (SB-705 + De Lorenzo DL 30103 & DL 30100)

An interactive HTML5/CSS3/JavaScript web application simulating the **SB-705 Electrical Energy Conversion Lab** trainer bench alongside the **De Lorenzo DL 30103 Single-Phase/Autotransformer (300VA)** and **DL 30100 Three-Phase Transformer (300VA)** modules.

## Features
- **Interactive Banana-Plug Patch Cords**: Click any terminal jack to connect realistic hanging wires in 5 standard lab colors (Red, Yellow, Blue, Black, Green). Click any wire to remove it.
- **Full SB-705 Front Panel**:
  - **Power Unit**: Key switch, 3-pole Main MCB, ON/OFF push buttons, Emergency Stop, and live indicator lamps.
  - **Digital Meters**: AC Voltmeter (0-600V), AC Ammeter (0-50A), DC Voltmeter (0-600V), DC Ammeter (0-50A), 1-Phase Wattmeter (0-3000W), 3-Phase Watt & VAR Meter, and Digital Tachometer (0-6000 RPM).
  - **AC & DC Power Supplies**: Interactive rotary Variac knobs (drag up/down or use mouse scroll wheel) for 0–240/415V AC and 0–240V DC, plus Fixed 240/415V AC and 240V DC outputs.
  - **Control & Load Modules**: DOL Starter, Auxiliary MCB TP, Selector Switches, Volt Selector Switch, Synchronizing Module with 3 lamps, and 6-step Resistive (R), Capacitive (C), and Inductive (L) load banks.
- **De Lorenzo External Transformer Panels**:
  - **DL 30103**: Tapped primary (`0V, 127V, 220V, 380V`) and dual `110V` secondaries (`2.1-2.2`, `3.1-3.2`).
  - **DL 30100**: Three-phase `2x110V / 2x110V` transformer (`1U1..2W4`).
- **Real-Time Oscilloscope & Phasor Analyzer**: Live 50Hz voltage/current waveform display with RMS, Active Power (W), Reactive Power (VAR), and Power Factor ($\cos\phi$).
- **Bilingual Support**: Instant toggle between **English** and **বাংলা (Bangla)**.

## How to Run in VS Code
1. Open the `electrical-energy-conversion-lab-sim` folder in **VS Code**.
2. Install the **Live Server** extension (by Ritwick Dey) if not already installed.
3. Right-click `index.html` and select **"Open with Live Server"** (or double-click `index.html` in any browser).

## How to Deploy on GitHub Pages
1. Create a new repository on GitHub (e.g., `sb705-electrical-lab-simulator`).
2. Upload `index.html`, `style.css`, `script.js`, and `README.md` to the repository root.
3. Go to **Settings → Pages**, select `main` branch and `/ (root)` folder, and click **Save**.
