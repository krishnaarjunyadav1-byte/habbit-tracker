/**
 * Vercel Serverless Function: /api/whatsapp
 * Proxies WhatsApp reminder messages through CallMeBot API so the browser
 * never hits CORS restrictions and gets proper delivery status.
 */
module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    const phone = String(body.phone || '').replace(/[^\d+]/g, '');
    const apikey = String(body.apikey || '').trim();
    const text = String(body.text || '').trim();

    if (!phone || !apikey || !text) {
      return res.status(400).json({
        ok: false,
        error: 'Phone number, CallMeBot API key, and message text are required.'
      });
    }

    const url =
      `https://api.callmebot.com/whatsapp.php` +
      `?phone=${encodeURIComponent(phone)}` +
      `&text=${encodeURIComponent(text)}` +
      `&apikey=${encodeURIComponent(apikey)}`;

    const upstream = await fetch(url, { method: 'GET' });
    const responseText = await upstream.text();

    if (!upstream.ok) {
      return res.status(upstream.status).json({
        ok: false,
        error: responseText || `CallMeBot returned HTTP ${upstream.status}`
      });
    }

    return res.status(200).json({ ok: true, response: responseText });
  } catch (err) {
    return res.status(500).json({
      ok: false,
      error: err && err.message ? err.message : 'Failed to send WhatsApp message'
    });
  }
};
