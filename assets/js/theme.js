/* One shared preference for every page; the approved dark theme is the default. */
(function () {
  var root = document.documentElement;
  var stored = null;
  try { stored = localStorage.getItem('theme'); } catch (_) {}
  root.dataset.theme = stored === 'light' ? 'light' : 'dark';
  function name() { return root.dataset.theme === 'light' ? 'light' : 'dark'; }
  function apply(next) {
    root.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch (_) {}
    var toggle = document.getElementById('themeToggle');
    if (toggle) toggle.setAttribute('aria-pressed', String(next === 'light'));
    window.dispatchEvent(new CustomEvent('portfolio-theme', { detail: next }));
  }
  window.portfolioTheme = { get: name, set: apply };
  document.addEventListener('DOMContentLoaded', function () {
    var toggle = document.getElementById('themeToggle');
    if (!toggle) return;
    toggle.setAttribute('aria-pressed', String(name() === 'light'));
    toggle.addEventListener('click', function () { apply(name() === 'dark' ? 'light' : 'dark'); });
  });
})();
