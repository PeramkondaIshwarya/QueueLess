const test = require('node:test');
const assert = require('node:assert');
const { formatToken, estimateWait, todayString } = require('../utils/queue');

test('formatToken pads token numbers to three digits', () => {
  assert.strictEqual(formatToken(1), 'Q001');
  assert.strictEqual(formatToken(24), 'Q024');
  assert.strictEqual(formatToken(1000), 'Q1000');
});

test('estimateWait multiplies people ahead by average service time', () => {
  assert.strictEqual(estimateWait(4, 5), 20);
  assert.strictEqual(estimateWait(0, 5), 0);
  assert.strictEqual(estimateWait(-2, 5), 0);
});

test('todayString returns a YYYY-MM-DD queue date', () => {
  assert.match(todayString(), /^\d{4}-\d{2}-\d{2}$/);
});

test('todayString rolls over at midnight in the configured timezone', () => {
  process.env.APP_TIMEZONE = 'Asia/Kolkata';
  // 18:29 UTC is 23:59 IST on 2026-03-01; 18:31 UTC is 00:01 IST next day
  assert.strictEqual(todayString(new Date('2026-03-01T18:29:00Z')), '2026-03-01');
  assert.strictEqual(todayString(new Date('2026-03-01T18:31:00Z')), '2026-03-02');
});

// ---- New: estimateWait edge cases ----
test('estimateWait clamps negative peopleAhead to 0', () => {
  assert.strictEqual(estimateWait(-5), 0);
});

test('estimateWait handles zero people ahead', () => {
  assert.strictEqual(estimateWait(0), 0);
});

test('estimateWait multiplies normally for positive inputs', () => {
  assert.strictEqual(estimateWait(4, 5), 20);
  assert.strictEqual(estimateWait(7, 2), 14);
});

test('estimateWait uses the environment default when avgMinutes is absent', () => {
  delete process.env.AVG_SERVICE_MINUTES;
  assert.strictEqual(estimateWait(3), 15); // 3 * 5
});

test('estimateWait accepts an explicit average even when env is set', () => {
  process.env.AVG_SERVICE_MINUTES = '10';
  assert.strictEqual(estimateWait(2, 10), 20);
});

test('estimateWait does not produce a negative result when avgMinutes is fractional', () => {
  process.env.AVG_SERVICE_MINUTES = '3.5';
  assert.strictEqual(estimateWait(1, 3.5), 3.5);
});

// ---- New: todayString timezone rollover edge cases ----
test('todayString returns YYYY-MM-DD in the configured timezone', () => {
  const res = todayString();
  assert.match(res, /^\d{4}-\d{2}-\d{2}$/);
});

test('todayString rolls over correctly around IST midnight', () => {
  process.env.APP_TIMEZONE = 'Asia/Kolkata';

  // 2026-03-01 18:29 UTC -> still 2026-03-01 in IST
  assert.strictEqual(todayString(new Date('2026-03-01T18:29:00Z')), '2026-03-01');

  // 2026-03-01 18:31 UTC -> crosses into next day in IST
  assert.strictEqual(todayString(new Date('2026-03-01T18:31:00Z')), '2026-03-02');

  // 2026-03-01 00:00 UTC -> 05:30 IST on the same day (still 2026-03-01)
  assert.strictEqual(todayString(new Date('2026-03-01T00:00:00Z')), '2026-03-01');

  // 2026-03-01 18:29 UTC -> 23:59 IST on the same day
  assert.strictEqual(todayString(new Date('2026-03-01T18:29:00Z')), '2026-03-01');

  // 2026-03-01 18:30 UTC -> 00:00 IST on the next day (2026-03-02)
  assert.strictEqual(todayString(new Date('2026-03-01T18:30:00Z')), '2026-03-02');
});
