/**
 * Tic-Tac-Toe Pro
 * Modern, interactive web application featuring 2-Player mode,
 * Unbeatable Minimax AI, sound effects via Web Audio API, and confetti.
 */

// ==========================================
// CONSTANTS & WINNING PATTERNS
// ==========================================
const WINNING_COMBOS = [
  // Rows
  { line: [0, 1, 2], coords: { x1: 20, y1: 50, x2: 280, y2: 50 } },
  { line: [3, 4, 5], coords: { x1: 20, y1: 150, x2: 280, y2: 150 } },
  { line: [6, 7, 8], coords: { x1: 20, y1: 250, x2: 280, y2: 250 } },
  // Columns
  { line: [0, 3, 6], coords: { x1: 50, y1: 20, x2: 50, y2: 280 } },
  { line: [1, 4, 7], coords: { x1: 150, y1: 20, x2: 150, y2: 280 } },
  { line: [2, 5, 8], coords: { x1: 250, y1: 20, x2: 250, y2: 280 } },
  // Diagonals
  { line: [0, 4, 8], coords: { x1: 25, y1: 25, x2: 275, y2: 275 } },
  { line: [2, 4, 6], coords: { x1: 275, y1: 25, x2: 25, y2: 275 } },
];

// ==========================================
// GAME STATE
// ==========================================
const state = {
  board: Array(9).fill(null),
  currentPlayer: 'X',
  gameMode: 'ai', // 'ai' or 'pvp'
  aiDifficulty: 'hard', // 'easy', 'medium', 'hard'
  playerMarker: 'X',
  aiMarker: 'O',
  isGameActive: true,
  moveHistory: [], // store index of each move
  scores: { X: 0, O: 0, ties: 0 },
  soundEnabled: true,
  isAiThinking: false,
};

// ==========================================
// DOM ELEMENTS
// ==========================================
const boardEl = document.getElementById('board');
const cells = document.querySelectorAll('.cell');
const statusMsgEl = document.getElementById('statusMessage');
const turnIndicatorEl = document.getElementById('turnIndicator');
const turnSymbolEl = document.getElementById('turnSymbol');
const turnTextEl = document.getElementById('turnText');

const modeAIBtn = document.getElementById('modeAIBtn');
const modePvpBtn = document.getElementById('modePvpBtn');
const aiConfigPanel = document.getElementById('aiConfigPanel');
const aiDifficultySelect = document.getElementById('aiDifficulty');
const pickXBtn = document.getElementById('pickXBtn');
const pickOBtn = document.getElementById('pickOBtn');

const scoreXEl = document.getElementById('scoreX');
const scoreOEl = document.getElementById('scoreO');
const scoreTiesEl = document.getElementById('scoreTies');
const labelXEl = document.getElementById('labelX');
const labelOEl = document.getElementById('labelO');

const restartBtn = document.getElementById('restartBtn');
const soundToggleBtn = document.getElementById('soundToggleBtn');
const soundIcon = document.getElementById('soundIcon');
const undoBtn = document.getElementById('undoBtn');
const resetScoresBtn = document.getElementById('resetScoresBtn');

const strikeOverlay = document.getElementById('strikeOverlay');
const strikeLine = document.getElementById('strikeLine');

const modalBackdrop = document.getElementById('modalBackdrop');
const modalBadge = document.getElementById('modalBadge');
const modalTitle = document.getElementById('modalTitle');
const modalSubtext = document.getElementById('modalSubtext');
const modalNextRoundBtn = document.getElementById('modalNextRoundBtn');
const modalCloseBtn = document.getElementById('modalCloseBtn');

const confettiCanvas = document.getElementById('confettiCanvas');

// ==========================================
// SOUND SYNTHESIS (Web Audio API)
// ==========================================
let audioCtx = null;

function initAudio() {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
}

