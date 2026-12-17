import {
  createTimerState,
  formatTime,
  pauseTimer,
  PHASE_LABELS,
  startTimer,
  tickTimer,
  resetTimer,
} from "./timer.js";

const sessionTitle = document.getElementById("session-title");
const phaseLabel = document.getElementById("phase-label");
const countdown = document.getElementById("countdown");
const startButton = document.getElementById("start-button");
const pauseButton = document.getElementById("pause-button");
const resetButton = document.getElementById("reset-button");
const message = document.getElementById("message");

let timerState = createTimerState();
let intervalId = null;

function setSessionTitle() {
  const label = new URLSearchParams(document.location.hash.slice(1)).get("label")?.trim();
  const title = label || "Focus session";

  sessionTitle.textContent = title;
  document.title = label ? `${title} · Focus Timer` : "Focus Timer";
}

function render() {
  phaseLabel.textContent = PHASE_LABELS[timerState.phase];
  countdown.textContent = formatTime(timerState.remainingSeconds);
  countdown.setAttribute(
    "aria-label",
    `${Math.floor(timerState.remainingSeconds / 60)} minutes ${timerState.remainingSeconds % 60} seconds remaining`,
  );
  startButton.disabled = timerState.isRunning;
  pauseButton.disabled = !timerState.isRunning;
}

function showTimerError(error) {
  if (!(error instanceof TypeError || error instanceof RangeError)) {
    throw error;
  }

  message.textContent = `Timer could not be updated: ${error.message}`;
  message.hidden = false;
}

function updateInterval() {
  if (timerState.isRunning && intervalId === null) {
    intervalId = window.setInterval(() => {
      try {
        timerState = tickTimer(timerState);
        render();
      } catch (error) {
        window.clearInterval(intervalId);
        intervalId = null;
        timerState = pauseTimer(timerState);
        render();
        showTimerError(error);
      }
    }, 1000);
  } else if (!timerState.isRunning && intervalId !== null) {
    window.clearInterval(intervalId);
    intervalId = null;
  }
}

function applyAction(action) {
  try {
    timerState = action(timerState);
    message.textContent = "";
    message.hidden = true;
    render();
    updateInterval();
  } catch (error) {
    showTimerError(error);
  }
}

setSessionTitle();
render();

startButton.addEventListener("click", () => applyAction(startTimer));
pauseButton.addEventListener("click", () => applyAction(pauseTimer));
resetButton.addEventListener("click", () => applyAction(resetTimer));
