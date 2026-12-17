const mongoose = require('mongoose');

const STATUSES = ['waiting', 'serving', 'completed', 'cancelled'];

const ticketSchema = new mongoose.Schema(
  {
    tokenNumber: { type: Number, required: true },
    tokenLabel: { type: String, required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    queueDate: { type: String, required: true },
    status: { type: String, enum: STATUSES, default: 'waiting' },
    // true while the ticket is waiting or serving; powers the "one active ticket" index.
    isActive: { type: Boolean, default: true },
    calledAt: Date,
    completedAt: Date,
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

// Token numbers are unique within a queue day.
ticketSchema.index({ queueDate: 1, tokenNumber: 1 }, { unique: true });
// A customer can hold only one active ticket per day (enforced by the database).
ticketSchema.index(
  { userId: 1, queueDate: 1 },
  { unique: true, partialFilterExpression: { isActive: true } }
);
// Only one ticket can be in the serving state per day (enforced by the database).
ticketSchema.index(
  { queueDate: 1 },
  { unique: true, partialFilterExpression: { status: 'serving' } }
);

const Ticket = mongoose.model('Ticket', ticketSchema);
Ticket.STATUSES = STATUSES;

module.exports = Ticket;
