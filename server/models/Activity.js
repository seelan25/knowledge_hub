const mongoose = require('mongoose');

const ActivitySchema = new mongoose.Schema({
  type: { type: String, enum: ['create','edit','delete'], required: true },
  docId: { type: mongoose.Schema.Types.ObjectId, ref: 'Document' },
  title: String,
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Activity', ActivitySchema);
