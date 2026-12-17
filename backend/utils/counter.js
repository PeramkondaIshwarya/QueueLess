const QueueCounter = require('../models/QueueCounter');

/**
 * Atomically reserves the next token number for a queue day.
 * $inc is atomic, so concurrent requests always receive distinct numbers.
 * If two requests race to create the day's counter, the unique index makes one fail
 * with E11000; retrying then simply increments the document that now exists.
 */
const nextTokenNumber = async (queueDate) => {
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      const counter = await QueueCounter.findOneAndUpdate(
        { queueDate },
        { $inc: { lastTokenNumber: 1 } },
        { new: true, upsert: true }
      );
      return counter.lastTokenNumber;
    } catch (err) {
      if (err.code !== 11000 || attempt === 2) throw err;
    }
  }
  return null;
};

module.exports = { nextTokenNumber };
