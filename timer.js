export const PHASES = Object.freeze({
  FOCUS: "focus",
  SHORT_BREAK: "shortBreak",
});

export const PHASE_DURATIONS = Object.freeze({
  [PHASES.FOCUS]: 25 * 60,
  [PHASES.SHORT_BREAK]: 5 * 60,
});

export const PHASE_LABELS = Object.freeze({
  [PHASES.FOCUS]: "Focus session",
  [PHASES.SHORT_BREAK]: "Short break",
});

const NEXT_PHASE = Object.freeze({
  [PHASES.FOCUS]: PHASES.SHORT_BREAK,
  [PHASES.SHORT_BREAK]: PHASES.FOCUS,
});

function assertPhase(phase) {
  if (!Object.hasOwn(PHASE_DURATIONS, phase)) {
    throw new RangeError(`Unknown timer phase: ${phase}`);
  }
}

function assertTimerState(state) {
  if (state === null || typeof state !== "object") {
    throw new TypeError("Timer state must be an object.");
  }

  assertPhase(state.phase);

  if (!Number.isInteger(state.remainingSeconds) || state.remainingSeconds < 1) {
    throw new RangeError("Remaining time must be a positive whole number of seconds.");
  }

  if (typeof state.isRunning !== "boolean") {
    throw new TypeError("Timer running state must be a boolean.");
  }
}

export function createTimerState(phase = PHASES.FOCUS) {
  assertPhase(phase);

  return {
    phase,
    remainingSeconds: PHASE_DURATIONS[phase],
    isRunning: false,
  };
}

export function getNextPhase(phase) {
  assertPhase(phase);
  return NEXT_PHASE[phase];
}

export function startTimer(state) {
  assertTimerState(state);
  return { ...state, isRunning: true };
}

export function pauseTimer(state) {
  assertTimerState(state);
  return { ...state, isRunning: false };
}

export function resetTimer(state) {
  assertTimerState(state);
  return {
    phase: state.phase,
    remainingSeconds: PHASE_DURATIONS[state.phase],
    isRunning: false,
  };
}

export function tickTimer(state) {
  assertTimerState(state);

  if (!state.isRunning) {
    return { ...state };
  }

  if (state.remainingSeconds > 1) {
    return { ...state, remainingSeconds: state.remainingSeconds - 1 };
  }

  const phase = getNextPhase(state.phase);
  return {
    phase,
    remainingSeconds: PHASE_DURATIONS[phase],
    isRunning: true,
  };
}

export function formatTime(totalSeconds) {
  if (!Number.isInteger(totalSeconds) || totalSeconds < 0) {
    throw new RangeError("Time must be a non-negative whole number of seconds.");
  }

  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}
