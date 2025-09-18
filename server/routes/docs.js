const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { allowRoles } = require('../middleware/roles');
const Document = require('../models/Document');
const Activity = require('../models/Activity');
const { summarizeText, generateTags, embedText } = require('../utils/gemini');

// Create doc: auto summarize, auto tags, embeddings
router.post('/', protect, async (req, res) => {
  const { title, content } = req.body;
  try {
    // generate summary & tags & embedding
    const summary = await summarizeText(content);
    const tags = await generateTags(content);
    const embedResp = await embedText(content);
    // embedResp might be object with embeddings
    let embeddingVec = Array.isArray(embedResp) ? embedResp[0] && embedResp[0].embedding ? embedResp[0].embedding : (embedResp[0] ? embedResp[0] : embedResp) : embedResp;
    // normalize if nested
    if (Array.isArray(embeddingVec) && Array.isArray(embeddingVec[0]) && embeddingVec.length === 1) embeddingVec = embeddingVec[0];

    const doc = await Document.create({
      title, content, summary,
      tags: tags || [],
      embeddings: Array.isArray(embeddingVec) ? embeddingVec : [],
      createdBy: req.user._id,
      lastEditedBy: req.user._id,
      lastEditedAt: new Date()
    });

    await Activity.create({ type: 'create', docId: doc._id, title: doc.title, userId: req.user._id });

    res.json(doc);
  } catch (err) { console.error(err); res.status(500).json({ message: err.message }); }
});

// List docs (paginated basic)
router.get('/', protect, async (req, res) => {
  const docs = await Document.find().populate('createdBy','name email').sort({ updatedAt: -1 }).limit(200);
  res.json(docs);
});

// Get single doc
router.get('/:id', protect, async (req, res) => {
  const doc = await Document.findById(req.params.id).populate('createdBy','name email');
  if (!doc) return res.status(404).json({ message: 'Not found' });
  res.json(doc);
});

// Update doc (versioning)
router.put('/:id', protect, async (req, res) => {
  const { title, content } = req.body;
  try {
    const doc = await Document.findById(req.params.id);
    if (!doc) return res.status(404).json({ message: 'Not found' });
    // only owner or admin
    const isOwner = String(doc.createdBy) === String(req.user._id);
    if (!isOwner && req.user.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });

    // save version
    doc.versions.push({
      title: doc.title,
      content: doc.content,
      summary: doc.summary,
      tags: doc.tags,
      updatedAt: new Date(),
      updatedBy: req.user._id
    });

    // update
    doc.title = title || doc.title;
    doc.content = content || doc.content;
    doc.summary = await summarizeText(doc.content);
    doc.tags = await generateTags(doc.content);
    const embedResp = await embedText(doc.content);
    let embeddingVec = Array.isArray(embedResp) ? embedResp[0] && embedResp[0].embedding ? embedResp[0].embedding : (embedResp[0] ? embedResp[0] : embedResp) : embedResp;
    if (Array.isArray(embeddingVec) && Array.isArray(embeddingVec[0]) && embeddingVec.length === 1) embeddingVec = embeddingVec[0];
    doc.embeddings = Array.isArray(embeddingVec) ? embeddingVec : doc.embeddings;
    doc.lastEditedBy = req.user._id;
    doc.lastEditedAt = new Date();

    await doc.save();
    await Activity.create({ type: 'edit', docId: doc._id, title: doc.title, userId: req.user._id });
    res.json(doc);
  } catch (err) { console.error(err); res.status(500).json({ message: err.message }); }
});

// Delete doc (owner or admin)
router.delete('/:id', protect, async (req, res) => {
  try {
    const doc = await Document.findById(req.params.id);
    if (!doc) return res.status(404).json({ message: 'Not found' });
    const isOwner = String(doc.createdBy) === String(req.user._id);
    if (!isOwner && req.user.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });
    await doc.deleteOne();
    await Activity.create({ type: 'delete', docId: doc._id, title: doc.title, userId: req.user._id });
    res.json({ message: 'Deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Summarize action
router.post('/:id/summarize', protect, async (req, res) => {
  try {
    const doc = await Document.findById(req.params.id);
    if (!doc) return res.status(404).json({ message: 'Not found' });
    doc.summary = await summarizeText(doc.content);
    await doc.save();
    res.json({ summary: doc.summary });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Tags action
router.post('/:id/tags', protect, async (req, res) => {
  try {
    const doc = await Document.findById(req.params.id);
    if (!doc) return res.status(404).json({ message: 'Not found' });
    doc.tags = await generateTags(doc.content);
    await doc.save();
    res.json({ tags: doc.tags });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
