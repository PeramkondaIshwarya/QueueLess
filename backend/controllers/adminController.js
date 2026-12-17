const mongoose = require('mongoose');
const Ticket = require('../models/Ticket');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { todayString } = require('../utils/queue');
const { getQueueStats } = require('../utils/ticketView');

const populateUser = (query) => query.populate('userId', 'name email');

const assertValidId = (id) => {
  if (!mongoose.isValidObjectId(id)) throw new ApiError(400, 'Invalid ticket id');
};

// GET /api/admin/dashboard
exports.getDashboard = asyncHandler(async (req, res) => {
  const queueDate = todayString();
  const [stats, serving, nextWaiting] = await Promise.all([
    getQueueStats(queueDate),
    populateUser(Ticket.findOne({ queueDate, status: 'serving' })),
    populateUser(Ticket.findOne({ queueDate, status: 'waiting' }).sort({ tokenNumber: 1 })),
  ]);
  res.json({ success: true, queueDate, stats, nowServing: serving, nextInQueue: nextWaiting });
});

// GET /api/admin/tickets?status=waiting
exports.getTickets = asyncHandler(async (req, res) => {
  const filter = { queueDate: todayString() };
  if (req.query.status) {
    if (!Ticket.STATUSES.includes(req.query.status)) throw new ApiError(400, 'Invalid status filter');
    filter.status = req.query.status;
  }
  const tickets = await populateUser(Ticket.find(filter).sort({ tokenNumber: 1 }));
  res.json({ success: true, tickets });
});

// PATCH /api/admin/next - completes the ticket being served, then calls the next waiting one.
exports.callNext = asyncHandler(async (req, res) => {
  const queueDate = todayString();

  await Ticket.findOneAndUpdate(
    { queueDate, status: 'serving' },
    { status: 'completed', isActive: false, completedAt: new Date() }
  );

  // Lowest waiting token number; the status filter means cancelled/completed tickets are never called.
  const next = await populateUser(
    Ticket.findOneAndUpdate(
      { queueDate, status: 'waiting' },
      { status: 'serving', calledAt: new Date() },
      { sort: { tokenNumber: 1 }, new: true }
    )
  );

  res.json({
    success: true,
    message: next ? `Now serving ${next.tokenLabel}` : 'No customers are waiting',
    nowServing: next,
  });
});

// PATCH /api/admin/:id/complete
exports.completeTicket = asyncHandler(async (req, res) => {
  assertValidId(req.params.id);
  const ticket = await Ticket.findOneAndUpdate(
    { _id: req.params.id, status: 'serving' },
    { status: 'completed', isActive: false, completedAt: new Date() },
    { new: true }
  );
  if (!ticket) throw new ApiError(400, 'Only the ticket currently being served can be completed');
  res.json({ success: true, ticket });
});

// PATCH /api/admin/:id/cancel
exports.cancelTicket = asyncHandler(async (req, res) => {
  assertValidId(req.params.id);
  const ticket = await Ticket.findOneAndUpdate(
    { _id: req.params.id, status: { $in: ['waiting', 'serving'] } },
    { status: 'cancelled', isActive: false, completedAt: new Date() },
    { new: true }
  );
  if (!ticket) throw new ApiError(400, 'Only waiting or serving tickets can be cancelled');
  res.json({ success: true, ticket });
});
