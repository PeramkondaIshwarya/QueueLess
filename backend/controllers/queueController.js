const Ticket = require('../models/Ticket');
const asyncHandler = require('../utils/asyncHandler');
const { todayString, getAvgServiceMinutes } = require('../utils/queue');
const { getQueueStats } = require('../utils/ticketView');

// GET /api/queue/status - public, used by the landing page and dashboards.
exports.getStatus = asyncHandler(async (req, res) => {
  const queueDate = todayString();
  const [stats, serving] = await Promise.all([
    getQueueStats(queueDate),
    Ticket.findOne({ queueDate, status: 'serving' }),
  ]);
  res.json({
    success: true,
    queueDate,
    nowServing: serving ? serving.tokenLabel : null,
    waiting: stats.waiting,
    completed: stats.completed,
    cancelled: stats.cancelled,
    avgServiceMinutes: getAvgServiceMinutes(),
  });
});