function playSound(type) {
  if (!state.soundEnabled) return;
  try {
    initAudio();
    if (!audioCtx) return;

    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);

    if (type === 'xMove') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.08);
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
      osc.start(now);
      osc.stop(now + 0.1);
    } else if (type === 'oMove') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.exponentialRampToValueAtTime(640, now + 0.08);
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
      osc.start(now);
      osc.stop(now + 0.1);
    } else if (type === 'win') {
      // Arpeggio victory chime
      const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
      notes.forEach((freq, idx) => {
        const noteOsc = audioCtx.createOscillator();
        const noteGain = audioCtx.createGain();
        noteOsc.connect(noteGain);
        noteGain.connect(audioCtx.destination);
        noteOsc.type = 'sine';
        noteOsc.frequency.setValueAtTime(freq, now + idx * 0.08);
        noteGain.gain.setValueAtTime(0.18, now + idx * 0.08);
        noteGain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.25);
        noteOsc.start(now + idx * 0.08);
        noteOsc.stop(now + idx * 0.08 + 0.25);
      });
    } else if (type === 'tie') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(280, now);
      osc.frequency.linearRampToValueAtTime(200, now + 0.2);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
      osc.start(now);
      osc.stop(now + 0.2);
    } else if (type === 'click') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(600, now);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.04);
      osc.start(now);
      osc.stop(now + 0.04);
    }
  } catch (err) {
    console.warn('Audio playback error:', err);
  }
}

// ==========================================
// CONFETTI EFFECT
// ==========================================
let confettiParticles = [];
let confettiAnimationId = null;

function resizeConfetti() {
  confettiCanvas.width = window.innerWidth;
  confettiCanvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeConfetti);
resizeConfetti();

function triggerConfetti() {
  const colors = ['#38bdf8', '#fb923c', '#6366f1', '#4ade80', '#f43f5e', '#facc15'];
  confettiParticles = [];

  for (let i = 0; i < 90; i++) {
    confettiParticles.push({
      x: window.innerWidth / 2,
      y: window.innerHeight / 2 - 50,
      size: Math.random() * 8 + 4,
      color: colors[Math.floor(Math.random() * colors.length)],
      vx: (Math.random() - 0.5) * 16,
      vy: (Math.random() - 0.7) * 16,
      rotation: Math.random() * 360,
      vRotation: (Math.random() - 0.5) * 12,
      alpha: 1,
      gravity: 0.35,
    });
  }

  if (confettiAnimationId) cancelAnimationFrame(confettiAnimationId);
  animateConfetti();
}

function animateConfetti() {
  const ctx = confettiCanvas.getContext('2d');
  ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);

  let activeParticles = 0;
  for (const p of confettiParticles) {
    if (p.alpha <= 0.01) continue;
    activeParticles++;

    p.x += p.vx;
    p.y += p.vy;
    p.vy += p.gravity;
    p.vx *= 0.98;
    p.rotation += p.vRotation;
    p.alpha -= 0.012;

    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate((p.rotation * Math.PI) / 180);
    ctx.globalAlpha = Math.max(0, p.alpha);
    ctx.fillStyle = p.color;
    ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
    ctx.restore();
  }

  if (activeParticles > 0) {
    confettiAnimationId = requestAnimationFrame(animateConfetti);
  } else {
    ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    confettiAnimationId = null;
  }
}

// ==========================================
// CORE GAME LOGIC
// ==========================================

/**
 * Checks for a win or tie on the given board representation.
 */
function checkWinner(board) {
  for (const combo of WINNING_COMBOS) {
    const [a, b, c] = combo.line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], combo };
    }
  }

  const isFull = board.every(cell => cell !== null);
  if (isFull) {
    return { winner: 'tie' };
  }

  return null;
}

/**
 * Handles a cell click event.
 */
function handleCellClick(index) {
  if (!state.isGameActive || state.board[index] !== null || state.isAiThinking) {
    return;
  }

  makeMove(index, state.currentPlayer);

  // If playing against AI and game is still active, trigger AI turn
  if (state.gameMode === 'ai' && state.isGameActive && state.currentPlayer === state.aiMarker) {
    triggerAiMove();
  }
}

/**
 * Executes a move for the specified player at the board index.
 */
function makeMove(index, player) {
  state.board[index] = player;
  state.moveHistory.push(index);

  // Update UI cell
  const cell = cells[index];
  cell.textContent = player === 'X' ? '✕' : '◯';
  cell.classList.add(player === 'X' ? 'x-marker' : 'o-marker');
  cell.setAttribute('aria-label', `Cell ${index + 1}, ${player}`);

  // Play sound
  playSound(player === 'X' ? 'xMove' : 'oMove');

  // Check game outcome
  const outcome = checkWinner(state.board);

  if (outcome) {
    handleGameOver(outcome);
  } else {
    // Switch turn
    state.currentPlayer = state.currentPlayer === 'X' ? 'O' : 'X';
    updateTurnUI();
  }

  updateUndoBtn();
}

/**
 * Handles round completion (win or tie).
 */
