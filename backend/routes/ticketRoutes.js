const router = require('express').Router();
const {
  createTicket,
  getMyTicket,
  getMyHistory,
  cancelTicket,
} = require('../controllers/ticketController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.post('/', createTicket);
router.get('/my-ticket', getMyTicket);
router.get('/my-history', getMyHistory);
router.patch('/:id/cancel', cancelTicket);

module.exports = router;
