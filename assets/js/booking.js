/* Cal.com is the single source of truth for timezones, personal details, and
   booking confirmation. The parent never puts personal data in a URL. */
(function () {
  'use strict';
  var serviceView = document.getElementById('service-view');
  var scheduleView = document.getElementById('schedule-view');
  var cards = Array.from(document.querySelectorAll('.service-card'));
  var inline = document.getElementById('cal-inline');
  var skeleton = document.getElementById('cal-skeleton');
  var direct = document.getElementById('directBooking');
  var status = document.getElementById('booking-status');
  var statusMessage = document.getElementById('status-message');
  var retry = document.getElementById('retryBooking');
  var selected = null, activeApi = null, sequence = 0, timeoutId = null, statusKey = 'booking_loading';
  var sdkLoad = null, sdkReady = false;
  var SDK_URL = 'https://app.cal.com/embed/embed.js';
  var CAL_ORIGIN = 'https://app.cal.com';
  var TIMEOUT_MS = 15000;

  function t(key) { return window.i18n ? window.i18n.t(key) : (translations.en[key] || key); }
  function theme() { return window.portfolioTheme ? window.portfolioTheme.get() : 'dark'; }
  function clearDeadline() { if (timeoutId !== null) clearTimeout(timeoutId); timeoutId = null; }
  function updateStatus(key, mode) {
    statusKey = key;
    statusMessage.dataset.i18n = key;
    statusMessage.textContent = t(key);
    status.dataset.state = mode;
    status.hidden = mode === 'ready';
    retry.hidden = mode !== 'failed';
    skeleton.hidden = mode !== 'loading';
    // The target stays sized and measurable while it loads, so the iframe
    // receives the correct layout. Only its loading skeleton is overlaid.
    inline.dataset.state = mode;
    inline.setAttribute('aria-busy', String(mode === 'loading'));
    inline.inert = mode === 'loading' || mode === 'failed';
    inline.setAttribute('aria-hidden', String(inline.inert));
  }
  function refreshText() {
    if (!selected) return;
    document.getElementById('selected-title').textContent = t('svc_' + selected.dataset.service + '_title');
    document.getElementById('selected-description').textContent = t('svc_' + selected.dataset.service + '_desc');
    document.getElementById('selected-duration').textContent = t(selected.dataset.durationKey);
    statusMessage.textContent = t(statusKey);
  }
  window.onLanguageChange = refreshText;

  // Official loader queue shape; wait for its script load/error, NOT for the
  // existence of the namespace, which is created synchronously by the stub.
  function initialiseCal(namespace) {
    if (sdkReady && typeof window.Cal === 'function') {
      window.Cal('init', namespace, { origin: CAL_ORIGIN });
      return Promise.resolve(window.Cal.ns[namespace]);
    }
    if (sdkLoad) {
      window.Cal('init', namespace, { origin: CAL_ORIGIN });
      return sdkLoad.then(function(){ return window.Cal.ns[namespace]; });
    }
    var stub = function () {
      var cal = window.Cal, args = arguments;
      if (args[0] === 'init') {
        var ns = args[1];
        var api = cal.ns[ns] || function(){ api.q.push(arguments); };
        api.q = api.q || [];
        cal.ns[ns] = api;
        api.q.push(args);
        cal.q.push(['initNamespace', ns]);
        return;
      }
      cal.q.push(args);
    };
    stub.ns = {}; stub.q = []; stub.loaded = true;
    window.Cal = stub;
    window.Cal('init', namespace, { origin: CAL_ORIGIN });
    sdkLoad = new Promise(function (resolve, reject) {
      var script = document.createElement('script');
      script.src = SDK_URL;
      script.async = true;
      var settled = false;
      function fail() {
        if (settled) return;
        settled = true; clearTimeout(timer);
        script.remove();
        if (window.Cal === stub) delete window.Cal;
        sdkLoad = null; sdkReady = false;
        reject(new Error('Cal.com SDK unavailable'));
      }
      var timer = setTimeout(fail, TIMEOUT_MS);
      script.onerror = fail;
      script.onload = function () {
        if (settled) return;
        settled = true; clearTimeout(timer);
        sdkReady = true; sdkLoad = null; resolve();
      };
      document.head.appendChild(script);
    });
    return sdkLoad.then(function(){ return window.Cal.ns[namespace]; });
  }

  function cancelCalendar() {
    sequence++; clearDeadline(); activeApi = null;
    inline.replaceChildren();
    inline.setAttribute('aria-busy', 'false');
  }
  function mountCalendar() {
    if (!selected) return;
    cancelCalendar();
    var run = sequence;
    var namespace = 'consultation-' + run;
    var path = 'sabuniemmanuelc/' + selected.dataset.service;
    var target = document.createElement('div');
    target.id = 'cal-target-' + run; target.className = 'cal-target';
    inline.appendChild(target);
    direct.href = selected.href;
    updateStatus('booking_loading', 'loading');
    function current() { return run === sequence && selected !== null; }
    function failed() {
      if (!current() || status.dataset.state === 'booked') return;
      clearDeadline();
      updateStatus('booking_failed', 'failed');
    }
    function ready() {
      if (!current() || status.dataset.state === 'booked') return;
      clearDeadline();
      updateStatus('booking_ready', 'ready');
    }
    function booked() {
      if (!current()) return;
      clearDeadline();
      updateStatus('booking_submitted', 'booked');
    }
    // Covers both SDK boot and a script that loads but never produces a usable calendar.
    timeoutId = setTimeout(failed, TIMEOUT_MS + 3000);
    initialiseCal(namespace).then(function(api){
      if (!current()) return;
      if (typeof api !== 'function') throw new Error('Cal.com namespace unavailable');
      activeApi = api;
      api('on', {action:'linkReady', callback:ready});
      api('on', {action:'bookerReady', callback:ready});
      api('on', {action:'linkFailed', callback:failed});
      api('on', {action:'bookingSuccessfulV2', callback:booked});
      api('on', {action:'bookingSuccessful', callback:booked});
      // Register first, then mount. Use the actual DOM node's unique ID.
      // No name/email/phone/project-brief query params. Cal.com collects them.
      api('inline', {
        elementOrSelector:'#' + target.id,
        calLink:path,
        config:{layout:'month_view', theme:theme()}
      });
      api('ui', {theme:theme(), hideEventTypeDetails:true, showTimezoneWhenEventDetailsHidden:true});
    }).catch(failed);
  }
  function changeStep(isSchedule) {
    serviceView.hidden = isSchedule;
    scheduleView.hidden = !isSchedule;
    var a = document.getElementById('step-service');
    var b = document.getElementById('step-schedule');
    a.classList.toggle('active', !isSchedule);
    a.classList.toggle('done', isSchedule);
    b.classList.toggle('active', isSchedule);
    a.removeAttribute('aria-current'); b.removeAttribute('aria-current');
    (isSchedule ? b : a).setAttribute('aria-current','step');
  }
  function reflectSelection() {
    try {
      var url = new URL(location.href);
      if (selected) url.searchParams.set('service', selected.dataset.service);
      else url.searchParams.delete('service');
      history.replaceState(null, '', url.pathname + url.search + url.hash);
    } catch (_) {}
  }
  function select(card, isDeepLink) {
    selected = card;
    refreshText();
    changeStep(true);
    reflectSelection();
    mountCalendar();
    if (!isDeepLink) document.getElementById('selected-title').focus();
  }
  cards.forEach(function(card){
    // Native href remains a direct fallback when JavaScript is unavailable.
    card.addEventListener('click', function(event){
      if(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
      event.preventDefault();
      select(card);
    });
  });
  document.getElementById('changeService').addEventListener('click', function(){
    var previous = selected;
    cancelCalendar(); selected = null;
    changeStep(false); reflectSelection();
    if(previous) previous.focus({preventScroll:true});
  });
  retry.addEventListener('click', mountCalendar);
  window.addEventListener('portfolio-theme', function(event){
    if (activeApi) { try { activeApi('ui', {theme:event.detail}); } catch (_) {} }
  });
  // Apply deep links after the i18n manager has populated the translated labels.
  document.addEventListener('DOMContentLoaded', function(){
    var query = new URLSearchParams(location.search).get('service');
    if (!query) return;
    var match = cards.find(function(card){ return card.dataset.service === query.toLowerCase(); });
    if (match) select(match, true);
  });
})();
