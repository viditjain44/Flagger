const express = require('express');
const router = express.Router();
const { Conversation, ConversationV2 } = require('../models/Conversation');
const { Message, MessageV2 } = require('../models/Message');

// GET /api/conversations
// Query params: ?dataset=v1|v2&widgetId=xxx&page=1&limit=20
router.get('/', async (req, res, next) => {
  try {
    const { dataset = 'v1', widgetId, page = 1, limit = 20 } = req.query;
    const Model = dataset === 'v2' ? ConversationV2 : Conversation;

    const filter = {};
    if (widgetId) filter.widgetId = widgetId;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Model.countDocuments(filter);
    const conversations = await Model.find(filter)
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit)),
      data: conversations
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/conversations/:id/messages
// Query params: ?dataset=v1|v2
router.get('/:id/messages', async (req, res, next) => {
  try {
    const { dataset = 'v1' } = req.query;
    const MsgModel = dataset === 'v2' ? MessageV2 : Message;

    const messages = await MsgModel.find({ 
      conversationId: req.params.id 
    }).sort({ timestamp: 1 });

    res.json({
      success: true,
      count: messages.length,
      data: messages
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;