function handleGameOver(outcome) {
  state.isGameActive = false;
  state.isAiThinking = false;
  updateUndoBtn();

  if (outcome.winner === 'tie') {
    state.scores.ties++;
    updateScoresUI();
    playSound('tie');
    statusMsgEl.textContent = "It's a draw!";
    showModal('tie', 'DRAW GAME', 'No winners this round');
  } else {
    const winner = outcome.winner;
    state.scores[winner]++;
    updateScoresUI();

    // Visual strike line
    drawStrikeLine(outcome.combo, winner);

    // Highlight winning cells
    outcome.combo.line.forEach(i => {
      cells[i].classList.add('win-cell');
    });

    playSound('win');
    triggerConfetti();

    let winText = `PLAYER ${winner} WINS!`;
    if (state.gameMode === 'ai') {
      if (winner === state.playerMarker) {
        winText = 'YOU WON!';
      } else {
        winText = 'AI WON!';
      }
    }
    statusMsgEl.textContent = winText;
    showModal(winner, winText, 'Great match!');
  }
}

/**
 * Draws the SVG strike line over the winning cells.
 */
function drawStrikeLine(combo, winner) {
  const { coords } = combo;
  strikeLine.setAttribute('x1', coords.x1);
  strikeLine.setAttribute('y1', coords.y1);
  strikeLine.setAttribute('x2', coords.x2);
  strikeLine.setAttribute('y2', coords.y2);

  strikeOverlay.className = `strike-overlay ${winner === 'X' ? 'strike-x' : 'strike-o'}`;
  strikeOverlay.style.display = 'block';
}

function hideStrikeLine() {
  strikeOverlay.style.display = 'none';
  strikeLine.setAttribute('x1', 0);
  strikeLine.setAttribute('y1', 0);
  strikeLine.setAttribute('x2', 0);
  strikeLine.setAttribute('y2', 0);
}

// ==========================================
// AI LOGIC (Easy, Medium, Hard / Minimax)
// ==========================================

function triggerAiMove() {
  state.isAiThinking = true;
  statusMsgEl.textContent = 'AI is thinking...';
  boardEl.style.pointerEvents = 'none';

  // Small organic delay for realistic UX
  const thinkDelay = state.aiDifficulty === 'easy' ? 300 : 400;

  setTimeout(() => {
    if (!state.isGameActive) {
      boardEl.style.pointerEvents = 'auto';
      state.isAiThinking = false;
      return;
    }

    const move = getAiMove();
    boardEl.style.pointerEvents = 'auto';
    state.isAiThinking = false;

    if (move !== -1 && move !== null) {
      makeMove(move, state.aiMarker);
    }
  }, thinkDelay);
}

/**
 * Determines the best AI move according to selected difficulty.
 */
function getAiMove() {
  const availableMoves = getEmptyIndices(state.board);
  if (availableMoves.length === 0) return -1;

  if (state.aiDifficulty === 'easy') {
    // Completely random moves
    return availableMoves[Math.floor(Math.random() * availableMoves.length)];
  }

  if (state.aiDifficulty === 'medium') {
    // 50% optimal play, 50% heuristic/random
    if (Math.random() < 0.5) {
      return findMinimaxBestMove(state.board, state.aiMarker);
    }
    // Check immediate win or immediate block
    const winMove = findImmediateWinningMove(state.board, state.aiMarker);
    if (winMove !== null) return winMove;
    const blockMove = findImmediateWinningMove(state.board, state.playerMarker);
    if (blockMove !== null) return blockMove;

    // Center preference
    if (availableMoves.includes(4)) return 4;
    return availableMoves[Math.floor(Math.random() * availableMoves.length)];
  }

  // Hard / Impossible: Pure Minimax (unbeatable)
  return findMinimaxBestMove(state.board, state.aiMarker);
}

function getEmptyIndices(board) {
  const indices = [];
  board.forEach((cell, idx) => {
    if (cell === null) indices.push(idx);
  });
  return indices;
}

function findImmediateWinningMove(board, marker) {
  const empty = getEmptyIndices(board);
  for (const idx of empty) {
    const copy = [...board];
    copy[idx] = marker;
    const outcome = checkWinner(copy);
    if (outcome && outcome.winner === marker) {
      return idx;
    }
  }
  return null;
}

/**
 * Minimax Unbeatable Algorithm
 */
