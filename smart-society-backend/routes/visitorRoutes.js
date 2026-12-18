const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/visitorController');
const { verifyToken } = require('../middleware/authMiddleware');

router.use(verifyToken);
router.get('/', ctrl.getAll);
router.post('/', ctrl.create);
router.put('/:id/exit', ctrl.markExit);

module.exports = router;
