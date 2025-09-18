const axios = require('axios');

const GEMINI_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';
const API_KEY = process.env.GEMINI_API_KEY;
if (!API_KEY) console.warn('Warning: GEMINI_API_KEY not set in env.');

const headers = {
  'x-goog-api-key': API_KEY,
  'Content-Type': 'application/json'
};

function extractTextFromGenerateResponse(data) {
  // Response shapes vary between SDK and REST; handle common shapes.
  try {
    if (!data) return null;
    if (typeof data === 'string') return data;
    // sdk-like: { text: "..." }
    if (data.text) return data.text;
    // REST-like: candidates -> content -> parts -> text
    const candidate = data.candidates && data.candidates[0];
    if (candidate) {
      const content = candidate.content && candidate.content[0];
      if (content && Array.isArray(content.parts)) {
        return content.parts.map(p => p.text || p).join(' ');
      }
      // some variants:
      if (candidate.content && candidate.content.parts) {
        return candidate.content.parts.map(p => p.text || p).join(' ');
      }
    }
    // fallback to any available string-like property
    return JSON.stringify(data);
  } catch (err) {
    return null;
  }
}

async function generateContent(prompt, model = process.env.GEN_MODEL || 'gemini-2.5-flash') {
  const url = `${GEMINI_BASE}/${model}:generateContent`;
  const body = { contents: [ { parts: [ { text: prompt } ] } ] };
  const resp = await axios.post(url, body, { headers });
  return extractTextFromGenerateResponse(resp.data) || '';
}

async function embedText(texts, model = process.env.EMBED_MODEL || 'gemini-embedding-001') {
  const url = `${GEMINI_BASE}/${model}:embedContent`;
  // accept single text or array
  const chunks = Array.isArray(texts) ? texts : [texts];
  // For REST embed: body format varies — send "content.parts" per docs
  const content = chunks.map(t => ({ parts: [{ text: t }] }));
  const body = { model: `models/${model}`, content: content.length === 1 ? content[0] : content };
  const resp = await axios.post(url, body, { headers });
  // resp.data.embeddings likely exists; find usable array
  if (resp.data?.embeddings) return resp.data.embeddings;
  // other variants:
  if (resp.data?.embedding) return resp.data.embedding;
  // best-effort: traverse
  return resp.data;
}

// prompt helpers
async function summarizeText(text) {
  const prompt = `Summarize the following document in 4-6 short sentences. Only produce the summary (no extra commentary):\n\n${text}`;
  return await generateContent(prompt);
}
async function generateTags(text) {
  const prompt = `Read the following text and generate up to 8 short comma-separated tags (single words or short phrases). Output only tags separated by commas:\n\n${text}`;
  const raw = await generateContent(prompt);
  if (!raw) return [];
  // parse csv-style
  return raw.split(/[,\n]+/).map(t => t.trim()).filter(Boolean);
}

module.exports = { generateContent, embedText, summarizeText, generateTags };
