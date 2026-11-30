/**
 * Precision Stopwatch Application
 * Handles high-precision timing, lap recording, lap statistics,
 * theme switching, audio feedback, and keyboard controls.
 */

(function () {
  'use strict';

  // --- DOM Elements ---
  const hoursGroup = document.getElementById('hoursGroup');
  const hoursEl = document.getElementById('hours');
  const minutesEl = document.getElementById('minutes');
  const secondsEl = document.getElementById('seconds');
  const millisecondsEl = document.getElementById('milliseconds');

  const currentLapIndicator = document.getElementById('currentLapIndicator');
  const lapMinutesEl = document.getElementById('lapMinutes');
  const lapSecondsEl = document.getElementById('lapSeconds');
  const lapMillisecondsEl = document.getElementById('lapMilliseconds');

  const dialProgress = document.getElementById('dialProgress');

  const startPauseBtn = document.getElementById('startPauseBtn');
  const startPauseText = document.getElementById('startPauseText');
  const playIcon = document.getElementById('playIcon');
  const pauseIcon = document.getElementById('pauseIcon');

  const lapBtn = document.getElementById('lapBtn');
  const resetBtn = document.getElementById('resetBtn');

  const fastestLapStat = document.getElementById('fastestLapStat');
  const slowestLapStat = document.getElementById('slowestLapStat');
  const averageLapStat = document.getElementById('averageLapStat');

  const lapCounterBadge = document.getElementById('lapCounterBadge');
  const lapsList = document.getElementById('lapsList');
  const emptyState = document.getElementById('emptyState');
  const copyLapsBtn = document.getElementById('copyLapsBtn');
  const clearLapsBtn = document.getElementById('clearLapsBtn');

  const soundToggleBtn = document.getElementById('soundToggleBtn');
  const soundOnIcon = document.getElementById('soundOnIcon');
  const soundOffIcon = document.getElementById('soundOffIcon');

  const themeToggleBtn = document.getElementById('themeToggleBtn');
  const sunIcon = document.getElementById('sunIcon');
  const moonIcon = document.getElementById('moonIcon');

  const toast = document.getElementById('toast');

  // --- Constants & Variables ---
  const DIAL_CIRCUMFERENCE = 2 * Math.PI * 145; // ~911.06 px
  dialProgress.style.strokeDasharray = `${DIAL_CIRCUMFERENCE}`;
  dialProgress.style.strokeDashoffset = `${DIAL_CIRCUMFERENCE}`;

  let isRunning = false;
  let startTime = 0;
  let accumulatedTime = 0;
  let animationFrameId = null;

  let laps = []; // Array of { id, duration, totalTime }
  let lastLapTimestamp = 0;

  // Sound and Theme preferences
  let isMuted = localStorage.getItem('chrono_sound_muted') === 'true';
  let currentTheme = localStorage.getItem('chrono_theme') || 'dark';

  // --- Web Audio API Setup ---
  let audioCtx = null;

  function initAudio() {
    if (!audioCtx && (window.AudioContext || window.webkitAudioContext)) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AudioContextClass();
    }
  }

  function playTone(freq, type = 'sine', duration = 0.08, startDelay = 0) {
    if (isMuted) return;
    try {
      initAudio();
      if (!audioCtx) return;
      if (audioCtx.state === 'suspended') {
        audioCtx.resume();
      }

      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();

      const startTime = audioCtx.currentTime + startDelay;
      osc.type = type;
      osc.frequency.setValueAtTime(freq, startTime);

      gain.gain.setValueAtTime(0.12, startTime);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

      osc.connect(gain);
      gain.connect(audioCtx.destination);

      osc.start(startTime);
      osc.stop(startTime + duration);
    } catch (e) {
      // AudioContext could be blocked by browser policy before first interaction
    }
  }

  function playSound(action) {
    switch (action) {
      case 'start':
        playTone(660, 'sine', 0.06);
        playTone(880, 'sine', 0.09, 0.06);
        break;
      case 'pause':
        playTone(580, 'triangle', 0.08);
        break;
      case 'lap':
        playTone(987, 'sine', 0.08);
        break;
      case 'reset':
        playTone(440, 'sine', 0.06);
        playTone(330, 'sine', 0.1, 0.06);
        break;
    }
  }

  // --- Time Formatter Utilities ---
  function parseTime(ms) {
    const totalSeconds = Math.floor(ms / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    const hundredths = Math.floor((ms % 1000) / 10);

    return {
      hours: String(hours).padStart(2, '0'),
      minutes: String(minutes).padStart(2, '0'),
      seconds: String(seconds).padStart(2, '0'),
      hundredths: String(hundredths).padStart(2, '0'),
      hasHours: hours > 0
    };
  }

  function formatTime(ms, includeHours = false) {
    const t = parseTime(ms);
    if (includeHours || t.hasHours) {
      return `${t.hours}:${t.minutes}:${t.seconds}.${t.hundredths}`;
    }
    return `${t.minutes}:${t.seconds}.${t.hundredths}`;
  }

  // --- Core Timer Operations ---
  function updateDisplay(currentTime) {
    const t = parseTime(currentTime);

    // Toggle hours visibility if >= 1 hour
    if (t.hasHours) {
      hoursGroup.classList.remove('hidden');
      hoursEl.textContent = t.hours;
    } else {
      hoursGroup.classList.add('hidden');
    }

    minutesEl.textContent = t.minutes;
    secondsEl.textContent = t.seconds;
    millisecondsEl.textContent = t.hundredths;

    // Update Split / Current Lap duration display
    const currentLapDuration = currentTime - lastLapTimestamp;
    const lapT = parseTime(currentLapDuration);
    lapMinutesEl.textContent = lapT.minutes;
    lapSecondsEl.textContent = lapT.seconds;
    lapMillisecondsEl.textContent = lapT.hundredths;

    // Circular dial progress: 1 full rotation per 60 seconds
    const secondsFraction = (currentTime % 60000) / 60000;
    const offset = DIAL_CIRCUMFERENCE - (secondsFraction * DIAL_CIRCUMFERENCE);
    dialProgress.style.strokeDashoffset = `${offset}`;
  }

  function tick() {
    if (!isRunning) return;
    const now = Date.now();
    const currentElapsed = accumulatedTime + (now - startTime);
    updateDisplay(currentElapsed);
    animationFrameId = requestAnimationFrame(tick);
  }

  function start() {
    if (isRunning) return;
    isRunning = true;
    startTime = Date.now();

    // Toggle Button UI
    startPauseBtn.classList.remove('start');
    startPauseBtn.classList.add('pause');
    startPauseText.textContent = 'Pause';
    playIcon.classList.add('hidden');
    pauseIcon.classList.remove('hidden');

    // Enable Lap, disable Reset while active
    lapBtn.disabled = false;
    resetBtn.disabled = true;

    playSound('start');
    animationFrameId = requestAnimationFrame(tick);
  }

  function pause() {
    if (!isRunning) return;
    isRunning = false;
    accumulatedTime += Date.now() - startTime;
    cancelAnimationFrame(animationFrameId);

    // Toggle Button UI
    startPauseBtn.classList.remove('pause');
    startPauseBtn.classList.add('start');
    startPauseText.textContent = 'Resume';
    pauseIcon.classList.add('hidden');
    playIcon.classList.remove('hidden');

    // Disable Lap, enable Reset
    lapBtn.disabled = true;
    resetBtn.disabled = false;

    playSound('pause');
  }

  function toggleStartPause() {
    if (isRunning) {
      pause();
    } else {
      start();
    }
  }

  function reset() {
    if (isRunning) return;

    isRunning = false;
    accumulatedTime = 0;
    startTime = 0;
    lastLapTimestamp = 0;
    laps = [];

    cancelAnimationFrame(animationFrameId);

    // Reset Time Display
    hoursGroup.classList.add('hidden');
    hoursEl.textContent = '00';
    minutesEl.textContent = '00';
    secondsEl.textContent = '00';
    millisecondsEl.textContent = '00';

    lapMinutesEl.textContent = '00';
    lapSecondsEl.textContent = '00';
    lapMillisecondsEl.textContent = '00';
    currentLapIndicator.textContent = 'Lap 1';

    // Reset Progress Dial
    dialProgress.style.strokeDashoffset = `${DIAL_CIRCUMFERENCE}`;

    // Reset Buttons
    startPauseBtn.classList.remove('pause');
    startPauseBtn.classList.add('start');
    startPauseText.textContent = 'Start';
    pauseIcon.classList.add('hidden');
    playIcon.classList.remove('hidden');

    lapBtn.disabled = true;
    resetBtn.disabled = true;

    // Reset Laps UI
    renderLaps();
    updateStats();

    playSound('reset');
    showToast('Stopwatch reset');
  }

  // --- Lap Recording & Rendering ---
  function recordLap() {
    if (!isRunning) return;

    const currentTotal = accumulatedTime + (Date.now() - startTime);
    const lapDuration = currentTotal - lastLapTimestamp;
    lastLapTimestamp = currentTotal;

    const lapNumber = laps.length + 1;
    laps.unshift({
      id: lapNumber,
      duration: lapDuration,
      totalTime: currentTotal
    });

    currentLapIndicator.textContent = `Lap ${lapNumber + 1}`;

    renderLaps();
    updateStats();
    playSound('lap');
  }

  function getFastestAndSlowestLapIds() {
    if (laps.length < 2) return { fastestId: null, slowestId: null };

    let fastest = laps[0];
    let slowest = laps[0];

    for (const lap of laps) {
      if (lap.duration < fastest.duration) fastest = lap;
      if (lap.duration > slowest.duration) slowest = lap;
    }

    if (fastest.duration === slowest.duration) {
      return { fastestId: null, slowestId: null };
    }

    return { fastestId: fastest.id, slowestId: slowest.id };
  }

  function renderLaps() {
    const lapCount = laps.length;
    lapCounterBadge.textContent = `${lapCount} lap${lapCount === 1 ? '' : 's'}`;

    if (lapCount === 0) {
      lapsList.innerHTML = '';
      lapsList.appendChild(emptyState);
      copyLapsBtn.disabled = true;
      clearLapsBtn.disabled = true;
      return;
    }

    copyLapsBtn.disabled = false;
    clearLapsBtn.disabled = false;

    const { fastestId, slowestId } = getFastestAndSlowestLapIds();

    lapsList.innerHTML = laps.map(lap => {
      let statusClass = '';
      let badgeTag = '';

      if (lap.id === fastestId) {
        statusClass = 'fastest';
        badgeTag = '<span class="lap-tag">Fastest</span>';
      } else if (lap.id === slowestId) {
        statusClass = 'slowest';
        badgeTag = '<span class="lap-tag">Slowest</span>';
      }

      return `
        <li class="lap-item ${statusClass}" data-lap-id="${lap.id}">
          <span class="lap-id-badge">
            Lap ${String(lap.id).padStart(2, '0')}
            ${badgeTag}
          </span>
          <span class="lap-split-time">+${formatTime(lap.duration)}</span>
          <span class="lap-total-time">${formatTime(lap.totalTime)}</span>
        </li>
      `;
    }).join('');
  }

  function updateStats() {
    if (laps.length === 0) {
      fastestLapStat.textContent = '--:--.--';
      slowestLapStat.textContent = '--:--.--';
      averageLapStat.textContent = '--:--.--';
      return;
    }

    let fastest = laps[0].duration;
    let slowest = laps[0].duration;
    let totalDuration = 0;

    laps.forEach(lap => {
      if (lap.duration < fastest) fastest = lap.duration;
      if (lap.duration > slowest) slowest = lap.duration;
      totalDuration += lap.duration;
    });

    const average = totalDuration / laps.length;

    fastestLapStat.textContent = formatTime(fastest);
    slowestLapStat.textContent = formatTime(slowest);
    averageLapStat.textContent = formatTime(average);
  }

  function clearLaps() {
    if (laps.length === 0) return;
    laps = [];
    currentLapIndicator.textContent = 'Lap 1';
    renderLaps();
    updateStats();
    showToast('Laps cleared');
  }

  function copyLapsToClipboard() {
    if (laps.length === 0) return;

    let output = `--- CHRONOPRECISION LAP TIMES ---\n`;
    output += `Lap\t\tSplit Time\t\tTotal Elapsed\n`;

    // Copy in ascending order (Lap 1 first)
    const ascendingLaps = [...laps].reverse();
    ascendingLaps.forEach(lap => {
      output += `Lap ${lap.id}\t\t+${formatTime(lap.duration)}\t\t${formatTime(lap.totalTime)}\n`;
    });

    navigator.clipboard.writeText(output).then(() => {
      showToast('Laps copied to clipboard!');
    }).catch(() => {
      showToast('Failed to copy laps.');
    });
  }

  // --- Theme Toggle ---
  function applyTheme(theme) {
    document.body.setAttribute('data-theme', theme);
    localStorage.setItem('chrono_theme', theme);
    if (theme === 'light') {
      sunIcon.classList.remove('hidden');
      moonIcon.classList.add('hidden');
    } else {
      sunIcon.classList.add('hidden');
      moonIcon.classList.remove('hidden');
    }
  }

  function toggleTheme() {
    currentTheme = currentTheme === 'dark' ? 'light' : 'dark';
    applyTheme(currentTheme);
  }

  // --- Sound Toggle ---
  function updateSoundUI() {
    if (isMuted) {
      soundOnIcon.classList.add('hidden');
      soundOffIcon.classList.remove('hidden');
      soundToggleBtn.setAttribute('title', 'Unmute Sound');
    } else {
      soundOnIcon.classList.remove('hidden');
      soundOffIcon.classList.add('hidden');
      soundToggleBtn.setAttribute('title', 'Mute Sound');
    }
  }

  function toggleSound() {
    isMuted = !isMuted;
    localStorage.setItem('chrono_sound_muted', isMuted);
    updateSoundUI();
    if (!isMuted) {
      playTone(880, 'sine', 0.08);
      showToast('Sound unmuted');
    } else {
      showToast('Sound muted');
    }
  }

  // --- Toast Notification Helper ---
  let toastTimeout = null;
  function showToast(message) {
    clearTimeout(toastTimeout);
    toast.textContent = message;
    toast.classList.remove('hidden');

    toastTimeout = setTimeout(() => {
      toast.classList.add('hidden');
    }, 2200);
  }

  // --- Keyboard Shortcuts ---
  function handleKeyDown(e) {
    // Ignore keyboard shortcuts if the user is typing in any input/textarea
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

    if (e.code === 'Space') {
      e.preventDefault();
      toggleStartPause();
    } else if (e.code === 'KeyL') {
      e.preventDefault();
      if (!lapBtn.disabled) {
        recordLap();
      }
    } else if (e.code === 'KeyR') {
      e.preventDefault();
      if (!resetBtn.disabled) {
        reset();
      }
    }
  }

  // --- Event Listeners Initialization ---
  function init() {
    // Button clicks
    startPauseBtn.addEventListener('click', toggleStartPause);
    lapBtn.addEventListener('click', recordLap);
    resetBtn.addEventListener('click', reset);
    clearLapsBtn.addEventListener('click', clearLaps);
    copyLapsBtn.addEventListener('click', copyLapsToClipboard);
    themeToggleBtn.addEventListener('click', toggleTheme);
    soundToggleBtn.addEventListener('click', toggleSound);

    // Keyboard controls
    window.addEventListener('keydown', handleKeyDown);

    // Initial setups
    applyTheme(currentTheme);
    updateSoundUI();
  }

  // Bootstrapping
  init();
})();
