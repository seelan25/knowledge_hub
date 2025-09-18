const mongoose = require('mongoose');

const VersionSchema = new mongoose.Schema({
  title: String,
  content: String,
  summary: String,
  tags: [String],
  updatedAt: Date,
  updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
});

const DocumentSchema = new mongoose.Schema({
  title: { type: String, required: true },
  content: { type: String, required: true },
  summary: { type: String },
  tags: { type: [String], default: [] },
  embeddings: { type: [Number], default: [] }, // store embedding vector
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  versions: [VersionSchema],
  lastEditedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  lastEditedAt: Date
}, { timestamps: true });

module.exports = mongoose.model('Document', DocumentSchema);
