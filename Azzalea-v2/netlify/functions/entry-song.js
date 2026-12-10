const crypto = require('crypto');
const { getStore, connectLambda } = require('@netlify/blobs');

// Secret file names: only handed out to a first-time visitor, once.
const FILES = ['s-b92195984f6157de1f3d.mp3', 's-c5a65a6ddd5b97c12871.mp3', 's-df5fc2d40935f12966a0.mp3'];

const H = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' };
const out = (o) => ({ statusCode: 200, headers: H, body: JSON.stringify(o) });

exports.handler = async (event) => {
  try { if (event && event.blobs) connectLambda(event); } catch (e) {}
  const ip =
    event.headers['x-nf-client-connection-ip'] ||
    (event.headers['x-forwarded-for'] || '').split(',')[0].trim() || '';
  // No IP, or any error => NO song (fail closed).
  if (!ip) return out({ eligible: false, ok: false });

  const key = 'ip-' + crypto.createHash('sha256').update(ip).digest('hex').slice(0, 40);
  try {
    const store = getStore({
      name: 'azz-entry-song',
      siteID: process.env.SITE_ID,
      token: process.env.NETLIFY_BLOBS_TOKEN || process.env.NETLIFY_FUNCTIONS_TOKEN
    });
    const seen = await store.get(key);

    if (event.httpMethod !== 'POST') return out({ eligible: !seen });  // just checking

    if (seen) return out({ ok: false });                                // already used, ever
    const i = Math.floor(Math.random() * FILES.length);
    await store.set(key, JSON.stringify({ t: Date.now(), track: i + 1 })); // claim BEFORE handing out
    return out({ ok: true, src: 'assets/music/' + FILES[i] });
  } catch (e) {
    console.error('[entry-song]', e && e.message);
    return out({ eligible: false, ok: false });
  }
};
