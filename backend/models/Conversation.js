const mongoose = require('mongoose');

const conversationSchema = new mongoose.Schema({
  _id: { type: String },
  widgetId: { type: String },
  createdAt: { type: Date },
  updatedAt: { type: Date }
}, { 
  _id: false,
  strict: false 
});

const Conversation = mongoose.model('Conversation', conversationSchema, 'Conversations');
const ConversationV2 = mongoose.model('ConversationV2', conversationSchema, 'Conversation_v2');

module.exports = { Conversation, ConversationV2 };