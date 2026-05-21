const mongoose = require('mongoose');

const flagSchema = new mongoose.Schema({
  conversationId: { type: String, required: true },
  widgetId: { type: String },
  dataset: { type: String, enum: ['v1', 'v2'] },
  flaggedMessageIndex: { type: Number },
  label: { 
    type: String, 
    enum: [
      'CONTEXT_IGNORED',
      'UNANSWERED_QUESTION',
      'IRRELEVANT_PRODUCT',
      'LOOP',
      'UNHELPFUL_DEFLECTION'
    ]
  },
  explanation: { type: String },
  conversationContext: { type: String },
  reviewed: { type: Boolean, default: false },
  dismissed: { type: Boolean, default: false },
}, { timestamps: true });

module.exports = mongoose.model('Flag', flagSchema);