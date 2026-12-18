const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/billController');
const { verifyToken } = require('../middleware/authMiddleware');

router.use(verifyToken);
router.get('/', ctrl.getAll);
router.put('/:id/pay', ctrl.markPaid);

module.exports = router;
