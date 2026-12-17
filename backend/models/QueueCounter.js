const mongoose = require('mongoose');

// One document per queue day; lastTokenNumber is incremented atomically with $inc.
const queueCounterSchema = new mongoose.Schema({
  queueDate: { type: String, required: true, unique: true },
  lastTokenNumber: { type: Number, default: 0 },
});

module.exports = mongoose.model('QueueCounter', queueCounterSchema);
