const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/bookingController');
const { verifyToken } = require('../middleware/authMiddleware');

router.use(verifyToken);
router.get('/facilities', ctrl.getFacilities);
router.get('/', ctrl.getAll);
router.post('/', ctrl.create);
router.put('/:id/status', ctrl.updateStatus);

module.exports = router;
