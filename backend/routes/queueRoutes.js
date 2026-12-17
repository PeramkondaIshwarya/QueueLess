const router = require('express').Router();
const { getStatus } = require('../controllers/queueController');

router.get('/status', getStatus);

module.exports = router;
