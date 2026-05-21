const express = require('express');
const router = express.Router();
const Flag = require('../models/Flag');

// GET /api/flags
// Query params: ?widgetId=xxx&label=LOOP&dataset=v1|v2&page=1&limit=20
router.get('/', async (req, res, next) => {
  try {
    const { widgetId, label, dataset, page = 1, limit = 20 } = req.query;

    const filter = { dismissed: false };
    if (widgetId) filter.widgetId = widgetId;
    if (label) filter.label = label;
    if (dataset) filter.dataset = dataset;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Flag.countDocuments(filter);
    const flags = await Flag.find(filter)
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit)),
      data: flags
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/flags/:conversationId
router.get('/:conversationId', async (req, res, next) => {
  try {
    const flags = await Flag.find({ 
      conversationId: req.params.conversationId,
      dismissed: false
    });

    res.json({
      success: true,
      count: flags.length,
      data: flags
    });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/flags/:id  (dismiss a flag)
router.delete('/:id', async (req, res, next) => {
  try {
    const flag = await Flag.findByIdAndUpdate(
      req.params.id,
      { dismissed: true, reviewed: true },
      { new: true }
    );

    if (!flag) {
      return res.status(404).json({ success: false, error: 'Flag not found' });
    }

    res.json({ success: true, data: flag });
  } catch (err) {
    next(err);
  }
});

module.exports = router;