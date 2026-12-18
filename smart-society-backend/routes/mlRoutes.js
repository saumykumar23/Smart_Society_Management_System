const express = require('express');
const router = express.Router();
const mlController = require('../controllers/mlController');

router.post('/complaint-category', mlController.predictCategory);
router.post('/complaint-priority', mlController.predictPriority);
router.post('/maintenance-cost', mlController.predictMaintenanceCost);
router.post('/utility-usage', mlController.predictUtilityUsage);
router.post('/visitor-traffic', mlController.predictVisitorTraffic);
router.get('/insights/summary', mlController.getInsightsSummary);

module.exports = router;

