const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const Document = require('../models/Document');
const { embedText, generateContent } = require('../utils/gemini');

function cosineSimilarity(a, b) {
  let dot = 0, na = 0, nb = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  if (na === 0 || nb === 0) return -1;
  return dot / (Math.sqrt(na) * Math.sqrt(nb));
}

router.post('/', protect, async (req, res) => {
  const { question } = req.body;
  if (!question) return res.status(400).json({ message: 'Question required' });
  try {
    const embedResp = await embedText(question);
    let qVec = Array.isArray(embedResp) ? (embedResp[0] && embedResp[0].embedding ? embedResp[0].embedding : embedResp[0]) : embedResp;
    if (Array.isArray(qVec) && Array.isArray(qVec[0]) && qVec.length === 1) qVec = qVec[0];

    const docs = await Document.find({ embeddings: { $exists: true, $ne: [] } }).limit(2000);
    const scored = docs.map(d => ({ doc: d, score: cosineSimilarity(qVec, d.embeddings) }));
    scored.sort((a,b) => b.score - a.score);
    const top = scored.slice(0,5).map(s => s.doc);

    // build context
    const contextParts = top.map(d => `Title: ${d.title}\nSummary: ${d.summary || ''}\nExcerpt: ${d.content.slice(0,800)}\n---`).join('\n');

    const prompt = `Use ONLY the following documents as context to answer the user's question. If the answer is not in the docs, say "I couldn't find that in your team documents." Provide concise answer and cite which document title you used.\n\nDOCUMENTS:\n${contextParts}\n\nQUESTION: ${question}\n\nAnswer:`;

    const answer = await generateContent(prompt);
    res.json({ answer, sources: top.map(d => ({ id: d._id, title: d.title })) });
  } catch (err) { console.error(err); res.status(500).json({ message: err.message }); }
});

module.exports = router;
