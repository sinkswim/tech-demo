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

test("rejects invalid timer values", () => {
  assert.throws(() => createTimerState("longBreak"), RangeError);
  assert.throws(() => formatTime(-1), RangeError);
  assert.throws(() => formatTime(1.5), RangeError);
});
