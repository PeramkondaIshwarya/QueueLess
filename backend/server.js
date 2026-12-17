require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const { notFound, errorHandler } = require('./middleware/error');
const User = require('./models/User');
const Ticket = require('./models/Ticket');
const QueueCounter = require('./models/QueueCounter');

const app = express();

app.use(cors({ origin: (process.env.CLIENT_URL || 'http://localhost:5173').split(',') }));
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ success: true, status: 'ok' }));
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/queue', require('./routes/queueRoutes'));
app.use('/api/tickets', require('./routes/ticketRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));

app.use(notFound);
app.use(errorHandler);

const start = async () => {
  if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is not defined in .env');
  await connectDB();
  // Make sure the unique indexes exist before accepting traffic.
  await Promise.all([User.init(), Ticket.init(), QueueCounter.init()]);
  const port = process.env.PORT || 5000;
  app.listen(port, () => console.log(`QueueLess API running on port ${port}`));
};

start().catch((err) => {
  console.error('Failed to start server:', err.message);
  process.exit(1);
});
