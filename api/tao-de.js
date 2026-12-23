module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).end();
  const key = process.env.GEMINI_API_KEY;
  if (!key) return res.status(500).json({ error: 'Vercel chưa có GEMINI_API_KEY.' });
  const { prompt, images = [] } = req.body || {};
  if (!prompt || prompt.length > 45000) return res.status(400).json({ error: 'Nội dung trống hoặc quá dài.' });
  const model = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
  const parts = [{ text: prompt }, ...images.map(data => ({ inlineData: { mimeType: 'image/jpeg', data } }))];
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
    body: JSON.stringify({ contents: [{ parts }], generationConfig: { responseMimeType: 'application/json' } })
  });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) return res.status(r.status).json({ error: `Gemini báo lỗi ${r.status}: ${d.error?.message || ''}` });
  try {
    res.json(JSON.parse(d.candidates[0].content.parts.map(p => p.text || '').join('')));
  } catch {
    res.status(502).json({ error: 'AI trả lời sai định dạng, hãy bấm lại.' });
  }
};
