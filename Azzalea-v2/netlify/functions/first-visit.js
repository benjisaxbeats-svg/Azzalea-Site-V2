const crypto = require('crypto');
const { getStore, connectLambda } = require('@netlify/blobs');

const TRACKS = 3;

function pick() {
  return 1 + Math.floor(Math.random() * TRACKS);
}

exports.handler = async (event) => {
  try { if (event && event.blobs) connectLambda(event); } catch (e) {}
  const headers = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' };


  const ip =
    event.headers['x-nf-client-connection-ip'] ||
    (event.headers['x-forwarded-for'] || '').split(',')[0].trim() ||
    '';

  if (!ip) {
    return { statusCode: 200, headers, body: JSON.stringify({ first: true, track: pick() }) };
  }

  const key = 'ip-' + crypto.createHash('sha256').update(ip).digest('hex').slice(0, 40);

  try {
    const store = getStore({
      name: 'azz-first-visit',
      siteID: process.env.SITE_ID,
      token: process.env.NETLIFY_BLOBS_TOKEN || process.env.NETLIFY_FUNCTIONS_TOKEN
    });
    const seen = await store.get(key);
    if (seen) {
      return { statusCode: 200, headers, body: JSON.stringify({ first: false, track: pick() }) };
    }
    const track = pick();
    await store.set(key, JSON.stringify({ t: Date.now(), track: track }));
    return { statusCode: 200, headers, body: JSON.stringify({ first: true, track: track }) };
  } catch (e) {
    console.error('[first-visit] error:', e && e.message, '|', e && e.stack);
    return { statusCode: 200, headers, body: JSON.stringify({ first: true, track: pick() }) };
  }
};
