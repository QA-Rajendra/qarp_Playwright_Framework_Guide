const express = require('express');
const stepController = require('../controllers/stepController');

const router = express.Router();

router.get('/', stepController.listSteps);
router.get('/search', stepController.searchSteps);
router.get('/:stepId', stepController.getStep);

module.exports = router;
