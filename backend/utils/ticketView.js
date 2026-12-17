const Ticket = require('../models/Ticket');
const { estimateWait } = require('./queue');

/** Adds live position data (people ahead, estimated wait) to a ticket. */
const withPosition = async (ticket) => {
  const view = ticket.toObject();
  if (ticket.status === 'waiting') {
    const ahead = await Ticket.countDocuments({
      queueDate: ticket.queueDate,
      status: 'waiting',
      tokenNumber: { $lt: ticket.tokenNumber },
    });
    view.peopleAhead = ahead;
    view.estimatedWaitMinutes = estimateWait(ahead);
  } else {
    view.peopleAhead = 0;
    view.estimatedWaitMinutes = 0;
  }
  return view;
};

/** Counts of today's tickets per status. */
const getQueueStats = async (queueDate) => {
  const rows = await Ticket.aggregate([
    { $match: { queueDate } },
    { $group: { _id: '$status', count: { $sum: 1 } } },
  ]);
  const stats = { waiting: 0, serving: 0, completed: 0, cancelled: 0 };
  rows.forEach((r) => {
    stats[r._id] = r.count;
  });
  return stats;
};

module.exports = { withPosition, getQueueStats };
