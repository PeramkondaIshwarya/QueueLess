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
  // 18:29 UTC is 23:59 IST; 18:31 UTC is 00:01 IST the next day
  assert.strictEqual(todayString(new Date('2026-03-01T18:29:00Z')), '2026-03-01');
  assert.strictEqual(todayString(new Date('2026-03-01T18:31:00Z')), '2026-03-02');
});
