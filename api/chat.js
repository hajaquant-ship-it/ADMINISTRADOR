// Programa · ponte segura entre o app e a API da Anthropic (Claude).
// Variáveis de ambiente na Vercel: ANTHROPIC_API_KEY (obrigatória), APP_PASSWORD (obrigatória), ANTHROPIC_MODEL (opcional).
const MODELS = ['claude-sonnet-5-5', 'claude-haiku-5-5', 'claude-opus-5-5'];

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const key = process.env.ANTHROPIC_API_KEY, pass = process.env.APP_PASSWORD;
  if (req.method === 'GET') return res.status(200).json({ ok: true, configured: !!key, locked: !!pass });
  if (req.method !== 'POST') return res.status(405).json({ error: 'method' });
  if (!key || !pass) return res.status(503).json({ error: 'not_configured' });
  if ((req.headers['x-app-key'] || '') !== pass) return res.status(401).json({ error: 'bad_password' });
  let b = req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = {}; } }
  if (!b || !Array.isArray(b.messages) || !b.messages.length) return res.status(400).json({ error: 'no_messages' });
  const model = MODELS.includes(b.model) ? b.model : (process.env.ANTHROPIC_MODEL || 'claude-sonnet-5-5');
  try {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({ model, max_tokens: Math.min(+b.max_tokens || 2048, 4096), system: b.system, tools: b.tools, messages: b.messages })
    });
    const j = await r.json();
    return res.status(r.status).json(j);
  } catch (e) {
    return res.status(502).json({ error: 'upstream', message: String(e && e.message || e) });
  }
};
