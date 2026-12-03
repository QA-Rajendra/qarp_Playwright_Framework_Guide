const express = require('express');
const healthRoutes = require('./healthRoutes');
const stepRoutes = require('./stepRoutes');

const router = express.Router();

router.use('/health', healthRoutes);
router.use('/steps', stepRoutes);

module.exports = router;
