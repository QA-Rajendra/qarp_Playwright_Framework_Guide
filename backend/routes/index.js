const express = require('express');
const healthRoutes = require('./healthRoutes');
const stepRoutes = require('./stepRoutes');
const distributionRoutes = require('./distributionRoutes');

const router = express.Router();

router.use('/health', healthRoutes);
router.use('/steps', stepRoutes);
router.use('/distribution', distributionRoutes);

module.exports = router;
