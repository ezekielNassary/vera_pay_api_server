'use strict';

(function () {
  var POLL_MS = 5000;
  var LAUNCH = Date.now();

  var els = {
    headline: document.getElementById('headline'),
    detail: document.getElementById('detail'),
    session: document.getElementById('session'),
    serverUptime: document.getElementById('server-uptime'),
    checked: document.getElementById('checked'),
    version: document.getElementById('version'),
    db: document.getElementById('db')
  };

  function pad(n) { return String(n).padStart(2, '0'); }

  function formatDuration(totalSeconds) {
    var s = Math.max(0, Math.floor(totalSeconds));
    var h = Math.floor(s / 3600);
    var m = Math.floor((s % 3600) / 60);
    var sec = s % 60;
    return pad(h) + ':' + pad(m) + ':' + pad(sec);
  }

  // Session uptime: counts from the moment this page loaded, entirely client-side
  // so it keeps ticking even if the API stops answering.
  function renderSession() {
    els.session.textContent = formatDuration((Date.now() - LAUNCH) / 1000);
  }
  renderSession();
  setInterval(renderSession, 1000);

  function setState(state, headline, detail) {
    document.body.dataset.state = state;
    els.headline.textContent = headline;
    els.detail.textContent = detail;
  }

  function renderHealth(data) {
    var healthy = data && data.status === 'ok';
    var db = (data && data.checks && data.checks.database) || {};

    setState(
      healthy ? 'up' : 'degraded',
      healthy ? 'Server is running' : 'Service degraded',
      healthy ? 'All systems operational' : 'Database unreachable — payments paused'
    );

    if (db.status === 'up' && typeof db.latencyMs === 'number') {
      els.db.innerHTML = 'Database <b>' + db.latencyMs.toFixed(1) + ' ms</b>';
    } else {
      els.db.innerHTML = 'Database <b>' + (db.status === 'down' ? 'down' : 'unknown') + '</b>';
    }

    if (typeof data.uptimeSeconds === 'number') {
      els.serverUptime.textContent = formatDuration(data.uptimeSeconds);
    }

    els.version.textContent = 'v' + (data.version || '0.1.0');
  }

  function renderOffline() {
    setState('down', 'Server unreachable', 'No response from the API');
    els.db.innerHTML = 'Database <b>unknown</b>';
    els.serverUptime.textContent = '—';
  }

  function stamp() {
    els.checked.textContent = new Date().toLocaleTimeString();
  }

  async function poll() {
    var controller = new AbortController();
    var timeout = setTimeout(function () { controller.abort(); }, 4000);
    try {
      var res = await fetch('/health/ready', {
        cache: 'no-store',
        headers: { accept: 'application/json' },
        signal: controller.signal
      });
      var data = await res.json();
      renderHealth(data);
    } catch (error) {
      renderOffline();
    } finally {
      clearTimeout(timeout);
      stamp();
    }
  }

  poll();
  setInterval(poll, POLL_MS);

  // Re-check immediately when the tab becomes visible again, so a background
  // tab does not show a stale state for up to a full poll interval.
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'visible') poll();
  });
})();
