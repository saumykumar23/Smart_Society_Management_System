const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/dashboardController');
const { verifyToken } = require('../middleware/authMiddleware');

router.use(verifyToken);
router.get('/admin', ctrl.getAdminStats);

module.exports = router;
