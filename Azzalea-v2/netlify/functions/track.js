const crypto = require('crypto');
const { getStore, connectLambda } = require('@netlify/blobs');

// Privacy-friendly counters: page views + outbound clicks.
// No cookies, no IP storage, no third parties — just daily tallies.

// Read the dashboard with ?key=YOURKEY (set STATS_KEY in Netlify, or edit here).
const KEY = process.env.STATS_KEY || 'azz-2026-open-sesame';
const PAGES = ['index', 'dezz', 'toowy'];

const H = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' };
const out = (o, code) => ({ statusCode: code || 200, headers: H, body: JSON.stringify(o) });

function day(d) {
  const x = d || new Date();
  return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0');
}

function store() {
  return getStore({
    name: 'azz-stats',
    siteID: process.env.SITE_ID,
    token: process.env.NETLIFY_BLOBS_TOKEN || process.env.NETLIFY_FUNCTIONS_TOKEN
  });
}

// read-modify-write on one doc per day; traffic here is low so this is fine
async function bump(s, key, n) {
  let doc = {};
  try { doc = JSON.parse((await s.get(key)) || '{}'); } catch (e) { doc = {}; }
  doc[n] = (doc[n] || 0) + 1;
  await s.set(key, JSON.stringify(doc));
  return doc;
}

exports.handler = async (event) => {
  // Lambda-compat mode delivers the Blobs context on the event, not the env.
  // No-op when the payload is absent (keeps env-configured setups working).
  try { if (event && event.blobs) connectLambda(event); } catch (e) {}

  const q = event.queryStringParameters || {};

  // ---------- read ----------
  if (event.httpMethod === 'GET') {
    if (!q.key || q.key !== KEY) return out({ error: 'nope' }, 404);
    try {
      const s = store();
      const days = [];
      for (let i = 0; i < 14; i++) {
        const k = day(new Date(Date.now() - i * 864e5));
        let doc = {};
        try { doc = JSON.parse((await s.get(k)) || '{}'); } catch (e) {}
        if (Object.keys(doc).length) days.push({ day: k, ...doc });
      }
      const totals = {};
      days.forEach(d => Object.keys(d).forEach(k => {
        if (k === 'day') return;
        totals[k] = (totals[k] || 0) + d[k];
      }));
      let dbg = '';
      if (q.debug) {
        const bits = [];
        bits.push('lambda payload (event.blobs): ' + (event.blobs ? 'yes' : 'no'));
        try {
          if (event.blobs) bits.push('payload fields: ' + Object.keys(JSON.parse(Buffer.from(event.blobs, 'base64').toString())).join(', '));
        } catch (e) { bits.push('payload parse: ' + e.message); }
        bits.push('env NETLIFY_BLOBS_CONTEXT: ' + (process.env.NETLIFY_BLOBS_CONTEXT ? 'yes' : 'no'));
        bits.push('global netlifyBlobsContext: ' + (globalThis.netlifyBlobsContext ? 'yes' : 'no'));
        bits.push('env SITE_ID: ' + (process.env.SITE_ID ? 'yes' : 'no'));
        try { await s.get('__probe__'); bits.push('read probe: OK'); }
        catch (e) { bits.push('read probe FAILED: ' + e.message); }
        dbg = '<pre style="margin-top:30px;background:#161618;border:1px solid rgba(255,255,255,.1);border-radius:12px;padding:16px;font-size:12px;color:rgba(242,239,232,.7);white-space:pre-wrap">' + bits.join('\n') + '</pre>';
      }
      return { statusCode: 200, headers: { ...H, 'Content-Type': 'text/html' }, body: page(days, totals, dbg) };
    } catch (e) {
      return out({ error: String(e && e.message) }, 500);
    }
  }

  // ---------- write ----------
  if (event.httpMethod !== 'POST') return out({ ok: true });

  let body = {};
  try { body = JSON.parse(event.body || '{}'); } catch (e) {}
  const p = String(body.page || '').slice(0, 24);
  const ev = String(body.event || 'pv').slice(0, 24);
  if (!PAGES.includes(p)) return out({ ok: true });   // only our own pages
  if (!/^[a-z0-9:_-]{1,24}$/.test(ev)) return out({ ok: true });

  try {
    await bump(store(), day(), p + ':' + ev);
    return out({ ok: true });
  } catch (e) {
    console.error('[track]', e && e.message);
    return out({ ok: false });                        // never break the page
  }
};

function page(days, totals, dbg) {
  const rows = days.map(d => {
    const cells = Object.keys(d).filter(k => k !== 'day').sort().map(k =>
      '<td>' + d[k] + '</td>').join('');
    return '<tr><th>' + d.day + '</th>' + cells + '</tr>';
  }).join('');
  const tot = Object.keys(totals).sort().map(k => '<div><b>' + totals[k] + '</b><span>' + k.replace(':', ' · ') + '</span></div>').join('');
  return '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<meta name="robots" content="noindex"><title>Azzalea — stats</title>' +
    '<style>body{background:#0b0b0c;color:#f2efe8;font:400 14px/1.5 system-ui,sans-serif;padding:40px 22px}' +
    'h1{font:800 34px/1 system-ui;letter-spacing:-.02em;text-transform:uppercase;margin-bottom:6px}' +
    'p.sub{color:rgba(242,239,232,.5);margin-bottom:28px}' +
    '.tot{display:flex;flex-wrap:wrap;gap:14px;margin-bottom:34px}' +
    '.tot div{background:#161618;border:1px solid rgba(255,255,255,.08);border-radius:12px;padding:16px 20px;min-width:150px}' +
    '.tot b{display:block;font-size:30px;color:#E62E6E}' +
    '.tot span{font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:rgba(242,239,232,.55)}' +
    'table{border-collapse:collapse;width:100%;max-width:900px;font-variant-numeric:tabular-nums}' +
    'th,td{padding:9px 14px;text-align:right;border-bottom:1px solid rgba(255,255,255,.08);font-size:13px}' +
    'th:first-child,td:first-child{text-align:left;color:rgba(242,239,232,.6)}' +
    'thead th{font-size:10px;letter-spacing:.1em;text-transform:uppercase;color:rgba(242,239,232,.45)}' +
    'tbody tr:hover td{background:rgba(230,46,110,.07)}</style>' +
    '<h1>Azzalea stats</h1><p class="sub">Last 14 days · no cookies, no IP storage</p>' +
    '<div class="tot">' + (tot || '<div><b>0</b><span>nothing yet</span></div>') + '</div>' +
    '<table><thead><tr><th>Day</th>' +
    Object.keys(totals).sort().map(k => '<th>' + k.replace(':', ' · ') + '</th>').join('') +
    '</tr></thead><tbody>' + (rows || '<tr><td colspan="9">No hits yet.</td></tr>') + '</tbody></table>' + (dbg || '');
}
