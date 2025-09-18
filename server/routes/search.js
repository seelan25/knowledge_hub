const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const Document = require('../models/Document');
const { embedText } = require('../utils/gemini');

function cosineSimilarity(a, b) {
  if (!a || !b || a.length !== b.length) return -1;
  let dot = 0, na = 0, nb = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  if (na === 0 || nb === 0) return -1;
  return dot / (Math.sqrt(na) * Math.sqrt(nb));
}

// POST /api/search { query, semantic: true/false }
router.post('/', protect, async (req, res) => {
  const { query, semantic } = req.body;
  try {
    if (!query) return res.status(400).json({ message: 'query required' });

    if (!semantic) {
      // fallback plain text search: title/content/tags
      const regex = new RegExp(query, 'i');
      const docs = await Document.find({ $or: [{ title: regex }, { content: regex }, { tags: regex }] }).limit(100);
      return res.json({ results: docs });
    }

    // semantic: embed query and compute similarity
    const embedResp = await embedText(query);
    let qVec = Array.isArray(embedResp) ? embedResp[0] && embedResp[0].embedding ? embedResp[0].embedding : (embedResp[0] ? embedResp[0] : embedResp) : embedResp;
    if (Array.isArray(qVec) && Array.isArray(qVec[0]) && qVec.length === 1) qVec = qVec[0];

    // get docs with embeddings
    const docs = await Document.find({ embeddings: { $exists: true, $ne: [] } }).limit(5000); // small-scale
    const scored = docs.map(d => ({ doc: d, score: cosineSimilarity(qVec, d.embeddings) }));
    scored.sort((a,b) => b.score - a.score);
    const top = scored.slice(0, 20).map(s => ({ ...s.doc.toObject(), score: s.score }));
    res.json({ results: top });
  } catch (err) { console.error(err); res.status(500).json({ message: err.message }); }
});

module.exports = router;
