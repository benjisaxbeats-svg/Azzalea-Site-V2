/* Azzalea apply modal — first-visitor gate, KOSIGN-style steps, Azzalea colors */
(function () {
  'use strict';
  var FLAG = 'azz-apply-seen';
  var FORM = 'azz-apply';

  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/;
  // block obviously-fake / throwaway domains only — real providers (gmail, icloud,
  // proton, yahoo…) all stay valid
  var FAKE_DOMAINS = ['example.com','example.org','example.net','test.com','test.org',
    'localhost','fake.com','asdf.com','domain.com','email.com','tempmail.com',
    'throwaway.com','10minutemail.com','guerrillamail.com','mailinator.com'];

  function validEmail(v) {
    v = (v || '').trim();
    if (!EMAIL_RE.test(v)) return false;
    var dom = v.split('@')[1].toLowerCase();
    if (FAKE_DOMAINS.indexOf(dom) !== -1) return false;
    if (/^(.)\1+$/.test(v.split('@')[0])) return false; // aaaa@
    if (v.length > 254) return false;
    return true;
  }

  /* ---------- step definitions ---------- */
  var STEPS = {
    join: [
      { id: 'name', type: 'text', q: 'Hi, what’s your name?', ph: 'First and last name', req: true, key: 'name' },
      { id: 'email', type: 'email', q: 'Just in case we lose touch, what’s your email?', ph: 'you@email.com', req: true, key: 'email' },
      { id: 'phone', type: 'tel', q: 'What’s your mobile number?', ph: '+599 …', req: false, key: 'phone', note: 'Optional — you can skip this.' },
      { id: 'alias', type: 'text', q: 'I make music under the name…', ph: 'Your artist / producer name', req: true, key: 'alias' },
      { id: 'role', type: 'choice', q: 'I would mainly describe myself as:', req: true, key: 'role',
        opts: ['Artist (solo project)', 'Artist (member of a group)', 'Producer', 'Songwriter', 'Manager', 'Label', 'Other'] },
      { id: 'released', type: 'choice', q: 'How many songs have you released on Spotify to date?', req: true, key: 'released',
        opts: ['1-10', '10-50', '50-100', '100-250', '250+'] },
      { id: 'ig', type: 'text', q: 'What’s your Instagram handle?', ph: '@handle', req: false, key: 'instagram', note: 'Optional.' },
      { id: 'heard', type: 'choice', q: 'How did you hear about us?', req: true, key: 'heard',
        opts: ['Instagram / YouTube / TikTok', 'Friend / Colleague', 'Google or other search engine', 'Spotify', 'Invited by Azzalea', 'Other'] },
      { id: 'consent', type: 'consent', q: 'One last thing', req: true, key: 'consent',
        text: 'I agree that Azzalea may contact me about my application, by email.' }
    ],
    fan: [
      { id: 'name', type: 'text', q: 'Hi, what’s your name?', ph: 'First and last name', req: true, key: 'name' },
      { id: 'email', type: 'email', q: 'Where can we reach you?', ph: 'you@email.com', req: true, key: 'email' },
      { id: 'track', type: 'text', q: 'What’s your favorite Azzalea track?', ph: 'Song or artist — Dezz, Toowy…', req: true, key: 'favorite_track' },
      { id: 'heard', type: 'choice', q: 'How did you find us?', req: true, key: 'heard',
        opts: ['Instagram / YouTube / TikTok', 'Spotify', 'Friend / Colleague', 'Google or other search engine', 'Other'] },
      { id: 'updates', type: 'choice', q: 'Want first listen on new drops?', req: true, key: 'updates',
        opts: ['Yes, keep me posted', 'No thanks'] },
      { id: 'consent', type: 'consent', q: 'One last thing', req: true, key: 'consent',
        text: 'I agree that Azzalea may contact me by email about new music and events.' }
    ]
  };

  var els = {};
  var state = { path: null, i: 0, answers: {}, busy: false };

  /* ---------- build DOM ---------- */
  function build() {
    var ov = document.createElement('div');
    ov.className = 'aa-overlay';
    ov.setAttribute('aria-hidden', 'true');
    ov.innerHTML =
      '<div class="aa-card" role="dialog" aria-modal="true" aria-label="Apply to Azzalea">' +
        '<div class="aa-progress"><i></i></div>' +
        '<button class="aa-close" type="button" aria-label="Close">✕</button>' +
        '<div class="aa-top"><span class="aa-brand">Azzalea</span><span class="aa-stepno"></span></div>' +
        '<div class="aa-body"></div>' +
      '</div>';
    document.body.appendChild(ov);
    els.ov = ov;
    els.card = ov.querySelector('.aa-card');
    els.bar = ov.querySelector('.aa-progress i');
    els.no = ov.querySelector('.aa-stepno');
    els.body = ov.querySelector('.aa-body');
    ov.querySelector('.aa-close').addEventListener('click', close);
    ov.addEventListener('mousedown', function (e) { if (e.target === ov) close(); });
    document.addEventListener('keydown', function (e) {
      if (!ov.classList.contains('on')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'Enter' && !state.busy) {
        var t = e.target;
        if (t && (t.tagName === 'INPUT') && els.body.querySelector('.aa-next')) {
          e.preventDefault(); els.body.querySelector('.aa-next').click();
        }
      }
    });
  }

  function open() {
    if (!els.ov) build();
    els.ov.classList.add('on');
    els.ov.setAttribute('aria-hidden', 'false');
    document.body.classList.add('aa-lock');
    try { localStorage.setItem(FLAG, '1'); } catch (e) {}
    renderChoose();
  }

  function close() {
    if (!els.ov) return;
    els.ov.classList.remove('on');
    els.ov.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('aa-lock');
  }

  function seen() { try { return localStorage.getItem(FLAG) === '1'; } catch (e) { return false; } }

  /* ---------- rendering ---------- */
  function setProgress(done, total) {
    els.bar.style.width = Math.round((done / total) * 100) + '%';
  }

  function renderChoose() {
    state.path = null; state.i = 0; state.answers = {};
    els.no.textContent = 'Welcome';
    setProgress(0, 1);
    els.body.innerHTML =
      '<h2 class="aa-q">Which best describes you?</h2>' +
      '<div class="aa-items two">' +
        '<button class="aa-item big" type="button" data-path="join"><b>I want to join</b><span>Artists, producers &amp; songwriters applying to the collective</span><span class="k">1</span></button>' +
        '<button class="aa-item big" type="button" data-path="fan"><b>Just a fan</b><span>Here for the music — get first listen on new drops</span><span class="k">2</span></button>' +
      '</div>' +
      '<div class="aa-nav"><span class="aa-req">Takes under a minute</span><button class="aa-skip" type="button" data-skip>No thanks</button></div>';
    els.body.querySelector('[data-path="join"]').addEventListener('click', function () { start('join'); });
    els.body.querySelector('[data-path="fan"]').addEventListener('click', function () { start('fan'); });
    els.body.querySelector('[data-skip]').addEventListener('click', close);
  }

  function start(path) {
    state.path = path; state.i = 0; state.answers = {};
    renderStep();
  }

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); }

  function renderStep() {
    var steps = STEPS[state.path];
    if (state.i >= steps.length) { submit(); return; }
    var s = steps[state.i];
    var total = steps.length + 1; // +1 for the choose screen
    setProgress(state.i + 1, total);
    els.no.textContent = state.path === 'join' ? 'Join · ' + (state.i + 1) + '/' + steps.length : 'Fan · ' + (state.i + 1) + '/' + steps.length;

    var html = '<h2 class="aa-q">' + esc(s.q) + '</h2>';
    if (s.note) html += '<p class="aa-note">' + esc(s.note) + '</p>';

    if (s.type === 'choice') {
      html += '<div class="aa-items">' + s.opts.map(function (o, idx) {
        var sel = state.answers[s.key] === o ? ' sel' : '';
        return '<button class="aa-item' + sel + '" type="button" data-v="' + esc(o) + '">' + esc(o) + '<span class="k">' + (idx + 1) + '</span></button>';
      }).join('') + '</div>';
    } else if (s.type === 'consent') {
      html += '<label class="aa-consent"><input type="checkbox" id="aaConsent"' + (state.answers[s.key] ? ' checked' : '') + '><span>' + esc(s.text) + '</span></label><div class="aa-err" id="aaErr">Please agree to continue.</div>';
    } else {
      var val = state.answers[s.key] ? esc(state.answers[s.key]) : '';
      var itype = s.type === 'email' ? 'email' : (s.type === 'tel' ? 'tel' : 'text');
      html += '<div class="aa-field" id="aaField">' +
        '<label for="aaInput">' + (s.type === 'email' ? 'Email' : s.type === 'tel' ? 'Phone' : 'Your answer') + '</label>' +
        '<input id="aaInput" type="' + itype + '" value="' + val + '" placeholder="' + esc(s.ph || '') + '" autocomplete="' + (s.type === 'email' ? 'email' : s.type === 'tel' ? 'tel' : 'name') + '" enterkeyhint="next">' +
        '<div class="aa-err" id="aaErr">' + (s.type === 'email' ? 'That email doesn’t look right — check it and try again.' : 'This one’s required.') + '</div></div>';
    }

    var nav = '<div class="aa-nav">';
    nav += state.i > 0 ? '<button class="aa-back" type="button">Back</button>' : '<button class="aa-skip" type="button" data-skip>Close</button>';
    if (s.type === 'choice' || s.type === 'consent') {
      nav += '<button class="aa-next" type="button"' + (s.type === 'consent' && !state.answers[s.key] ? ' disabled' : '') + '>Next</button>';
    } else if (!s.req) {
      nav += '<span style="display:flex;gap:10px;align-items:center"><button class="aa-skip" type="button" id="aaSkipQ">Skip</button><button class="aa-next" type="button">Next</button></span>';
    } else {
      nav += '<button class="aa-next" type="button">Next</button>';
    }
    nav += '</div>';
    html += nav;

    els.body.innerHTML = html;

    /* wire up */
    var back = els.body.querySelector('.aa-back');
    if (back) back.addEventListener('click', function () { state.i--; renderStep(); });
    var skipClose = els.body.querySelector('[data-skip]');
    if (skipClose) skipClose.addEventListener('click', close);

    if (s.type === 'choice') {
      Array.prototype.forEach.call(els.body.querySelectorAll('.aa-item'), function (b) {
        b.addEventListener('click', function () {
          state.answers[s.key] = b.getAttribute('data-v');
          Array.prototype.forEach.call(els.body.querySelectorAll('.aa-item'), function (x) { x.classList.remove('sel'); });
          b.classList.add('sel');
          setTimeout(function () { state.i++; renderStep(); }, 260);
        });
      });
      var nb = els.body.querySelector('.aa-next');
      if (nb) nb.addEventListener('click', function () {
        if (!state.answers[s.key]) { flashErr('Pick one to continue.'); return; }
        state.i++; renderStep();
      });
    } else if (s.type === 'consent') {
      var cb = els.body.querySelector('#aaConsent');
      var nx = els.body.querySelector('.aa-next');
      cb.addEventListener('change', function () {
        state.answers[s.key] = cb.checked;
        nx.disabled = !cb.checked;
        els.body.querySelector('.aa-consent').classList.remove('bad');
        els.body.querySelector('#aaErr').style.display = 'none';
      });
      nx.addEventListener('click', function () {
        if (!cb.checked) {
          els.body.querySelector('.aa-consent').classList.add('bad');
          els.body.querySelector('#aaErr').style.display = 'block';
          return;
        }
        state.i++; renderStep();
      });
    } else {
      var input = els.body.querySelector('#aaInput');
      var next = els.body.querySelector('.aa-next');
      var skipQ = els.body.querySelector('#aaSkipQ');
      input.focus({ preventScroll: true });
      function go() {
        var v = input.value.trim();
        if (s.req && !v) { bad('This one’s required.'); return; }
        if (s.type === 'email' && v && !validEmail(v)) { bad('That email doesn’t look right — check it and try again.'); return; }
        if (s.key === 'email' && v) v = v.toLowerCase();
        state.answers[s.key] = v;
        state.i++; renderStep();
      }
      function bad(msg) {
        els.body.querySelector('#aaField').classList.add('bad');
        els.body.querySelector('#aaErr').textContent = msg;
        input.focus();
      }
      input.addEventListener('input', function () {
        els.body.querySelector('#aaField').classList.remove('bad');
      });
      input.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); go(); } });
      next.addEventListener('click', go);
      if (skipQ) skipQ.addEventListener('click', function () { state.answers[s.key] = ''; state.i++; renderStep(); });
    }
  }

  function flashErr(msg) {
    var e = els.body.querySelector('#aaErr');
    if (e) { e.textContent = msg; e.style.display = 'block'; setTimeout(function () { e.style.display = 'none'; }, 2200); }
  }

  /* ---------- submit (Netlify Forms) ---------- */
  function submit() {
    state.busy = true;
    els.no.textContent = 'Sending';
    els.body.innerHTML = '<div class="aa-send"><div class="ring"></div><p style="font-size:13px;letter-spacing:.18em;text-transform:uppercase;font-family:Syne,sans-serif;color:rgba(242,239,232,.5)">Sending your application…</p></div>';

    var data = Object.assign({ 'form-name': FORM, path: state.path }, state.answers);
    var body = Object.keys(data).map(function (k) {
      return encodeURIComponent(k) + '=' + encodeURIComponent(data[k] == null ? '' : data[k]);
    }).join('&');

    fetch('/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body
    }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      done();
    }).catch(function (err) {
      state.busy = false;
      els.no.textContent = 'Error';
      els.body.innerHTML =
        '<div class="aa-done"><div class="mark">!</div><h3>Didn’t go through</h3>' +
        '<p>Something interrupted the send. Try again, or email us directly.</p></div>' +
        '<div class="aa-fail">Error: ' + esc(err.message) + ' — if this keeps happening, email <a href="mailto:Azzaleamusic@gmail.com">Azzaleamusic@gmail.com</a>.</div>' +
        '<div class="aa-nav"><button class="aa-back" type="button">Back</button><button class="aa-next" type="button" id="aaRetry">Try again</button></div>';
      els.body.querySelector('.aa-back').addEventListener('click', function () { renderStep(); });
      els.body.querySelector('#aaRetry').addEventListener('click', function () { submit(); });
    });
  }

  function done() {
    state.busy = false;
    setProgress(1, 1);
    els.no.textContent = 'Done';
    var fan = state.path === 'fan';
    els.body.innerHTML =
      '<div class="aa-done"><div class="mark">✓</div><h3>' + (fan ? 'You’re in the loop' : 'Application sent') + '</h3>' +
      '<p>' + (fan
        ? 'Thanks for listening. We’ll let you know first when new Azzalea music drops.'
        : 'Thanks for applying — we read every one. Expect a reply at the email you gave us.') + '</p></div>' +
      '<div class="aa-nav" style="justify-content:center"><button class="aa-next" type="button" id="aaFinish">Back to the site</button></div>';
    els.body.querySelector('#aaFinish').addEventListener('click', close);
  }

  /* ---------- first-visitor trigger ---------- */
  function waitGone(sel, cb) {
    var t0 = Date.now();
    (function poll() {
      var el = document.querySelector(sel);
      if (!el || Date.now() - t0 > 45000) { cb(); return; }
      setTimeout(poll, 400);
    })();
  }

  function maybeOpen() {
    if (seen()) return;
    // wait for intro/gate overlays to clear, then open
    var pending = [];
    if (document.querySelector('#intro')) pending.push('#intro');
    if (document.querySelector('#dezzGate')) pending.push('#dezzGate');
    function fire() {
      if (seen()) return;
      setTimeout(function () { if (!seen()) open(); }, 1400);
    }
    if (!pending.length) { fire(); return; }
    var i = 0;
    (function nextGate() {
      if (i >= pending.length) { fire(); return; }
      waitGone(pending[i++], nextGate);
    })();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { setTimeout(maybeOpen, 600); });
  } else { setTimeout(maybeOpen, 600); }

  // manual hook for testing / screenshots
  window.azzOpenApply = open;
  window.azzResetApply = function () { try { localStorage.removeItem(FLAG); } catch (e) {} };
})();