function findMinimaxBestMove(board, aiMarker) {
  const humanMarker = aiMarker === 'X' ? 'O' : 'X';
  const availableMoves = getEmptyIndices(board);

  // If opening move on empty board, pick a strategic corner or center to be fast
  if (availableMoves.length === 9) {
    const openings = [0, 2, 4, 6, 8];
    return openings[Math.floor(Math.random() * openings.length)];
  }

  let bestScore = -Infinity;
  let bestMove = availableMoves[0];

  for (const move of availableMoves) {
    board[move] = aiMarker;
    const score = minimax(board, 0, false, aiMarker, humanMarker, -Infinity, Infinity);
    board[move] = null; // backtrack

    if (score > bestScore) {
      bestScore = score;
      bestMove = move;
    }
  }

  return bestMove;
}

function minimax(board, depth, isMaximizing, aiMarker, humanMarker, alpha, beta) {
  const outcome = checkWinner(board);
  if (outcome) {
    if (outcome.winner === aiMarker) return 10 - depth;
    if (outcome.winner === humanMarker) return depth - 10;
    if (outcome.winner === 'tie') return 0;
  }

  const emptyCells = getEmptyIndices(board);
  if (emptyCells.length === 0) return 0;

  if (isMaximizing) {
    let maxEval = -Infinity;
    for (const move of emptyCells) {
      board[move] = aiMarker;
      const evaluation = minimax(board, depth + 1, false, aiMarker, humanMarker, alpha, beta);
      board[move] = null;
      maxEval = Math.max(maxEval, evaluation);
      alpha = Math.max(alpha, evaluation);
      if (beta <= alpha) break; // Alpha-beta pruning
    }
    return maxEval;
  } else {
    let minEval = Infinity;
    for (const move of emptyCells) {
      board[move] = humanMarker;
      const evaluation = minimax(board, depth + 1, true, aiMarker, humanMarker, alpha, beta);
      board[move] = null;
      minEval = Math.min(minEval, evaluation);
      beta = Math.min(beta, evaluation);
      if (beta <= alpha) break; // Alpha-beta pruning
    }
    return minEval;
  }
}

// ==========================================
// UI UPDATES & HELPERS
// ==========================================

function updateTurnUI() {
  turnSymbolEl.textContent = state.currentPlayer;
  turnSymbolEl.className = `turn-symbol ${state.currentPlayer === 'X' ? 'x-turn' : 'o-turn'}`;

  // Update board hover indicator
  boardEl.classList.remove('hover-x', 'hover-o');
  if (state.isGameActive && !(state.gameMode === 'ai' && state.currentPlayer === state.aiMarker)) {
    boardEl.classList.add(state.currentPlayer === 'X' ? 'hover-x' : 'hover-o');
  }

  // Update status message
  if (state.isGameActive) {
    if (state.gameMode === 'ai') {
      if (state.currentPlayer === state.playerMarker) {
        statusMsgEl.textContent = 'Your turn!';
      } else {
        statusMsgEl.textContent = 'AI is playing...';
      }
    } else {
      statusMsgEl.textContent = `Player ${state.currentPlayer}'s turn`;
    }
  }
}

function updateScoresUI() {
  scoreXEl.textContent = state.scores.X;
  scoreOEl.textContent = state.scores.O;
  scoreTiesEl.textContent = state.scores.ties;
}

function updateLabelsUI() {
  if (state.gameMode === 'ai') {
    if (state.playerMarker === 'X') {
      labelXEl.textContent = 'YOU (X)';
      labelOEl.textContent = 'AI (O)';
    } else {
      labelXEl.textContent = 'AI (X)';
      labelOEl.textContent = 'YOU (O)';
    }
  } else {
    labelXEl.textContent = 'PLAYER X';
    labelOEl.textContent = 'PLAYER O';
  }
}

function updateUndoBtn() {
  undoBtn.disabled = state.moveHistory.length === 0 || !state.isGameActive || state.isAiThinking;
}

function showModal(type, title, subtext) {
  modalTitle.textContent = title;
  modalSubtext.textContent = subtext;

  modalTitle.className = 'modal-title';
  if (type === 'X') {
    modalTitle.classList.add('win-x');
    modalBadge.textContent = '🎉';
  } else if (type === 'O') {
    modalTitle.classList.add('win-o');
    modalBadge.textContent = state.gameMode === 'ai' && state.aiMarker === 'O' ? '🤖' : '🎉';
  } else {
    modalTitle.classList.add('tie-game');
    modalBadge.textContent = '🤝';
  }

  modalBackdrop.classList.add('active');
  modalBackdrop.setAttribute('aria-hidden', 'false');
}

function hideModal() {
  modalBackdrop.classList.remove('active');
  modalBackdrop.setAttribute('aria-hidden', 'true');
}

// ==========================================
// GAME CONTROLS & EVENT HANDLERS
// ==========================================

