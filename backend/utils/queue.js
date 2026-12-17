// Pure helpers for queue calculations (unit tested in tests/queue.test.js).

const getAvgServiceMinutes = () => Number(process.env.AVG_SERVICE_MINUTES) || 5;

/** Queue day as YYYY-MM-DD in the configured timezone, so tokens reset at local midnight. */
const todayString = (date = new Date()) =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: process.env.APP_TIMEZONE || 'Asia/Kolkata',
  }).format(date);

/** 7 -> "Q007" */
const formatToken = (number) => `Q${String(number).padStart(3, '0')}`;

/** Estimated wait = people ahead x average service time. */
const estimateWait = (peopleAhead, avgMinutes = getAvgServiceMinutes()) =>
  Math.max(0, peopleAhead) * avgMinutes;

module.exports = { getAvgServiceMinutes, todayString, formatToken, estimateWait };
