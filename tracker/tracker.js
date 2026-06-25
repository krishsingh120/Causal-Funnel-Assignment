/**
 * CausalFunnel Tracker  v1.0.0
 * Drop this script on any page to start collecting page_view and click events.
 *
 * Usage:
 *   <script src="tracker.js" data-api="https://your-api/api/events"></script>
 */
(function (window, document) {
  'use strict';

  // ── Config ────────────────────────────────────────────────────────────────
  const script    = document.currentScript || {};
  const API_URL   = (script.getAttribute && script.getAttribute('data-api'))
                     || 'http://localhost:4000/api/events';
  const BATCH_MS  = 2000;   // flush queue every 2 s
  const SESSION_KEY = 'cf_session_id';

  // ── Session ID ────────────────────────────────────────────────────────────
  function getSessionId() {
    // Try cookie first, then localStorage
    let sid = getCookie(SESSION_KEY) || localStorage.getItem(SESSION_KEY);
    if (!sid) {
      sid = 'sess_' + Math.random().toString(36).slice(2) + '_' + Date.now();
      setCookie(SESSION_KEY, sid, 30);           // 30-minute rolling cookie
      localStorage.setItem(SESSION_KEY, sid);
    }
    return sid;
  }

  function getCookie(name) {
    const m = document.cookie.match('(^|;)\\s*' + name + '=([^;]+)');
    return m ? decodeURIComponent(m[2]) : null;
  }

  function setCookie(name, value, minutes) {
    const exp = new Date(Date.now() + minutes * 60 * 1000).toUTCString();
    document.cookie = name + '=' + encodeURIComponent(value) + '; expires=' + exp + '; path=/; SameSite=Lax';
  }

  // ── Queue + Flush ─────────────────────────────────────────────────────────
  const queue = [];

  function flush() {
    if (!queue.length) return;
    const batch = queue.splice(0);
    const payload = JSON.stringify(batch);

    // Prefer sendBeacon (works on page-unload); fallback to fetch
    if (navigator.sendBeacon) {
      const blob = new Blob([payload], { type: 'application/json' });
      navigator.sendBeacon(API_URL.replace('/events', '/events/batch'), blob);
    } else {
      fetch(API_URL.replace('/events', '/events/batch'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: payload,
        keepalive: true,
      }).catch(() => {});
    }
  }

  setInterval(flush, BATCH_MS);
  window.addEventListener('beforeunload', flush);
  window.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flush();
  });

  // ── Track helper ──────────────────────────────────────────────────────────
  const SESSION_ID = getSessionId();

  function track(event_type, extra) {
    const event = {
      session_id: SESSION_ID,
      event_type,
      page_url:   window.location.href,
      timestamp:  new Date().toISOString(),
      user_agent: navigator.userAgent,
      ...extra,
    };
    queue.push(event);
  }

  // ── page_view ─────────────────────────────────────────────────────────────
  track('page_view');

  // SPA support: re-fire on history pushState / replaceState
  ['pushState', 'replaceState'].forEach(method => {
    const orig = history[method].bind(history);
    history[method] = function (...args) {
      const ret = orig(...args);
      track('page_view');
      return ret;
    };
  });
  window.addEventListener('popstate', () => track('page_view'));

  // ── click ─────────────────────────────────────────────────────────────────
  document.addEventListener('click', function (e) {
    track('click', {
      x: Math.round(e.clientX),
      y: Math.round(e.clientY),
      // Store relative coords too (useful when viewport differs)
      rx: +(e.clientX / window.innerWidth).toFixed(4),
      ry: +(e.clientY / window.innerHeight).toFixed(4),
      target: e.target ? (e.target.tagName + (e.target.id ? '#' + e.target.id : '')) : null,
    });
  }, true /* capture so we catch all clicks */);

  // ── Expose for debugging ──────────────────────────────────────────────────
  window.__cfTracker = { sessionId: SESSION_ID, queue, flush };

}(window, document));
