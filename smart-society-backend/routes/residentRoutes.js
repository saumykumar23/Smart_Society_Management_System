const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/residentController');
const { verifyToken } = require('../middleware/authMiddleware');

router.use(verifyToken);
router.get('/', ctrl.getAll);
router.get('/:id', ctrl.getById);
router.put('/:id', ctrl.update);
router.delete('/:id', ctrl.remove);

module.exports = router;
