const express = require('express');
const router = express.Router();
const { residentChat, adminChat } = require('../controllers/chatbotController');
const { verifyToken } = require('../middleware/authMiddleware');

router.use(verifyToken);
router.post('/resident', residentChat);
router.post('/admin', adminChat);

module.exports = router;