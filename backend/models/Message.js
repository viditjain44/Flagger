const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  _id: { type: String },
  conversationId: { type: String },
  sender: { type: String },
  text: { type: String },
  messageType: { type: String },
  metadata: { type: mongoose.Schema.Types.Mixed },
  timestamp: { type: Date }
}, { 
  _id: false,
  strict: false 
});

const Message = mongoose.model('Message', messageSchema, 'Message');
const MessageV2 = mongoose.model('MessageV2', messageSchema, 'Message_v2');

module.exports = { Message, MessageV2 };