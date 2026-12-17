const mongoose = require('mongoose');
const Ticket = require('../models/Ticket');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { nextTokenNumber } = require('../utils/counter');
const { todayString, formatToken } = require('../utils/queue');
const { withPosition } = require('../utils/ticketView');

// POST /api/tickets - generate a token for today's queue.
exports.createTicket = asyncHandler(async (req, res) => {
  if (req.user.role !== 'customer') throw new ApiError(403, 'Only customers can generate tokens');

  const queueDate = todayString();
  const existing = await Ticket.findOne({ userId: req.user._id, queueDate, isActive: true });
  if (existing) throw new ApiError(409, `You already have an active ticket (${existing.tokenLabel})`);

  const tokenNumber = await nextTokenNumber(queueDate);
  let ticket;
  try {
    ticket = await Ticket.create({
      tokenNumber,
      tokenLabel: formatToken(tokenNumber),
      userId: req.user._id,
      queueDate,
    });
  } catch (err) {
    // Two simultaneous clicks by the same user: the partial unique index rejects the second.
    if (err.code === 11000) throw new ApiError(409, 'You already have an active ticket');
    throw err;
  }
  res.status(201).json({ success: true, ticket: await withPosition(ticket) });
});

// GET /api/tickets/my-ticket - today's active ticket (or null).
exports.getMyTicket = asyncHandler(async (req, res) => {
  const ticket = await Ticket.findOne({
    userId: req.user._id,
    queueDate: todayString(),
    isActive: true,
  });
  res.json({ success: true, ticket: ticket ? await withPosition(ticket) : null });
});

// GET /api/tickets/my-history
exports.getMyHistory = asyncHandler(async (req, res) => {
  const tickets = await Ticket.find({ userId: req.user._id }).sort({ createdAt: -1 }).limit(50);
  res.json({ success: true, tickets });
});

// PATCH /api/tickets/:id/cancel
exports.cancelTicket = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) throw new ApiError(400, 'Invalid ticket id');

  const ticket = await Ticket.findById(id);
  if (!ticket) throw new ApiError(404, 'Ticket not found');
  if (!ticket.userId.equals(req.user._id)) throw new ApiError(403, 'This is not your ticket');
  if (ticket.status !== 'waiting') {
    throw new ApiError(400, `A ${ticket.status} ticket cannot be cancelled`);
  }

  // Conditional update guards against the admin calling the ticket at the same moment.
  const updated = await Ticket.findOneAndUpdate(
    { _id: id, status: 'waiting' },
    { status: 'cancelled', isActive: false, completedAt: new Date() },
    { new: true }
  );
  if (!updated) throw new ApiError(409, 'Your ticket was just called and can no longer be cancelled');
  res.json({ success: true, ticket: updated });
});
