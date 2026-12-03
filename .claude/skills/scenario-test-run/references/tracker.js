// Injected with browser runPlaywrightCode (page.evaluate).
// Records mouse, keyboard and SPA navigation events.
// Storage (sessionStorage, per tab):
//   tracker.installId - random id created on first install, reused after reloads.
//   tracker.history   - array of segments. A new segment starts on every injection,
//                       so events from before a full reload stay readable under their own segment id.
// Usage: window.__tracker.setActor('agent' | 'user') before and after each agent turn.
(() => {
  // Idempotent: a second injection in the same document is a no-op.
  if (window.__tracker) {
    return 'already installed';
  }

  const INSTALL_KEY = 'tracker.installId';
  const HISTORY_KEY = 'tracker.history';

  const randomHash = () => {
    const bytes = new Uint8Array(8);
    crypto.getRandomValues(bytes);
    return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  };

  const installId = sessionStorage.getItem(INSTALL_KEY) || randomHash();
  sessionStorage.setItem(INSTALL_KEY, installId);

  const loadSegments = () => {
    try {
      return JSON.parse(sessionStorage.getItem(HISTORY_KEY)) || [];
    } catch {
      return [];
    }
  };

  // Named `segments` so it does not shadow the global `history` used for SPA navigation.
  const segments = loadSegments();
  const segment = { id: randomHash(), startedAt: new Date().toISOString(), t0: performance.now(), events: [] };
  segments.push(segment);

  // Write-through: every event is saved immediately, so a reload does not lose it.
  const save = () => {
    try {
      sessionStorage.setItem(HISTORY_KEY, JSON.stringify(segments.map(({ t0, ...rest }) => rest)));
    } catch {
      // Storage quota exceeded: keep events in memory only.
    }
  };

  let actor = 'user';

  const describe = (el) => {
    if (!el || !el.tagName) return null;
    const text = (el.innerText || el.value || '').trim().slice(0, 60);
    return {
      tag: el.tagName.toLowerCase(),
      id: el.id || undefined,
      testid: (el.getAttribute && el.getAttribute('data-testid')) || undefined,
      text: text || undefined,
      href: el.closest && el.closest('a') ? el.closest('a').getAttribute('href') : undefined,
    };
  };

  // The actor is stored at recording time, so switching it later does not relabel earlier events.
  const push = (type, data) => {
    segment.events.push({
      t: Math.round(performance.now() - segment.t0),
      actor,
      type,
      path: location.pathname,
      ...data,
    });
    save();
  };

  const onMouse = (e) => {
    push('mouse.' + e.type, { x: e.clientX, y: e.clientY, target: describe(e.target) });
  };

  const onKey = (e) => {
    // Never store what is typed into password fields.
    const isPassword = e.target && e.target.type === 'password';
    push('key.' + e.type, {
      key: isPassword ? '[masked]' : e.key,
      target: describe(e.target),
    });
  };

  // Capture phase so the events are seen even if the app stops propagation.
  ['click', 'mousedown', 'mouseup', 'dblclick', 'contextmenu'].forEach((type) =>
    window.addEventListener(type, onMouse, true)
  );
  ['keydown', 'keyup'].forEach((type) => window.addEventListener(type, onKey, true));

  // SPA navigation does not reload the page, so patch the history API.
  const wrap = (name) => {
    const original = window.history[name];
    window.history[name] = function (...args) {
      const result = original.apply(this, args);
      push('nav.' + name, { url: location.href });
      return result;
    };
  };
  wrap('pushState');
  wrap('replaceState');
  window.addEventListener('popstate', () => push('nav.popstate', { url: location.href }), true);

  save();

  window.__tracker = {
    installId,
    segmentId: segment.id,
    get actor() {
      return actor;
    },
    setActor(a) {
      push('actor.switch', { to: a });
      actor = a;
    },
    // Returns the current segment and all earlier segments (from before reloads) as JSON.
    report() {
      return JSON.stringify(
        {
          installId,
          current: segment.id,
          segments: segments.map(({ t0, ...rest }) => rest),
        },
        null,
        2
      );
    },
    // Clears events of the current segment only.
    clear() {
      segment.events.length = 0;
      segment.t0 = performance.now();
      save();
    },
    // Removes segments from earlier page loads, keeps the current one.
    clearHistory() {
      const kept = segments.filter((s) => s.id === segment.id);
      segments.length = 0;
      segments.push(...kept);
      save();
    },
  };

  return 'installed ' + segment.id;
})();
