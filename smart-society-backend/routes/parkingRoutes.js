const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/parkingController');
const { verifyToken } = require('../middleware/authMiddleware');

router.use(verifyToken);
router.get('/', ctrl.getAll);
router.put('/:id/assign', ctrl.assign);
router.put('/:id/vacate', ctrl.vacate);

module.exports = router;
