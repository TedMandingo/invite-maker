(function () {
  var C = window.INV;
  var L = window.LUX;
  if (!C && !L) return;

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }

  var isLiveEdit = Boolean((C && C._edit) || (L && L._edit));
  var skipGateInLive = !L || !L.intro || L.intro.skipOpeningInLive !== false;

  // 1. Live edit fast-open mode: skip opening video/loader gates unless user disables skip
  if (isLiveEdit && skipGateInLive) {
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
      ['#skip', '#open', '.skip', '.skip-btn', '#open-card', '#unwrap'].forEach(function (sel) {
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

  function formatReadableDate(iso, timeStr) {
    if (!iso) return '';
    var d = new Date(iso + 'T12:00:00');
    if (isNaN(d.getTime())) return iso;
    var wd = d.toLocaleDateString('en-US', { weekday: 'long' });
    var mo = d.toLocaleDateString('en-US', { month: 'long' });
    var day = d.getDate();
    var yr = d.getFullYear();
    var out = wd + ', ' + day + ' ' + mo + ' ' + yr;
    if (timeStr) out += ' · ' + timeStr;
    return out;
  }

  function applyCustomizations() {
    var dirty = (L && L.dirty) || {};
    var isCard = L && L.category === 'card';

    // Hide upstream embedded marketing widgets (e.g., laylat-al-omr)
    var cleanupCss = document.createElement('style');
    cleanupCss.textContent = '#otl-mgr,#otl-clients-capture,#otl-request,.otl-legal{display:none!important}';
    document.head.appendChild(cleanupCss);

    // 0. Intro cue / gate label
    if (L && dirty.intro && L.intro && L.intro.cueText) {
      var cue = $('#introBlow, #cue, .intro__hint, .cover__text, .hint-text, [data-block="intro"] .sub, [data-block="cover"] .sub');
      if (cue) cue.textContent = L.intro.cueText;
    }

    // A. Guest envelope personalization banner
    if (L && dirty.forGuest && L.forGuest && L.forGuest.trim()) {
      $$('#forGuest, #heroFor, #coverTo, #letterTo, #introTo, .for-guest').forEach(function (el) {
        el.textContent = L.forGuest.trim();
        el.hidden = false;
        if (el.style) el.style.display = '';
      });
    }

    // B. Hero Names / Recipients / Monogram / Typography
    var name1 = L && L.hero ? (L.hero.displayOrder === 'b' ? L.hero.secondaryName : L.hero.primaryName) : (C && C.name1);
    var name2 = L && L.hero ? (L.hero.displayOrder === 'b' ? L.hero.primaryName : L.hero.secondaryName) : (C && C.name2);
    var namesDirty = (L && dirty.names) || (C && C._dirtyNames);

    if (namesDirty && !isCard && name1) {
      var isBday = L && L.category === 'birthday';
      var fullNames = (!isBday && name2) ? (name1 + ' & ' + name2) : name1;
      var n1El = $('.hero__n--1');
      var n2El = $('.hero__n--2');
      if (n1El && n2El && !isBday) {
        n1El.textContent = name1;
        n2El.textContent = name2 || '';
      } else {
        var h1 = $('h1') || $('.names') || $('.hero-names') || $('#n1');
        if (h1) h1.textContent = (isBday && L.hero.milestoneHeadline) ? L.hero.milestoneHeadline : fullNames;
      }
      $$('.letter__sig, .sig, .signature strong, .love .s').forEach(function (el) {
        el.textContent = (L && L.letter && L.letter.signature) || fullNames;
      });
      var mono = $('.monogram');
      if (mono) {
        if (L && L.hero && L.hero.monogram) mono.innerHTML = L.hero.monogram.replace(/&/g, '<i>&amp;</i>');
        else if (name1 && name2 && !isBday) mono.innerHTML = name1[0].toUpperCase() + '<i>&amp;</i>' + name2[0].toUpperCase();
      }
      if (L && L.hero) {
        if (L.hero.eyebrow) {
          var eye = $('.hero__eye, .hero-eyebrow, .first__eyebrow');
          if (eye) eye.textContent = L.hero.eyebrow;
        }
        if (L.hero.subtitle) {
          var sub = $('#inv, .hero-sub, .subtitle, .first__sub');
          if (sub) sub.textContent = L.hero.subtitle;
        }
      }
      if (C && C.title) document.title = C.title;
    }

    // Hero Font & Color overrides
    var ns = (L && L.hero && L.hero.namesStyle) || (C && C._namesStyle);
    if (ns && (ns.font || ns.bold || ns.italic || ns.color)) {
      var styleRules = [];
      var target = 'h1,.hero__n--1,.hero__n--2,.names,.hero-names,#n1,#n2';
      if (ns.font) styleRules.push(target + '{font-family:' + ns.font + '!important}');
      if (ns.bold) styleRules.push(target + '{font-weight:700!important}');
      if (ns.italic) styleRules.push(target + '{font-style:italic!important}');
      if (ns.color) styleRules.push(target + '{color:' + ns.color + '!important;-webkit-text-fill-color:' + ns.color + '!important}');
      var sEl = document.createElement('style');
      sEl.textContent = styleRules.join('');
      document.head.appendChild(sEl);
    }

    // Love Simulator (Sims) HUD Meters
    if (L && dirty.hud && Array.isArray(L.hudMeters)) {
      var hudBtns = $$('#hud button, #hud .hud-item, .hud > *');
      hudBtns.forEach(function (el, idx) {
        var m = L.hudMeters[idx];
        if (m) el.textContent = (el.textContent.match(/^[^\w\s]{1,2}\s*/) || [''])[0] + m.label + ' ' + m.val;
      });
    }

    // C. Personal Envelope Letter & Quote
    if (L && dirty.letter && L.letter) {
      if (L.letter.heading) {
        var lh = $('#letter h2, .letter-chapter h2, .letter-section h2, #note h2, #letter-title, #last-letter h2');
        if (lh) lh.textContent = L.letter.heading;
      }
      if (L.letter.body) {
        var paras = $$('#letter p:not(.folio):not(.letter__sig), .letter-copy p, #note p, .christmas-letter p, .personal-note p, #last-letter p');
        if (paras.length) {
          paras[0].textContent = L.letter.body;
          for (var pi = 1; pi < paras.length; pi++) paras[pi].style.display = 'none';
        }
      }
      if (L.letter.signature) {
        $$('.letter__sig, .sig, .signature strong, .love .s').forEach(function (el) {
          el.textContent = L.letter.signature;
        });
      }
      if (L.letter.promiseQuote) {
        var qp = $('#promise p, #written-promise p, .blessing p');
        if (qp) qp.textContent = L.letter.promiseQuote;
      }
    } else if (C && C._dirtyWelcome && C.welcome) {
      var noteEl = $('#letter p, #note p, .letter-copy p, .welcome p');
      if (noteEl) noteEl.textContent = C.welcome;
    }

    // D. Greeting Card Per-Template Scenes
    if (isCard && L) {
      if (dirty.noelCard && L.noelCard) {
        if ($('#title')) $('#title').textContent = L.noelCard.title;
        if ($('.hint-text')) $('.hint-text').textContent = L.noelCard.shakeCue;
        if ($('#to')) $('#to').textContent = L.noelCard.to;
        if ($('#wish')) $('#wish').textContent = L.noelCard.wish;
        if ($('#from')) $('#from').textContent = L.noelCard.from;
        if ($('#again')) $('#again').textContent = L.noelCard.replayCue;
      }
      if (dirty.frostPoem && L.frostPoem) {
        var ug = $('#underGlass');
        if (ug) {
          var fh1 = $('h1', ug);
          if (fh1) fh1.textContent = L.frostPoem.greeting;
          var fps = $$('p', ug);
          if (fps[0]) fps[0].textContent = L.frostPoem.line1;
          if (fps[1]) fps[1].textContent = L.frostPoem.line2;
          if (fps[fps.length - 1] && L.frostPoem.bottomWish) fps[fps.length - 1].textContent = L.frostPoem.bottomWish;
        }
        if (L.cardExtras && L.cardExtras.sender && $('#underGlass strong')) {
          $('#underGlass strong').textContent = L.cardExtras.sender;
        }
      }
      if (dirty.momGifts && L.momGifts) {
        if ($('.locket figcaption .script')) $('.locket figcaption .script').textContent = L.momGifts.locketScript;
        if ($('#gift-code')) $('#gift-code').textContent = L.momGifts.voucherCode;
        if ($('.gift-kind')) $('.gift-kind').textContent = L.momGifts.certTitle;
      }
      if (dirty.stamps && Array.isArray(L.stamps)) {
        $$('.stamp-button').forEach(function (btn, idx) {
          var st = L.stamps[idx];
          if (!st) return;
          var txtEl = $('.post-name, span', btn);
          if (txtEl) btn.setAttribute('aria-label', st.title + ' · ' + st.year);
        });
      }
      if (dirty.treeGifts && Array.isArray(L.treeGifts)) {
        $$('#tree button').forEach(function (btn, idx) {
          var g = L.treeGifts[idx];
          if (g) btn.textContent = '✦ ' + g.title;
        });
      }
      if ((dirty.cardExtras || dirty.names) && L.cardExtras) {
        var ce = L.cardExtras;
        if (ce.headline) $$('#greeting h1, h1, #letter-title, #album-name').forEach(function (h) { h.textContent = ce.headline; });
        if (ce.recipient) $$('.personal-note h2, .tag-name').forEach(function (el) { el.textContent = 'Dearest ' + ce.recipient + ','; });
        if (ce.sender) $$('.signature strong, #from, .dedication .hand').forEach(function (el) { el.textContent = ce.sender; });
        if (ce.wishPrompt && $('#wish-message')) $('#wish-message').textContent = ce.wishPrompt;
      }
    }

    // E. Main Date, Scratch Cue, Calendar & Countdown
    var dateIso = (L && L.scheduleDate && L.scheduleDate.mainDate) || '';
    var timeStr = (L && L.scheduleDate && L.scheduleDate.mainTime) || '';
    var customDateTxt = L && L.scheduleDate && L.scheduleDate.dateLabel ? L.scheduleDate.dateLabel.trim() : '';
    var showCd = L && L.scheduleDate ? L.scheduleDate.showCountdown !== false : true;
    var showCal = L && L.scheduleDate ? L.scheduleDate.showCalendar !== false : true;

    if (L && dirty.date && L.scheduleDate && L.scheduleDate.scratchCue) {
      var sh = $('#scratchHint, .scratch-hint, #envHint');
      if (sh) sh.textContent = L.scheduleDate.scratchCue;
    }

    if ((L && dirty.date && (dateIso || customDateTxt)) || (C && C._dirtyDate && C.dc)) {
      var formatted = customDateTxt || formatReadableDate(dateIso, timeStr);
      if (dateIso) {
        var dtObj = new Date(dateIso + 'T12:00:00');
        if (!isNaN(dtObj.getTime())) {
          var wd = dtObj.toLocaleDateString('en-US', { weekday: 'long' });
          var mo = dtObj.toLocaleDateString('en-US', { month: 'long' });
          var dy = String(dtObj.getDate());
          var yr = String(dtObj.getFullYear());
          if ($('#weekday')) $('#weekday').textContent = wd;
          if ($('#day')) $('#day').textContent = dy;
          if ($('#dayNumber')) $('#dayNumber').textContent = dy;
          if ($('#dateMonth')) $('#dateMonth').textContent = mo + ' ' + yr;
          if ($('#dateHour') && timeStr) $('#dateHour').textContent = timeStr;
          if ($('#calM')) $('#calM').textContent = mo;
          if ($('#calY')) $('#calY').textContent = yr;
          if ($('#luxMonth')) $('#luxMonth').textContent = mo;
          if ($('#luxYear')) $('#luxYear').textContent = yr;
        }
      }
      if (formatted) {
        $$('.hero__date, .hero-date, [data-date-short], #sealDate, #revealDate, .arch__date, .h__date, .dance-date').forEach(function (el) {
          el.textContent = formatted;
        });
      }
      if (C && C.cal) $$('a[href*="calendar.google.com"]').forEach(function (a) { a.href = C.cal; });
    }
    if (L && !showCd) $$('#countdown, #cd, [data-block="countdown"]').forEach(function (el) { el.style.display = 'none'; });
    if (L && !showCal) $$('#calAdd, #calendar, #calBtn').forEach(function (el) { el.style.display = 'none'; });

    // F. Programme Milestones
    if (L && dirty.programme && Array.isArray(L.programme) && L.programme.length) {
      var listItems = $$('.plan li, .steps li, .programme-folio .programme-leaf, .fan-stage .fan-leaf, #evTrack .sc, #eve .eve__item, .tl .tl__item, .dance-card .dance-item');
      listItems.forEach(function (el, idx) {
        var item = L.programme[idx];
        if (!item) { el.style.display = 'none'; return; }
        el.style.display = '';
        var tEl = $('time, .sc__t, .time, .leaf-time, .moment-time, strong', el);
        var hEl = $('b, h3, .sc__h, .leaf-title, .moment-title', el);
        var dEl = $('span, p, .sc__d, .leaf-note, .moment-note', el);
        if (tEl && item.time) tEl.textContent = item.time;
        if (hEl && item.title) hEl.textContent = item.title;
        if (dEl && dEl !== hEl && dEl !== tEl && item.note) dEl.textContent = item.note;
      });
    }

    // G. Venue & Route
    var vName = (L && L.venue && L.venue.name) || (C && C.venue && C.venue.name) || '';
    var vAddr = (L && L.venue && L.venue.address) || (C && C.venue && C.venue.addr) || '';
    var vMap = (L && L.venue && L.venue.mapsLink) || (C && C.venue && C.venue.map) || '';
    if ((L && dirty.venue) || (C && C._dirtyVenue)) {
      if (vName) {
        $$('#venueName, .venue__name, .vname, .place-name, #venue h3, #location h3, #spot h2, .spot__txt h2, .hero__place, .first__place').forEach(function (el) {
          el.textContent = vName;
        });
      }
      if (vAddr) {
        $$('#venueAddress, .v-addr, .addr, .venue__a, .venue-address, .venue-location').forEach(function (el) {
          el.textContent = vAddr;
        });
      }
      var query = [vName, vAddr].filter(Boolean).join(', ');
      var gUrl = vMap || ('https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(query));
      $$('a[href*="google.com/maps"], a[href*="maps.app.goo.gl"], #route, #map').forEach(function (el) {
        if (el.tagName === 'A') { el.href = gUrl; el.target = '_blank'; el.rel = 'noopener'; }
      });
    }

    // H. Dress Code & Swatches
    if (L && (dirty.dress || dirty.swatches) && L.dress) {
      if (L.dress.heading) {
        $$('#swName, [data-block="dress"] .sub, #dress .mood-card h3, #dress-title').forEach(function (el) { el.textContent = L.dress.heading; });
      }
      if (L.dress.note) {
        $$('#dress p:not(.folio), #attire .fabric-note, #dress-code > p').forEach(function (el) { el.textContent = L.dress.note; });
      }
      if (Array.isArray(L.dress.swatches) && L.dress.swatches.length) {
        var swEls = $$('.swatches .swatch, .shades__l li, .sw .sw-dot, .palette .dot, .pal .dot, #cas button, .dress-swatch');
        swEls.forEach(function (el, idx) {
          var sw = L.dress.swatches[idx];
          if (!sw) return;
          if (el.tagName === 'LI') {
            el.style.setProperty('--c', sw.hex);
            var sp = $('span', el);
            var ii = $('i', el);
            if (sp) sp.textContent = sw.label || sw.hex;
            if (ii) ii.style.backgroundColor = sw.hex;
          } else {
            el.style.background = sw.hex;
            el.style.backgroundColor = sw.hex;
            el.title = sw.label || '';
          }
        });
      }
    }

    // I. Custom Photography
    if (L && dirty.photos && L.photos) {
      if (L.photos.portraitSrc) {
        $$('.portrait img, .locket-portrait, .letter__ph img, .couple img, [data-photo-slot] img').forEach(function (img) {
          img.src = L.photos.portraitSrc;
        });
      }
      if (L.photos.venueSrc) {
        $$('#venueF img, .venue img, .venue-diorama img, .venue-postcard img, .venue-picture img').forEach(function (img) {
          img.src = L.photos.venueSrc;
        });
        if ($('#spotPh')) $('#spotPh').style.backgroundImage = 'url(' + L.photos.venueSrc + ')';
      }
    }

    // J. Balenciaga Backstage Pass
    if (L && dirty.backstage && L.backstage) {
      var pass = $('[data-block="details"], .pass-sec');
      if (pass) {
        var passDate = $('.pass-date, .pass__sub', pass);
        if (passDate && L.backstage.badge) passDate.textContent = L.backstage.badge;
      }
    }

    // K. Good to Know / Cloche / FAQ
    if (L && dirty.detailsFaq && Array.isArray(L.detailsFaq)) {
      var faqItems = $$('[data-block="faq"] details, .faq details, [data-block="details"] details, .cloche-notes .note-btn');
      faqItems.forEach(function (el, idx) {
        var item = L.detailsFaq[idx];
        if (!item) { el.style.display = 'none'; return; }
        el.style.display = '';
        var sum = $('summary, strong, h3', el);
        var p = $('p, .faq-a', el);
        if (sum && item.title) sum.textContent = item.title;
        if (p && item.text) p.textContent = item.text;
      });
    }

    // L. RSVP
    if (L && dirty.rsvp && L.rsvp) {
      $$('#rsvp, [data-block="rsvp"]').forEach(function (sec) { sec.style.display = L.rsvp.enabled ? '' : 'none'; });
      if (L.rsvp.enabled) {
        if (L.rsvp.heading) {
          var rh = $('#rsvp h2, #rsvp-title');
          if (rh) rh.textContent = L.rsvp.heading;
        }
        if (L.rsvp.thanksMessage) {
          var dt = $('#doneP, #thanksText, #thP');
          if (dt) dt.textContent = L.rsvp.thanksMessage;
        }
        $$('#plus, [name="plus"]').forEach(function (el) {
          var row = el.closest('label, .row, .f, div');
          if (row) row.style.display = L.rsvp.allowPlusOne ? '' : 'none';
        });
        $$('#food, [name="food"], [name="menu"], [name="dietary"]').forEach(function (el) {
          var row = el.closest('label, fieldset, .row, .f, div');
          if (row) row.style.display = L.rsvp.allowDietary ? '' : 'none';
        });
        $$('#song, [name="song"]').forEach(function (el) {
          var row = el.closest('label, .row, .f, div');
          if (row) row.style.display = L.rsvp.allowSong ? '' : 'none';
        });
      }
    }

    // M. Custom Music
    var customSong = (L && L.music && !L.music.useOriginal && C && C.song) ? C.song : (C && C._dirtySong && C.song ? C.song : '');
    if (customSong) {
      $$('audio').forEach(function (aud) {
        if (!/friction/i.test(aud.src || '')) aud.src = customSong;
      });
    }

    // N. Centered responsive layout & WhatsApp +254725205996 Footer
    var fitCss = document.createElement('style');
    fitCss.textContent = 'html,body{max-width:100%!important;overflow-x:hidden!important}main,.page,.invitation,.wrap{margin-left:auto!important;margin-right:auto!important}';
    document.head.appendChild(fitCss);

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
    if (e.data.selector) {
      var explicit = $(e.data.selector);
      if (explicit) explicit.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    var map = {
      opening: 'h1,header,#front,#invitation,#intro',
      intro: '#intro,#cover,.cover,.intro',
      names: 'h1,.hero__n--1,.names,.hero-names',
      couple: 'h1,.hero__n--1,.names,.hero-names',
      hud: '#hud,#status',
      letter: '#letter,.letter-section,.christmas-letter,#promise,#envsec,#note',
      date: '#date,#sealDate,.date-section,#calendar,#scratchWrap',
      programme: '#programme,#eve,#evening,#dance-card,.timeline,[data-block="plan"]',
      functions: '#programme,#eve,#evening,#dance-card,.timeline',
      venue: '#venue,#location,#route,#map,#spot',
      dress: '#dress,#attire,#shades,#dress-code,[data-block="dress"]',
      photos: '.portrait,#venueF,.locket,#album',
      backstage: '[data-block="details"],.pass-sec',
      faq: '[data-block="faq"],.faq,#guest-notes,[data-block="details"]',
      rsvp: '#rsvp,[data-block="rsvp"]',
      cardExtras: '#wish,#gifts,#gifts-title,.wish-card',
      noelCard: '#intro,.intro',
      noelBody: '#card,.card',
      frostGlass: '#glass,.glass',
      frostPoem: '#underGlass,.poem',
      momCover: '.cover,#opening',
      momLocket: '#keepsake',
      momGifts: '#gifts',
      albumCover: '#cover',
      albumStamps: '#album',
      albumTree: '#tree',
      albumLast: '#last-letter',
      carouselIntro: '.theatre,#greeting',
      carouselLetter: '#letter',
      carouselWish: '#wish',
      music: 'audio,#musicDock,#sound',
      welcome: '#rsvp,.bye,footer.akf'
    };
    var sel = map[e.data.section] || 'h1';
    var el = $(sel);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
})();
