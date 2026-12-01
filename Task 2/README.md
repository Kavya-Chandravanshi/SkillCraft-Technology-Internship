# Precision Stopwatch Web Application (ChronoPrecision)

A modern, highly accurate, and responsive stopwatch web application built using standard web technologies (**HTML5**, **CSS3**, and **Vanilla JavaScript**).

🔗 **Live Demo:** [https://skillcraft-technology-internship-ta-three.vercel.app/](https://skillcraft-technology-internship-ta-three.vercel.app/)

---

## 🌟 Key Features

1. **High-Precision Timing Engine**
   - Implements drift-free delta-time tracking via `Date.now()` and synchronized rendering using `requestAnimationFrame`.
   - Granular time readout displaying **Minutes**, **Seconds**, and **Hundredths of a Second (Milliseconds)**.
   - Automatically displays **Hours** (`HH:MM:SS.ms`) when duration reaches 1 hour or more.
   - Animated SVG circular dial representing progress through each 60-second cycle.

2. **Lap Tracking & Dynamic Performance Analytics**
   - **Split Duration & Total Elapsed**: Accurately records current split time and cumulative elapsed time.
   - **Pro-grade Highlights**: Automatically detects and highlights the **Fastest Lap** (Emerald Green badge) and **Slowest Lap** (Coral Red badge).
   - **Performance Stats Bar**: Computes and displays the fastest lap, slowest lap, and average lap duration in real time.
   - **Current Lap Tracker**: Shows the live running time for the lap currently in progress.

3. **Convenient Tools & Utilities**
   - **Export / Copy Laps**: Copy the entire lap table directly to the clipboard formatted for spreadsheets or notes.
   - **Clear Laps**: Clears recorded laps without needing to reset the main timer.
   - **Keyboard Shortcuts**:
     - <kbd>Space</kbd> : Start / Pause
     - <kbd>L</kbd> : Record Lap
     - <kbd>R</kbd> : Reset
   - **Custom Web Audio Sound Feedback**: Crisp synthesizer tones on start, pause, lap, and reset via the native Web Audio API (with a one-click mute/unmute toggle).
   - **Dark / Light Mode**: Beautiful glassmorphism UI with theme toggle saved to browser `localStorage`.

---

## 📂 Project Structure

```
Task 2/
├── index.html       # Semantic HTML5 layout and accessibility markup
├── style.css        # Modern responsive design, CSS variables, glassmorphism, animations
├── script.js        # High-precision timer, lap logic, stats, audio, and event handlers
└── README.md        # Documentation and usage guide
```

---

## 🚀 How to Run

1. Open `index.html` directly in any modern web browser (Google Chrome, Microsoft Edge, Mozilla Firefox, Apple Safari).
2. Or serve it using any lightweight local static server, e.g.:
   - **Python**: `python -m http.server 8000`
   - **Node.js (npx)**: `npx serve .`
   - **VS Code Live Server**: Right-click `index.html` and select **"Open with Live Server"**.

---

## 💻 Tech Stack

- **HTML5**: Semantic tags (`<header>`, `<main>`, `<section>`, `<footer>`, `<svg>`), ARIA labels for accessibility.
- **CSS3**: CSS Custom Properties (variables), Flexbox, CSS Grid, Glassmorphism backdrop filters, custom scrollbars, keyframe animations, responsive media queries.
- **Vanilla JavaScript (ES6+)**:
  - `requestAnimationFrame` for 60-120fps display updates.
  - Native `AudioContext` (Web Audio API) for synthesized sound effects without external audio asset dependencies.
  - `Clipboard API` for one-click lap time export.
  - `localStorage` for theme and mute state persistence.
