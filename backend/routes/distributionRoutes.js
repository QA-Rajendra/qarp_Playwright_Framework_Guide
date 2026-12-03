const express = require('express');
const distributionController = require('../controllers/distributionController');

const router = express.Router();

router.get('/overview', distributionController.getOverview);
router.get('/file', distributionController.getPackageFile);
router.get('/dependencies', distributionController.getDependencies);
router.post('/compatibility', distributionController.checkCompatibility);
router.post('/commands', distributionController.buildCommands);
router.post('/export', distributionController.exportTarball);
router.get('/download/:filename', distributionController.downloadTarball);
router.post('/init', distributionController.initProject);
router.get('/versions', distributionController.getVersions);
router.post('/versions/bump', distributionController.bumpVersion);
router.get('/history', distributionController.getHistory);
router.post('/history', distributionController.createHistoryRecord);
router.delete('/history/:id', distributionController.deleteHistoryRecord);

module.exports = router;