function startNewRound() {
  state.board = Array(9).fill(null);
  state.moveHistory = [];
  state.isGameActive = true;
  state.isAiThinking = false;
  state.currentPlayer = 'X';

  hideStrikeLine();
  hideModal();

  cells.forEach((cell, idx) => {
    cell.textContent = '';
    cell.className = 'cell';
    cell.setAttribute('aria-label', `Cell ${idx + 1}`);
  });

  updateLabelsUI();
  updateTurnUI();
  updateUndoBtn();

  // If AI plays X, trigger AI move
  if (state.gameMode === 'ai' && state.playerMarker === 'O') {
    triggerAiMove();
  }
}

function resetScores() {
  state.scores = { X: 0, O: 0, ties: 0 };
  updateScoresUI();
  playSound('click');
}

function undoLastMove() {
  if (state.moveHistory.length === 0 || !state.isGameActive || state.isAiThinking) return;

  // In AI mode, undo both the AI move and the player's last move
  const stepsToUndo = (state.gameMode === 'ai' && state.moveHistory.length >= 2) ? 2 : 1;

  for (let i = 0; i < stepsToUndo; i++) {
    const lastIdx = state.moveHistory.pop();
    if (lastIdx !== undefined) {
      state.board[lastIdx] = null;
      cells[lastIdx].textContent = '';
      cells[lastIdx].className = 'cell';
    }
  }

  // Switch current player back
  if (state.gameMode === 'pvp') {
    state.currentPlayer = state.currentPlayer === 'X' ? 'O' : 'X';
  } else {
    state.currentPlayer = state.playerMarker;
  }

  playSound('click');
  updateTurnUI();
  updateUndoBtn();
}

function setGameMode(mode) {
  if (state.gameMode === mode) return;
  state.gameMode = mode;
  playSound('click');

  if (mode === 'ai') {
    modeAIBtn.classList.add('active');
    modeAIBtn.setAttribute('aria-checked', 'true');
    modePvpBtn.classList.remove('active');
    modePvpBtn.setAttribute('aria-checked', 'false');
    aiConfigPanel.style.display = 'flex';
  } else {
    modePvpBtn.classList.add('active');
    modePvpBtn.setAttribute('aria-checked', 'true');
    modeAIBtn.classList.remove('active');
    modeAIBtn.setAttribute('aria-checked', 'false');
    aiConfigPanel.style.display = 'none';
  }

  startNewRound();
}

function setPlayerMarker(marker) {
  if (state.playerMarker === marker) return;
  state.playerMarker = marker;
  state.aiMarker = marker === 'X' ? 'O' : 'X';
  playSound('click');

  pickXBtn.classList.toggle('active', marker === 'X');
  pickXBtn.setAttribute('aria-checked', marker === 'X');
  pickOBtn.classList.toggle('active', marker === 'O');
  pickOBtn.setAttribute('aria-checked', marker === 'O');

  startNewRound();
}

// ==========================================
// EVENT LISTENERS INITIALIZATION
// ==========================================

// Cell clicks & keyboard enter
cells.forEach((cell, idx) => {
  cell.addEventListener('click', () => handleCellClick(idx));
  cell.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleCellClick(idx);
    }
  });
});

// Mode buttons
modeAIBtn.addEventListener('click', () => setGameMode('ai'));
modePvpBtn.addEventListener('click', () => setGameMode('pvp'));

// AI difficulty
aiDifficultySelect.addEventListener('change', (e) => {
  state.aiDifficulty = e.target.value;
  playSound('click');
});

// Marker selection
pickXBtn.addEventListener('click', () => setPlayerMarker('X'));
pickOBtn.addEventListener('click', () => setPlayerMarker('O'));

// Action buttons
restartBtn.addEventListener('click', () => {
  playSound('click');
  startNewRound();
});

undoBtn.addEventListener('click', undoLastMove);
resetScoresBtn.addEventListener('click', resetScores);

modalNextRoundBtn.addEventListener('click', () => {
  playSound('click');
  startNewRound();
});
modalCloseBtn.addEventListener('click', hideModal);

// Sound toggle
soundToggleBtn.addEventListener('click', () => {
  state.soundEnabled = !state.soundEnabled;
  soundIcon.textContent = state.soundEnabled ? '🔊' : '🔇';
  soundToggleBtn.title = state.soundEnabled ? 'Mute Sound' : 'Enable Sound';
  if (state.soundEnabled) {
    playSound('click');
  }
});

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
  hideStrikeLine();
  startNewRound();
});
