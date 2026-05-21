const express = require('express');
const router = express.Router();
const { runAnalysis, getAnalysisStatus } = require('../services/flagService');

// POST /api/analysis/run
// Body: { dataset: 'v1' | 'v2', widgetId: optional }
router.post('/run', async (req, res, next) => {
  try {
    const { dataset = 'v1', widgetId } = req.body;
    
    // Run in background, respond immediately
    res.json({ 
      success: true, 
      message: `Analysis started for dataset ${dataset}` 
    });

    // Fire and forget
    runAnalysis(dataset, widgetId).catch(console.error);
  } catch (err) {
    next(err);
  }
});

// GET /api/analysis/status
router.get('/status', async (req, res, next) => {
  try {
    const status = await getAnalysisStatus();
    res.json({ success: true, data: status });
  } catch (err) {
    next(err);
  }
});

module.exports = router;