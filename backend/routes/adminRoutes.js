const router = require('express').Router();
const admin = require('../controllers/adminController');
const { protect, restrictTo } = require('../middleware/auth');

router.use(protect, restrictTo('admin'));
router.get('/dashboard', admin.getDashboard);
router.get('/tickets', admin.getTickets);
router.patch('/next', admin.callNext);
router.patch('/:id/complete', admin.completeTicket);
router.patch('/:id/cancel', admin.cancelTicket);

module.exports = router;
