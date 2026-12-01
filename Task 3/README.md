# Tic-Tac-Toe Pro 🎮

An interactive, modern, and responsive **Tic-Tac-Toe** web application built with vanilla **HTML5**, **CSS3**, and **JavaScript**.

🔗 **Live Demo:** [https://skillcraft-technology-internship-ta-six.vercel.app/](https://skillcraft-technology-internship-ta-six.vercel.app/)

---

## 🌟 Key Features

### 1. Game Modes
- **Player vs AI (1-Player):**
  - **Easy (Casual):** Plays randomly, ideal for quick casual games.
  - **Medium (Smart):** Evaluates immediate threats/wins with mixed strategy.
  - **Impossible (Minimax):** Implements the Minimax adversarial search algorithm with Alpha-Beta pruning — completely unbeatable!
  - **Marker Choice:** Choose whether to play as **X** or **O** (play first or second).
- **Player vs Player (2-Player Local):**
  - Pass-and-play mode on the same device with real-time turn indicators.

### 2. Interactive UI & Feedback
- **Dynamic Board Feedback:** Live ghost/hover preview indicates marker placement.
- **Winning Strike-through:** SVG vector line dynamically animates across the winning combination (rows, columns, diagonals).
- **Winning Cell Animations:** Pulsing neon glow for winning cells.
- **Victory Confetti:** Canvas-based celebratory particle burst on victory.
- **Scoreboard:** Tracks Player X wins, Player O / AI wins, and Draws.
- **Move Undo:** Step back moves with state rollback.
- **Web Audio API Synth:** Dynamic procedural sound effects (moves, victory chimes, ties, button clicks) with mute/unmute toggle.
- **Responsive & Accessible:** Glassmorphism dark UI with full mobile responsiveness, ARIA attributes, and keyboard navigation support (`Enter` / `Space`).

---

## 📂 Project Structure

```
├── index.html        # Semantic HTML layout and UI components
├── style.css         # Modern styling, responsive grid, and animations
├── script.js         # Game state management, sound synthesis, and Minimax AI
└── README.md         # Documentation
```

---

## 🚀 How to Run

1. Open `index.html` directly in any modern web browser (Google Chrome, Firefox, Microsoft Edge, Safari).
2. Or use any local development server (e.g., Live Server in VS Code, or run `npx serve .` in terminal).
