import assert from "node:assert/strict";
import test from "node:test";
import {
  createTimerState,
  formatTime,
  getNextPhase,
  pauseTimer,
  PHASE_DURATIONS,
  PHASES,
  resetTimer,
  adjustTimer,
  adjustTimerMinutes,
  setTimerDuration,
  setTimerMinutes,
  startTimer,
  tickTimer,
} from "./timer.js";

test("starts with a 25-minute focus session", () => {
  assert.deepEqual(createTimerState(), {
    phase: PHASES.FOCUS,
    remainingSeconds: 25 * 60,
    isRunning: false,
  });
});

test("alternates focus and short-break phases", () => {
  assert.equal(getNextPhase(PHASES.FOCUS), PHASES.SHORT_BREAK);
  assert.equal(getNextPhase(PHASES.SHORT_BREAK), PHASES.FOCUS);
  assert.equal(PHASE_DURATIONS[PHASES.SHORT_BREAK], 5 * 60);
  assert.equal("longBreak" in PHASE_DURATIONS, false);
});

test("counts down while running and starts the short break at focus completion", () => {
  const almostDone = {
    phase: PHASES.FOCUS,
    remainingSeconds: 1,
    isRunning: true,
  };

  assert.deepEqual(tickTimer({ ...almostDone, remainingSeconds: 2 }), {
    ...almostDone,
    remainingSeconds: 1,
  });
  assert.deepEqual(tickTimer(almostDone), {
    phase: PHASES.SHORT_BREAK,
    remainingSeconds: 5 * 60,
    isRunning: true,
  });
});

test("does not count down while paused", () => {
  const paused = {
    phase: PHASES.SHORT_BREAK,
    remainingSeconds: 90,
    isRunning: false,
  };

  assert.deepEqual(tickTimer(paused), paused);
});

test("start, pause, and reset preserve phase behavior", () => {
  const started = startTimer({
    phase: PHASES.SHORT_BREAK,
    remainingSeconds: 42,
    isRunning: false,
  });

  assert.equal(started.isRunning, true);
  assert.deepEqual(pauseTimer(started), { ...started, isRunning: false });
  assert.deepEqual(resetTimer(started), {
    phase: PHASES.SHORT_BREAK,
    remainingSeconds: PHASE_DURATIONS[PHASES.SHORT_BREAK],
    isRunning: false,
  });
});

test("formats time without wrapping after an hour", () => {
  assert.equal(formatTime(0), "00:00");
  assert.equal(formatTime(5 * 60 + 9), "05:09");
  assert.equal(formatTime(60 * 60), "60:00");
});

test("adjusts timer values by seconds or minutes and never goes below one second", () => {
  const state = {
    phase: PHASES.FOCUS,
    remainingSeconds: 60,
    isRunning: false,
  };

  assert.deepEqual(adjustTimer(state, 30), { ...state, remainingSeconds: 90, durationSeconds: 90 });
  assert.deepEqual(adjustTimer(state, -60), { ...state, remainingSeconds: 1, durationSeconds: 1 });
  assert.deepEqual(adjustTimerMinutes(state, 2), { ...state, remainingSeconds: 180, durationSeconds: 180 });
  assert.deepEqual(adjustTimerMinutes(state, -2), { ...state, remainingSeconds: 1, durationSeconds: 1 });
});

test("sets a custom timer duration and reset restores it", () => {
  const state = setTimerMinutes(
    {
      phase: PHASES.FOCUS,
      remainingSeconds: 25 * 60,
      isRunning: false,
    },
    45,
  );

  assert.equal(state.remainingSeconds, 45 * 60);
  assert.equal(state.durationSeconds, 45 * 60);
  assert.deepEqual(resetTimer(state), {
    phase: PHASES.FOCUS,
    remainingSeconds: 45 * 60,
    isRunning: false,
  });
});

test("rejects invalid timer values", () => {
  assert.throws(() => createTimerState("longBreak"), RangeError);
  assert.throws(() => formatTime(-1), RangeError);
  assert.throws(() => formatTime(1.5), RangeError);
  assert.throws(() => adjustTimer(createTimerState(), 1.5), RangeError);
  assert.throws(() => adjustTimerMinutes(createTimerState(), 1.5), RangeError);
  assert.throws(() => setTimerDuration(createTimerState(), 0), RangeError);
  assert.throws(() => setTimerMinutes(createTimerState(), -1), RangeError);
});
