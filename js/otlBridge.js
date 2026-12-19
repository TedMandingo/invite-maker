(function () {
  var C = window.INV;
  if (!C) return;

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }

  // 1. Live edit fast-open mode: skip opening video gates so invitation body is immediately visible
  if (C._edit) {
    var st = window.setTimeout;
    window.setTimeout = function (fn, ms) {
      var args = [].slice.call(arguments, 2);
      return st.apply(window, [fn, Math.min(40, (+ms || 0) / 30)].concat(args));
    };
    try { HTMLMediaElement.prototype.play = function () { return Promise.resolve(); }; } catch (e) {}
    var editCss = document.createElement('style');
    editCss.textContent = [
      '#opening-preparer,#loader,#swan-loader,#akload,#opening,#cover,#intro,#opening-video,.opening,.intro-gate{display:none!important;opacity:0!important;visibility:hidden!important;pointer-events:none!important}',
      'html.invitation-preparing body>:not(#opening-preparer),html.loading body>:not(#loader){visibility:visible!important}',
      'html,body{overflow-y:auto!important;overflow-x:hidden!important;height:auto!important;scrollbar-width:none!important}',
      'body.locked,html.locked{overflow:auto!important;position:static!important}',
      '::-webkit-scrollbar{display:none!important}',
      '*,*::before,*::after{animation-delay:0s!important;transition-duration:.01s!important}'
    ].join('');
    document.head.appendChild(editCss);
    var autoOpen = function () {
      document.documentElement.classList.remove('invitation-preparing', 'loading', 'locked', 'is-locked');
      document.body.classList.remove('locked', 'is-locked', 'intro-playing');
      ['#skip', '#open', '.skip', '.skip-btn', '#open-card'].forEach(function (sel) {
        var btn = $(sel);
        if (btn && typeof btn.click === 'function') {
          try { btn.click(); } catch (e) {}
        }
      });
      document.documentElement.classList.add('opened', 'is-open');
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', autoOpen);
    else autoOpen();
  }

  function applyCustomizations() {
    // Names override when user entered custom names
    if (C._dirtyNames && C.name1) {
      var fullNames = C.name2 ? (C.name1 + ' & ' + C.name2) : C.name1;
      var n1El = $('.hero__n--1');
      var n2El = $('.hero__n--2');
      if (n1El && n2El) {
        n1El.textContent = C.name1;
        n2El.textContent = C.name2 || '';
      } else {
        var h1 = $('h1') || $('.names') || $('.hero-names') || $('#n1');
        if (h1) h1.textContent = fullNames;
      }
      $$('.letter__sig, .sig, .signature, .love .s').forEach(function (el) {
        el.textContent = fullNames;
      });
      var mono = $('.monogram');
      if (mono && C.name1 && C.name2) {
        mono.innerHTML = C.name1[0].toUpperCase() + '<i>&amp;</i>' + C.name2[0].toUpperCase();
      }
      if (C.title) document.title = C.title;
    }

    // Typography & colour overrides
    var styleRules = [];
    if (C._namesStyle) {
      var ns = C._namesStyle;
      if (ns.font) styleRules.push('h1,.names,.hero-names,#n1,#n2{font-family:' + ns.font + '!important}');
      if (ns.bold) styleRules.push('h1,.names,.hero-names,#n1,#n2{font-weight:700!important}');
      if (ns.italic) styleRules.push('h1,.names,.hero-names,#n1,#n2{font-style:italic!important}');
      if (ns.color) styleRules.push('h1,.names,.hero-names,#n1,#n2{color:' + ns.color + '!important;-webkit-text-fill-color:' + ns.color + '!important}');
    }
    if (styleRules.length) {
      var sEl = document.createElement('style');
      sEl.textContent = styleRules.join('');
      document.head.appendChild(sEl);
    }

    // Welcome / Invitation text override when dirty
    if (C._dirtyWelcome && C.welcome) {
      var noteEl = $('#letter p, #note p, .letter-copy p, .welcome p');
      if (noteEl) noteEl.textContent = C.welcome;
    }
    if (C._dirtyInvite && C.invite) {
      var invEl = $('#inv, .hero-sub, .subtitle');
      if (invEl) invEl.textContent = C.invite;
    }

    // Main Date + Calendar override when dirty
    if (C._dirtyDate && C.dc) {
      var dStr = [C.dc.wd, C.dc.dd, C.dc.mo, C.dc.yr].filter(Boolean).join(' ');
      var dtEl = $('#sealDate, #revealDate, #date .date-text, .date-value');
      if (dtEl && dStr) dtEl.textContent = dStr;
      if (C.cal) {
        $$('a[href*="calendar.google.com"]').forEach(function (a) { a.href = C.cal; });
      }
    }

    // Venue + Google Maps override when dirty
    if (C._dirtyVenue && C.venue && (C.venue.name || C.venue.addr)) {
      var vTitle = $('#venue h2, #venue .vname, #location .vname, #route .place-name');
      if (vTitle && C.venue.name) vTitle.textContent = C.venue.name;
      var vAddr = $('#venue .addr, #location .addr, #route .addr');
      if (vAddr && C.venue.addr) vAddr.textContent = C.venue.addr;
      var q = [C.venue.name, C.venue.addr, C.venue.city].filter(Boolean).join(', ');
      var gUrl = C.venue.map || ('https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q));
      $$('a[href*="google.com/maps"], a[href*="maps.app.goo.gl"], #map').forEach(function (a) {
        if (a.tagName === 'A') { a.href = gUrl; a.target = '_blank'; a.rel = 'noopener'; }
      });
    }

    // Custom Music override
    if (C._dirtySong && C.song) {
      $$('audio').forEach(function (aud) {
        if (!/friction/i.test(aud.src || '')) {
          aud.src = C.song;
        }
      });
    }

    // Inject universal centering & responsive fit CSS
    var fitCss = document.createElement('style');
    fitCss.textContent = 'html,body{max-width:100%!important;overflow-x:hidden!important}main,.page,.invitation,.wrap{margin-left:auto!important;margin-right:auto!important}';
    document.head.appendChild(fitCss);

    // Inject WhatsApp +254725205996 footer (idempotent)
    if (!document.querySelector('.akf')) {
      var bodyBg = getComputedStyle(document.body).backgroundColor || '';
      var rgb = (bodyBg.match(/\d+/g) || [250, 245, 240]).map(Number);
      var isDark = (rgb[0] * 0.3 + rgb[1] * 0.59 + rgb[2] * 0.11) < 120;
      var fg = isDark ? '#f8f3e9' : '#2a1f1b';
      var pillBg = isDark ? '#d4af5f' : '#791d30';
      var pillFg = isDark ? '#1a120d' : '#ffffff';

      var fCss = document.createElement('style');
      fCss.textContent = '.akf{position:relative;z-index:50;margin:28px auto 0;padding:16px 16px calc(76px + env(safe-area-inset-bottom,0px));max-width:360px;text-align:center;color:' + fg + ';font:500 11px/1.5 Inter,system-ui,sans-serif;letter-spacing:.02em}.akf .l1{opacity:.78}.akf .l1 b{font-weight:600}.akf .st{color:#f0b93a;letter-spacing:1px;margin-left:4px}.akf .st i{font-style:normal;opacity:.35}.akf .l2{margin-top:6px;display:flex;align-items:center;justify-content:center;gap:8px;flex-wrap:wrap}.akf .l2 a.lk{color:inherit;opacity:.9;text-decoration:none;font-weight:600;display:inline-flex;align-items:center;gap:5px}.akf .l2 a.mk{display:inline-block;padding:4px 10px;border-radius:999px;background:' + pillBg + ';color:' + pillFg + ';text-decoration:none;font-weight:700;font-size:10.5px}';
      document.head.appendChild(fCss);

      var host = $('main') || $('.invitation') || $('.page') || document.body;
      var footer = document.createElement('footer');
      footer.className = 'akf';
      footer.innerHTML = '<div class="l1">Trusted by <b>3,566 people</b><span class="st" aria-label="4 out of 5 stars">★★★★<i>★</i></span></div>' +
        '<div class="l2"><a class="lk" href="https://wa.me/254725205996" target="_blank" rel="noopener"><svg viewBox="0 0 32 32" width="15" height="15" aria-hidden="true" style="flex:none"><circle cx="16" cy="16" r="16" fill="#25D366"/><path fill="#fff" d="M23.3 8.7A10.2 10.2 0 0 0 7.2 21L5.8 26.2l5.3-1.4a10.2 10.2 0 0 0 12.2-16.1zm-7.3 15.6c-1.6 0-3.1-.4-4.4-1.2l-.3-.2-3.1.8.8-3-.2-.3a8.4 8.4 0 1 1 7.2 3.9zm4.6-6.3c-.3-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1-.2.3-.7.8-.8 1-.1.1-.3.2-.5 0-.3-.1-1.1-.4-2.1-1.3-.8-.7-1.3-1.5-1.4-1.8-.1-.3 0-.4.1-.5l.4-.4c.1-.2.2-.3.3-.4.1-.2 0-.3 0-.4s-.6-1.4-.8-1.9c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.3-.3.3-1 1-1 2.4s1 2.8 1.2 3c.1.2 2 3 4.8 4.2.7.3 1.2.5 1.6.6.7.2 1.3.2 1.8.1.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.6-.3z"/></svg><span>+254725205996</span></a><a class="mk" href="https://wa.me/254725205996" target="_blank" rel="noopener">Make your own</a></div>';
      if (host === document.body) document.body.appendChild(footer);
      else host.insertAdjacentElement('afterend', footer);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', applyCustomizations);
  else applyCustomizations();

  window.addEventListener('message', function (e) {
    if (!e.data || e.data.type !== 'scrollTo') return;
    var map = {
      opening: 'h1,header,#front,#invitation',
      couple: 'h1,.names,.hero-names',
      date: '#date,#sealDate,.date-section',
      functions: '#programme,#eve,#evening,.timeline',
      venue: '#venue,#location,#route,#map',
      photos: '#letter,#gallery,.album',
      welcome: '#rsvp,.bye,footer.akf'
    };
    var sel = map[e.data.section] || 'h1';
    var el = $(sel);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
})();
