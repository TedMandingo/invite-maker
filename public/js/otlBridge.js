(function () {
  var C = window.INV;
  var L = window.LUX;
  if (!C && !L) return;

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }

  var isLiveEdit = Boolean((C && C._edit) || (L && L._edit));
  var skipGateInLive = !L || !L.intro || L.intro.skipOpeningInLive !== false;
  var editingIntroScene = Boolean(L && L._selectedScene === 'intro');

  // 1. Live edit fast-open mode: skip loader clutter while keeping hero containers intact
  if (isLiveEdit && skipGateInLive && !editingIntroScene) {
    var st = window.setTimeout;
    window.setTimeout = function (fn, ms) {
      var args = [].slice.call(arguments, 2);
      return st.apply(window, [fn, Math.min(40, (+ms || 0) / 30)].concat(args));
    };
    try { HTMLMediaElement.prototype.play = function () { return Promise.resolve(); }; } catch (e) {}
    try { if (navigator.vibrate) navigator.vibrate = function () { return false; }; } catch (e) {}
    var editCss = document.createElement('style');
    editCss.textContent = [
      '#opening-preparer,#loader,#swan-loader,#akload{display:none!important;opacity:0!important;visibility:hidden!important;pointer-events:none!important}',
      'html.invitation-preparing body>:not(#opening-preparer),html.loading body>:not(#loader){visibility:visible!important}',
      'html,body{overflow-y:auto!important;overflow-x:hidden!important;height:auto!important;scrollbar-width:none!important}',
      'body.locked,html.locked{overflow:auto!important;position:static!important}',
      '::-webkit-scrollbar{display:none!important}',
      '.rv,.reveal,.story-scene,.dinfo,.hero,.hero__names,.hero__tog,.hero__inv,.hero__date,.hero__place,.fade,.env,.note,.wcard,.eve__tx,.v-name,.v-addr,.v-acts,.v-map,.v-how,.fab,.pal,.dc,.faq,.cd,.love,.hero__n,.hero__n--1,.hero__n--2,.t,.t.rv,.name.ink,.date.ink,.lace__ph,.e2__names .name.ink{opacity:1!important;transform:none!important;visibility:visible!important;filter:none!important;clip-path:none!important}',
      '.intro .hero,.intro .hero__n{transition:none!important;animation:none!important}',
      '.intro.is-editorial-peek .intro__hint,.intro.is-editorial-peek .mic,.intro.is-editorial-peek .intro__veil{display:none!important}',
      '.intro.is-editorial-peek .intro__last,.intro.is-editorial-peek .intro__blur{opacity:1!important;visibility:visible!important}',
      '.intro.is-editorial-peek{min-height:540px!important;height:auto!important}',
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
      // Only collapse pure overlay curtains that do NOT host hero/main content
      $$('#opening,#cover,#intro,#opening-video,.opening,.intro-gate').forEach(function (el) {
        if (el.querySelector('.hero, h1, .hero__names, .names, .first__main, main, #album-name')) {
          el.classList.add('is-editorial-peek', 'is-names', 'is-go', 'is-still');
          return;
        }
        el.style.setProperty('display', 'none', 'important');
        el.style.setProperty('visibility', 'hidden', 'important');
        el.style.setProperty('pointer-events', 'none', 'important');
      });
      $$('.first, #first, .intro, #intro, .dstage, #dstage, .reveal, .rv, .t.rv, .hero__n, .eve li').forEach(function (el) {
        el.classList.add('is-landed', 'is-in', 'is-lit', 'is-names');
      });
      document.documentElement.classList.add('opened', 'is-open');
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', autoOpen);
    else autoOpen();
  } else if (isLiveEdit && editingIntroScene) {
    var peekCss = document.createElement('style');
    peekCss.textContent = '#opening-preparer,#loader,#swan-loader,#akload{display:none!important}html,body{overflow-y:auto!important;height:auto!important}html,body,*{scrollbar-width:none!important;-ms-overflow-style:none!important}*::-webkit-scrollbar,::-webkit-scrollbar{width:0!important;height:0!important;display:none!important}body.locked,html.locked{overflow:auto!important}#intro,#cover,#opening,.opening{opacity:1!important;visibility:visible!important;pointer-events:auto!important}';
    document.head.appendChild(peekCss);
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
      $$('#introBlow, #cue, .intro__blow, .intro__or, .cover__text, .cover__hint, .hint-text, [data-block="intro"] .sub, [data-block="cover"] .sub').forEach(function (cue) {
        if (cue.id === 'introBlow' || !/or simply tap/i.test(cue.textContent || '')) cue.textContent = L.intro.cueText;
      });
    }

    // A. Guest envelope personalization banner
    if (L && dirty.forGuest && L.forGuest && L.forGuest.trim()) {
      $$('#forGuest, #heroFor, #introFor, #coverTo, #letterTo, #introTo, .for-guest').forEach(function (el) {
        el.textContent = L.forGuest.trim();
        el.hidden = false;
        if (el.style) el.style.display = '';
      });
    }

    // B. Hero Names / Recipients / Monogram / Typography (All 31 OTL templates)
    var name1 = L && L.hero ? (L.hero.displayOrder === 'b' ? L.hero.secondaryName : L.hero.primaryName) : (C && C.name1);
    var name2 = L && L.hero ? (L.hero.displayOrder === 'b' ? L.hero.primaryName : L.hero.secondaryName) : (C && C.name2);
    var namesDirty = (L && dirty.names) || (C && C._dirtyNames);

    if (namesDirty && !isCard && name1) {
      var isBday = L && L.category === 'birthday';
      var fullNames = (!isBday && name2) ? (name1 + ' & ' + name2) : name1;
      var n1El = $('.hero__n--1');
      var n2El = $('.hero__n--2');
      var inkNames = $$('.first .card .name.ink, #first .card .name.ink');
      var lastSpans = $$('.first .card .caps.last, #first .card .caps.last');
      if (n1El && n2El && !isBday) {
        n1El.textContent = name1;
        n2El.textContent = name2 || '';
      } else if (inkNames.length >= 2 && !isBday) {
        var splitPair = function (full) {
          var parts = String(full || '').trim().split(/\s+/).filter(Boolean);
          return parts.length > 1 ? [parts[0], parts.slice(1).join(' ')] : [parts[0] || '', ''];
        };
        if (lastSpans.length === 2) {
          var p1 = splitPair(name1);
          var p2 = splitPair(name2 || '');
          inkNames[0].textContent = p1[0];
          inkNames[1].textContent = p2[0];
          lastSpans[0].textContent = p1[1];
          lastSpans[0].style.display = p1[1] ? '' : 'none';
          lastSpans[1].textContent = p2[1];
          lastSpans[1].style.display = p2[1] ? '' : 'none';
        } else {
          inkNames[0].textContent = name1;
          inkNames[1].textContent = name2 || '';
        }
      } else if (inkNames.length >= 1) {
        inkNames[0].textContent = name1;
      } else {
        var h1 = $('.hero__names, h1.vh, h1.h__names, h1.h__name, .hero-names, .card-names, .card-lettering, .rel__names, #n1') || $('h1:not(.sr)');
        if (h1) h1.textContent = (isBday && L.hero.milestoneHeadline) ? L.hero.milestoneHeadline : fullNames;
      }
      // Keep secondary envelope mirror names in sync too
      $$('.env .name.ink, .e2__names .name.ink').forEach(function (el, idx) {
        if (idx % 2 === 0 && name1) el.textContent = String(name1).split(/\s+/)[0];
        else if (idx % 2 === 1 && name2) el.textContent = String(name2).split(/\s+/)[0];
      });
      // Auto-fit hero heading / ink names to viewport width so names never clip on phone width
      var fitLuxuryNames = function () {
        var card = $('.first .card, .hero, main');
        var maxW = ((card && card.clientWidth) || document.documentElement.clientWidth || 370) - 28;
        $$('.first h1, .hero__names').forEach(function (hEl) {
          var targets = $$('.name.ink, .hero__n', hEl);
          var list = targets.length ? targets : [hEl];
          list.forEach(function (t) { t.style.fontSize = ''; });
          var fsList = list.map(function (t) { return parseFloat(getComputedStyle(t).fontSize) || 40; });
          var guard = 0;
          while (hEl.scrollWidth > maxW && guard < 18) {
            guard += 1;
            fsList = fsList.map(function (fs) { return Math.max(22, fs * 0.92); });
            list.forEach(function (t, i) { t.style.setProperty('font-size', fsList[i].toFixed(1) + 'px', 'important'); });
          }
        });
      };
      fitLuxuryNames();
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitLuxuryNames);
      $$('.intro__s, .hero .s, span.s').forEach(function (el) {
        if (el.closest('header, .first, .hero')) el.textContent = name1;
      });
      $$('.letter__sig, .env__sig, .card__sig, .flip__sig, .sig, .signature strong, .love .s').forEach(function (el) {
        el.textContent = (L && L.letter && L.letter.signature) || fullNames;
      });
      $$('.monogram, .intro__mono, .desk__head, .scene-monogram').forEach(function (mono) {
        if (L && L.hero && L.hero.monogram) mono.innerHTML = L.hero.monogram.replace(/&/g, '<i>&amp;</i>');
        else if (name1 && name2 && !isBday) mono.innerHTML = name1[0].toUpperCase() + '<i>&amp;</i>' + name2[0].toUpperCase();
        else mono.textContent = name1[0].toUpperCase();
      });
      if (L && L.hero) {
        if (L.hero.eyebrow) {
          $$('.hero__tog, .hero__eye, .hero-eyebrow, .first__eyebrow, .first__tag:not(.deva), .card-overline, .overline, .eyebrow').forEach(function (eye) {
            eye.textContent = L.hero.eyebrow;
          });
        }
        if (L.hero.subtitle) {
          $$('#inv, .hero__inv, .hero-sub, .subtitle, .first__sub, .first__cele, .first__low, .card-note, .card-message').forEach(function (sub) {
            sub.textContent = L.hero.subtitle;
          });
        }
      }
      if (C && C.title) document.title = C.title;
    }

    // Hero Font & Color overrides
    var ns = (L && L.hero && L.hero.namesStyle) || (C && C._namesStyle);
    if (ns && (ns.font || ns.bold || ns.italic || ns.color)) {
      var styleRules = [];
      var target = 'h1:not(.sr),h1:not(.sr) *,.name,.name *,.hero__n--1,.hero__n--2,.hero__names,.hero__names *,.names,.hero-names,.card-names,.card-lettering,.h__name,.h__names,.vh,.first__main,#n1,#n2';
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
        $$('#letter h2, #dear, .letter h2, .letter__dear, .letter-chapter h2, .letter-section h2, #note h2, #letter-title, #last-letter h2, [data-block="letter"] h2, .letter-sheet h2, .env h2').forEach(function (lh) {
          lh.textContent = L.letter.heading;
        });
      }
      if (L.letter.body) {
        var paras = $$('#letter p:not(.folio):not(.letter__sig):not(.caps):not(.letter__dear), .letter__txt, .letter__t, .env__txt, .card__txt, .flip__txt, .letter-copy p, #note p:not(.letter__sig), .christmas-letter p, .personal-note p, #last-letter p');
        if (paras.length) {
          paras[0].textContent = L.letter.body;
          for (var pi = 1; pi < paras.length; pi++) paras[pi].style.display = 'none';
        }
      }
      if (L.letter.signature) {
        $$('.letter__sig, .env__sig, .card__sig, .flip__sig, .sig, .signature strong, .love .s').forEach(function (el) {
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
        $$('.dinfo__d b, .hero__date, .hero-date, [data-date-short], #sealDate, #revealDate, .arch__date, .h__date, .dance-date, .first__when, .date.ink, .card-date').forEach(function (el) {
          el.textContent = formatted;
        });
      }
      if (dateIso) {
        var targetTs = new Date(dateIso + 'T' + (timeStr || '18:00') + ':00').getTime();
        if (!isNaN(targetTs)) {
          var diffMs = Math.max(0, targetTs - Date.now());
          var daysVal = String(Math.floor(diffMs / 86400000));
          var hrsVal = String(Math.floor((diffMs % 86400000) / 3600000));
          var minVal = String(Math.floor((diffMs % 3600000) / 60000));
          $$('[data-cd="d"]').forEach(function (el) { el.textContent = daysVal; });
          $$('[data-cd="h"]').forEach(function (el) { el.textContent = hrsVal; });
          $$('[data-cd="m"]').forEach(function (el) { el.textContent = minVal; });
        }
      }
      if (C && C.cal) $$('a[href*="calendar.google.com"]').forEach(function (a) { a.href = C.cal; });
    }
    if (L) {
      $$('#countdown, #cd, [data-block="countdown"], .cd').forEach(function (el) { el.style.display = showCd ? '' : 'none'; });
      $$('#calAdd, #calendar .btn, #calBtn').forEach(function (el) { el.style.display = showCal ? '' : 'none'; });
    }

    // F. Programme Milestones (Supports adding & editing rows across all OTL templates)
    if (L && dirty.programme && Array.isArray(L.programme)) {
      var listItems = $$('#eve li, .plan li, .plan__list li, .steps li, .tl li, .eve__l li, .programme-folio .programme-leaf, .fan-stage .fan-leaf, #evTrack .sc, .eve .eve__item, .tl .tl__item, .dance-card .dance-item, [data-block="plan"] li');
      if (listItems.length && L.programme.length > listItems.length) {
        var lastListEl = listItems[listItems.length - 1];
        var listParent = lastListEl.parentElement;
        while (listItems.length < L.programme.length && listParent) {
          var cloned = lastListEl.cloneNode(true);
          listParent.appendChild(cloned);
          listItems.push(cloned);
        }
      }
      listItems.forEach(function (el, idx) {
        var item = L.programme[idx];
        if (!item) { el.style.display = 'none'; return; }
        el.style.display = '';
        var tEl = $('time, .sc__t, .time, .leaf-time, .moment-time, strong', el);
        var hEl = $('b, h3, .sc__h, .leaf-title, .moment-title', el);
        var dEl = $('.eve__tx span, .plan__tx span, p, span:not(.time):not(.leaf-time), .sc__d, .leaf-note, .moment-note', el);
        if (tEl && item.time) tEl.textContent = item.time;
        if (hEl && item.title) hEl.textContent = item.title;
        if (dEl && dEl !== hEl && dEl !== tEl && item.note !== undefined) dEl.textContent = item.note;
      });
    }

    // G. Venue & Route
    var vName = (L && L.venue && L.venue.name) || (C && C.venue && C.venue.name) || '';
    var vAddr = (L && L.venue && L.venue.address) || (C && C.venue && C.venue.addr) || '';
    var vMap = (L && L.venue && L.venue.mapsLink) || (C && C.venue && C.venue.map) || '';
    if ((L && dirty.venue) || (C && C._dirtyVenue)) {
      if (vName) {
        $$('#venueName, .venue__name, .vname, .v-name, .place-name, #venue h3, #location h3, #spot h2, .spot__txt h2, .hero__place, .first__place, .first__cele, .h__place, .card-city, .ticket__grid .w dd').forEach(function (el) {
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
        var swEls = $$('#sw li, .pal li, .sewn-swatches li, .paper-swatches li, .swatches .swatch, .shades__l li, .sw .sw-dot, .palette .dot, .pal .dot, #cas button, .dress-swatch');
        swEls.forEach(function (el, idx) {
          var sw = L.dress.swatches[idx];
          if (!sw) return;
          if (el.tagName === 'LI') {
            el.style.setProperty('--c', sw.hex);
            var btn = $('button', el);
            if (btn) {
              btn.style.setProperty('--c', sw.hex);
              btn.style.backgroundColor = sw.hex;
              btn.title = sw.label || '';
            }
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
      var faqItems = $$('[data-block="faq"] details, .faq details, #faq details, [data-block="details"] details, .cloche-notes .note-btn, [data-block="details"] .wcard');
      if (faqItems.length && L.detailsFaq.length > faqItems.length) {
        var lastFaq = faqItems[faqItems.length - 1];
        var faqParent = lastFaq.parentElement;
        while (faqItems.length < L.detailsFaq.length && faqParent) {
          var cf = lastFaq.cloneNode(true);
          faqParent.appendChild(cf);
          faqItems.push(cf);
        }
      }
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

    // L. RSVP & ON THE LIST Step 5 ("No, I'm out") Conditional Logic
    if (L && L.rsvp) {
      if (dirty.rsvp) {
        $$('#rsvp, [data-block="rsvp"]').forEach(function (sec) { sec.style.display = L.rsvp.enabled ? '' : 'none'; });
      }
      if (L.rsvp.enabled) {
        if (dirty.rsvp && L.rsvp.heading) {
          var rh = $('#rsvp h2, #rsvp-title');
          if (rh) rh.textContent = L.rsvp.heading;
        }
        if (dirty.rsvp && L.rsvp.thanksMessage) {
          var dt = $('#doneP, #thanksText, #thP');
          if (dt) dt.textContent = L.rsvp.thanksMessage;
        }
        if (dirty.rsvp && L.rsvp.acceptCta) {
          $$('#rsvp label, [data-block="rsvp"] label').forEach(function (el) {
            var inp = $('input[value="yes"]', el);
            if (inp) {
              while (inp.nextSibling) inp.nextSibling.remove();
              el.appendChild(document.createTextNode(' ' + L.rsvp.acceptCta));
            }
          });
        }
        if (dirty.rsvp && L.rsvp.declineCta) {
          $$('#rsvp label, [data-block="rsvp"] label').forEach(function (el) {
            var inp = $('input[value="no"]', el);
            if (inp) {
              while (inp.nextSibling) inp.nextSibling.remove();
              el.appendChild(document.createTextNode(' ' + L.rsvp.declineCta));
            }
          });
          $$('#rsvp button, [data-block="rsvp"] button').forEach(function (btn) {
            var txt = (btn.textContent || '').trim();
            if (/^(no\b|decline|unable|sadly|can'?t make it|cannot attend)/i.test(txt) && txt.length < 36) btn.textContent = L.rsvp.declineCta;
          });
        }
        if (dirty.rsvp) {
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
    }

    // L2. Enabled Scenes Visibility & Scene Reordering (Minimalism/Baroque parity)
    var SCENE_DOM_MAP = {
      letter: '#letter, .letter-section, #carta, #note',
      date: '#date, #sealDate, .date-section, #calendar',
      programme: '#programme, #eve, #evening, #dance-card, [data-block="plan"]',
      venue: '#venue, #location, #spot, [data-block="venue"]',
      dress: '#dress, #shades, #attire, #dress-code, [data-block="dress"]',
      backstage: '[data-block="details"], .pass-sec',
      faq: '[data-block="faq"], .faq, #guest-notes',
      rsvp: '#rsvp, [data-block="rsvp"]'
    };
    if (L && L.enabledScenes && typeof L.enabledScenes === 'object') {
      Object.keys(L.enabledScenes).forEach(function (k) {
        if (L.enabledScenes[k] !== false) return;
        if (k === 'music') {
          $$('audio, #musicDock, #sound').forEach(function (el) {
            if (el.tagName === 'AUDIO') { try { el.pause(); } catch (e) {} }
            else el.style.display = 'none';
          });
          return;
        }
        if (k === 'photos') {
          $$('.portrait, #album, .couple').forEach(function (el) { el.style.display = 'none'; });
          return;
        }
        var sel = SCENE_DOM_MAP[k];
        if (sel) $$(sel).forEach(function (el) { el.style.display = 'none'; });
      });
    }
    if (L && L.dirty && L.dirty.sceneOrder && Array.isArray(L.sceneOrder) && L.sceneOrder.length) {
      var flowHost = $('main') || $('.invitation') || $('.page');
      if (flowHost) {
        L.sceneOrder.forEach(function (k) {
          var sel = SCENE_DOM_MAP[k];
          if (!sel) return;
          var secEl = $(sel, flowHost);
          if (secEl && secEl.parentNode === flowHost && /^(SECTION|ARTICLE|DIV)$/.test(secEl.tagName)) {
            flowHost.appendChild(secEl);
          }
        });
      }
    }

    // L3. Step 4 & Step 7 Design Edits (Backdrop Hex, Letter Surface, Transparent Decor, 9:16 Video)
    if (L && L.designEdits && typeof L.designEdits === 'object') {
      var de = L.designEdits;
      var styleLines = [];
      if (de.backdropColor) {
        styleLines.push('body,.page,.invitation,.s-night,.s-velvet,header#intro,#hero,.first{background-color:' + de.backdropColor + '!important}');
      }
      if (de.letterCardStyle === 'envelope') {
        styleLines.push('#note,#letter .note,.letter-section .wrap,.letter-card,.letter-sheet,#carta{border-radius:16px!important;border:1px solid rgba(200,155,84,0.45)!important;box-shadow:0 22px 48px rgba(0,0,0,0.22)!important;position:relative!important;}');
      } else if (de.letterCardStyle === 'vellum') {
        styleLines.push('#note,#letter .note,.letter-section .wrap,.letter-card,.letter-sheet,#carta{background:rgba(255,252,246,0.82)!important;color:#241c18!important;backdrop-filter:blur(12px)!important;-webkit-backdrop-filter:blur(12px)!important;border:1px solid rgba(255,255,255,0.5)!important;box-shadow:0 14px 36px rgba(0,0,0,0.12)!important;}');
      } else if (de.letterCardStyle === 'glass') {
        styleLines.push('#note,#letter .note,.letter-section .wrap,.letter-card,.letter-sheet,#carta{background:rgba(20,16,22,0.58)!important;color:#f8f3ea!important;backdrop-filter:blur(16px)!important;-webkit-backdrop-filter:blur(16px)!important;border:1px solid rgba(255,255,255,0.22)!important;}');
      }
      if (styleLines.length) {
        var deCss = document.getElementById('luxDesignCss') || document.createElement('style');
        deCss.id = 'luxDesignCss';
        deCss.textContent = styleLines.join('\n');
        document.head.appendChild(deCss);
      }
      if (de.decorSrc) {
        var targetHost = $('#letter') || $('.letter-section') || $('main') || document.body;
        if (targetHost) {
          if (getComputedStyle(targetHost).position === 'static') targetHost.style.position = 'relative';
          var op = typeof de.decorOpacity === 'number' ? de.decorOpacity : 0.85;
          var pos = de.decorPosition || 'top-corners';
          var oldDecor = document.querySelectorAll('.lux-decor-overlay');
          oldDecor.forEach(function (n) { n.remove(); });
          var mkDecorImg = function (extraCss) {
            var img = document.createElement('img');
            img.src = de.decorSrc;
            img.alt = '';
            img.className = 'lux-decor-overlay';
            img.style.cssText = 'position:absolute;pointer-events:none;user-select:none;z-index:2;opacity:' + op + ';' + extraCss;
            return img;
          };
          if (pos === 'behind-letter') {
            targetHost.appendChild(mkDecorImg('inset:10% auto auto 50%;transform:translateX(-50%);width:150px;height:150px;object-fit:contain;z-index:0;opacity:' + (op * 0.45) + ';'));
          } else if (pos === 'hero-halo') {
            var heroHost = $('#hero,.hero,header,main') || targetHost;
            if (getComputedStyle(heroHost).position === 'static') heroHost.style.position = 'relative';
            heroHost.appendChild(mkDecorImg('top:18px;right:18px;width:92px;height:92px;object-fit:contain;'));
          } else {
            targetHost.appendChild(mkDecorImg('top:-14px;right:12px;width:78px;height:78px;object-fit:contain;'));
          }
        }
      }
      if (de.openingVideoSrc) {
        $$('video').forEach(function (v) {
          v.src = de.openingVideoSrc;
          $$('source', v).forEach(function (s) { s.src = de.openingVideoSrc; });
          try { v.load(); } catch (e) {}
        });
      }
      if (de.openingPosterSrc) {
        $$('video').forEach(function (v) { v.poster = de.openingPosterSrc; });
        $$('#intro img, .intro img, .poster img').forEach(function (img) { img.src = de.openingPosterSrc; });
      }
    }

    // M. Custom Music
    var customSong = (L && L.music && !L.music.useOriginal && C && C.song) ? C.song : (C && C._dirtySong && C.song ? C.song : '');
    if (customSong) {
      $$('audio').forEach(function (aud) {
        if (!/friction/i.test(aud.src || '')) aud.src = customSong;
      });
    }

    // N. Centered responsive layout, Bottom-Right Audio Button & WhatsApp Footer
    var musicDisabled = Boolean(L && ((L.enabledScenes && L.enabledScenes.music === false) || (L.music && L.music.enabled === false)));
    var audioBtnSels = 'button#music,.music,button#musicDock,.music-dock,.audio-button,.sound.corner-control,body>#sound,body>.sound,main>#sound,.frame>.sound,.card>.sound,#akLuxAudioBtn';
    var fitCss = document.createElement('style');
    fitCss.textContent = [
      'html,body{width:100%!important;max-width:100%!important;margin:0 auto!important;padding-inline:0!important;overflow-x:hidden!important;box-sizing:border-box!important}',
      'html,body,*{scrollbar-width:none!important;-ms-overflow-style:none!important}*::-webkit-scrollbar,::-webkit-scrollbar{width:0!important;height:0!important;display:none!important}',
      'main,.page,.invitation,.wrap,.wrap--l,.hero,.first,.first .card,section,.sec-blk,.scene-hero,.hero-card-wrap,.story-hero,.letter,.letter-section,.deal,.rsvp,.venue,.dress,.facts,.faq{margin-left:auto!important;margin-right:auto!important;max-width:100%!important;box-sizing:border-box!important}',
      '#intro .intro__box,#first .first__box,.hero-film,.story-hero .hero-film{max-width:100vw!important}',
      'main section,.wrap,.wrap--l,.hero,.first,.first__tag,.first__low,.letter,.note,.card-lettering,.greeting,.inscription,.poem,#underGlass,.venue,.dress,.facts,.bye,.first h1{text-align:center!important}',
      '.first h1{flex-wrap:wrap!important;white-space:normal!important;max-width:100%!important;padding-inline:12px!important;box-sizing:border-box!important;justify-content:center!important}',
      '.first .name.ink{max-width:100%!important;overflow-wrap:break-word!important}',
      musicDisabled
        ? audioBtnSels + '{display:none!important}'
        : [
            audioBtnSels + '{position:fixed!important;right:16px!important;left:auto!important;bottom:20px!important;top:auto!important;z-index:140!important;opacity:1!important;visibility:visible!important;pointer-events:auto!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;min-width:44px!important;min-height:44px!important;border-radius:9999px!important;background:rgba(20,12,16,.86)!important;color:#fff8ee!important;border:1.5px solid rgba(226,194,134,.78)!important;box-shadow:0 6px 20px rgba(0,0,0,.36)!important;-webkit-backdrop-filter:blur(8px)!important;backdrop-filter:blur(8px)!important;mix-blend-mode:normal!important;cursor:pointer!important;margin:0!important}',
            'button#music,.music,.sound.corner-control,body>#sound,body>.sound,main>#sound,.frame>.sound,.card>.sound,#akLuxAudioBtn{width:44px!important;height:44px!important;padding:0!important}',
            'button#musicDock,.music-dock,.audio-button{width:auto!important;max-width:148px!important;padding:9px 14px!important;font-size:11px!important;font-weight:600!important;letter-spacing:.04em!important;line-height:1.2!important;white-space:nowrap!important}',
            audioBtnSels.replace(/,/g, ' svg,') + ' svg{width:18px!important;height:18px!important;flex:none!important}'
          ].join('')
    ].join('');
    document.head.appendChild(fitCss);

    if (!musicDisabled) {
      var existingAudioBtns = $$(audioBtnSels).filter(function (el) {
        return el.id !== 'akLuxAudioBtn' && !el.closest('#opening, .opening');
      });
      if (existingAudioBtns.length) {
        existingAudioBtns.forEach(function (btn) {
          btn.hidden = false;
          btn.removeAttribute('hidden');
          btn.classList.add('is-on');
        });
      } else if (!$('#akLuxAudioBtn')) {
        var audBtn = document.createElement('button');
        audBtn.type = 'button';
        audBtn.id = 'akLuxAudioBtn';
        audBtn.setAttribute('aria-label', 'Toggle audio');
        audBtn.setAttribute('aria-pressed', 'false');
        audBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>';
        audBtn.addEventListener('click', function () {
          var delegate = $('#musicToggle') || $('#sound.opening-sound') || $('#sound.sound');
          if (delegate && delegate !== audBtn) {
            try { delegate.click(); } catch (e) {}
          }
          var aud = $('audio');
          if (!aud && customSong) {
            aud = document.createElement('audio');
            aud.src = customSong;
            aud.loop = true;
            document.body.appendChild(aud);
          }
          if (aud) {
            var nextPlay = aud.paused;
            try {
              if (nextPlay) aud.play().catch(function () {});
              else aud.pause();
            } catch (e) {}
            audBtn.setAttribute('aria-pressed', String(nextPlay));
          } else {
            var cur = audBtn.getAttribute('aria-pressed') === 'true';
            audBtn.setAttribute('aria-pressed', String(!cur));
          }
        });
        document.body.appendChild(audBtn);
      }
    }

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
      if (host === document.body || typeof host.insertAdjacentElement !== 'function') document.body.appendChild(footer);
      else host.insertAdjacentElement('afterend', footer);
    }

    try {
      if (window.parent && window.parent !== window) {
        window.parent.postMessage({ type: 'inviteReady' }, '*');
      }
    } catch (err) {}
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', applyCustomizations);
  else applyCustomizations();

  window.addEventListener('message', function (e) {
    if (!e.data || e.data.type !== 'scrollTo') return;
    if (e.data.selector && e.data.selector !== e.data.section) {
      var explicit = $(e.data.selector);
      if (explicit && typeof explicit.scrollIntoView === 'function') {
        explicit.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }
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
      welcome: '#rsvp,.bye,footer.akf',
      design: '#letter,.letter-section,main,header'
    };
    var sel = map[e.data.section] || 'h1';
    var el = $(sel);
    if (el && typeof el.scrollIntoView === 'function') el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
})();
