/* Privacy-friendly hit counter — no cookies, no IP, one beacon per page + clicks. */
(function () {
  var API = '/.netlify/functions/track';
  var page = (location.pathname.split('/').pop() || 'index.html').replace('.html', '');
  if (page === '') page = 'index';

  function send(event) {
    try {
      var body = JSON.stringify({ page: page, event: event });
      if (navigator.sendBeacon) {
        navigator.sendBeacon(API, new Blob([body], { type: 'application/json' }));
      } else {
        fetch(API, { method: 'POST', body: body, keepalive: true,
          headers: { 'Content-Type': 'application/json' } }).catch(function () {});
      }
    } catch (e) {}
  }

  send('pv');

  // count outbound / important clicks by destination
  var RULES = [
    [/spotify\.com/, 'click:spotify'],
    [/youtube\.com|youtu\.be/, 'click:youtube'],
    [/facebook\.com/, 'click:facebook'],
    [/^mailto:/, 'click:email'],
    [/instagram\.com/, 'click:instagram'],
    [/open\.spotify/, 'click:spotify']
  ];
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return;
    var href = a.getAttribute('href') || '';
    for (var i = 0; i < RULES.length; i++) {
      if (RULES[i][0].test(href)) { send(RULES[i][1]); break; }
    }
  }, true);
})();
