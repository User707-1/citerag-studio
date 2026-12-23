export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(503).json({ error: 'GEMINI_API_KEY not configured; falling back to local engine' });
  }

  try {
    const { query, chunks } = req.body || {};
    if (!query || !Array.isArray(chunks) || chunks.length === 0) {
      return res.status(400).json({ error: 'Missing query or retrieved chunks' });
    }

    const contextBlock = chunks
      .map(c => `[${c.index}] (${c.docTitle}, Page ${c.page}): ${c.text}`)
      .join('\n\n');

    const prompt = [
      'You are CiteRAG, a strictly grounded document QA assistant.',
      'Answer the user question using ONLY the provided context passages.',
      'Cite every factual claim inline using bracketed source numbers like [1] or [2].',
      'Keep the answer concise (2-4 sentences). If the context does not contain the answer, state that clearly.',
      '',
      'Context:',
      contextBlock,
      '',
      `Question: ${query}`
    ].join('\n');

    const model = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

    const upstream = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.2, maxOutputTokens: 350 }
      })
    });

    if (!upstream.ok) {
      const errText = await upstream.text();
      return res.status(upstream.status).json({ error: 'Gemini upstream error', detail: errText });
    }

    const data = await upstream.json();
    const answer = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || '';
    return res.status(200).json({ answer, model });
  } catch (err) {
    return res.status(500).json({ error: 'Internal server error' });
  }
}
