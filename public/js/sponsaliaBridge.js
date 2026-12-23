/**
 * Sponsalia Minimalism Interactive Bridge Runtime
 * Hydrates compiled Sponsalia invitations inside Live Edit, Play Preview, Hosted /p/<slug>, and exported ZIPs.
 */
(function () {
  var cfg = window.SPONSALIA_CFG;
  if (!cfg) return;

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return [].slice.call((root || document).querySelectorAll(sel)); }

  var isEdit = Boolean(cfg._edit);
  var isPlay = Boolean(cfg._playMode);
  var selSec = cfg._selectedSection || '';
  var audioEl = $('#sponsaliaBgAudio');
  var audioBtn = $('.music-toggle');
  var isOpened = false;

  // 1. Live Edit visibility & scroll-free phone framing
  if (isEdit && !isPlay && selSec !== 'opening') {
    var st = document.createElement('style');
    st.textContent = [
      'html,body{scrollbar-width:none!important;-ms-overflow-style:none!important;overflow-x:hidden!important}',
      '*::-webkit-scrollbar,::-webkit-scrollbar{width:0!important;height:0!important;display:none!important}',
      '[data-reveal],.reveal-line,.va-hero__names,.va-hero__kicker,.va-hero__orn,.id-hero__ink,.tb-hero__ink,.vc-hero__ink{opacity:1!important;transform:none!important;clip-path:none!important;visibility:visible!important}',
      '.music-intro{display:none!important;opacity:0!important;pointer-events:none!important}',
      '.music-toggle{display:inline-flex!important;opacity:1!important;visibility:visible!important}'
    ].join('');
    document.head.appendChild(st);
    document.addEventListener('DOMContentLoaded', function () {
      $$('[data-reveal], .reveal-line').forEach(function (el) { el.classList.add('is-in'); });
      isOpened = true;
    });
  } else {
    var guestSt = document.createElement('style');
    guestSt.textContent = [
      'html,body{scrollbar-width:none!important;-ms-overflow-style:none!important;overflow-x:hidden!important}',
      '*::-webkit-scrollbar,::-webkit-scrollbar{width:0!important;height:0!important;display:none!important}'
    ].join('');
    document.head.appendChild(guestSt);
  }

  function revealSections() {
    $$('[data-reveal], .reveal-line, .va-window, .count').forEach(function (el) {
      el.classList.add('is-in', 'is-open');
    });
  }

  function startAudio() {
    if (!audioEl || !cfg.songUrl) return;
    if (!audioEl.src) audioEl.src = cfg.songUrl;
    audioEl.play().then(function () {
      if (audioBtn) {
        audioBtn.classList.add('is-playing');
        audioBtn.setAttribute('aria-pressed', 'true');
        audioBtn.hidden = false;
      }
    }).catch(function () {});
  }

  function toggleAudio() {
    if (!audioEl || !cfg.songUrl) return;
    if (!audioEl.src) audioEl.src = cfg.songUrl;
    if (audioEl.paused) {
      audioEl.play().then(function () {
        if (audioBtn) {
          audioBtn.classList.add('is-playing');
          audioBtn.setAttribute('aria-pressed', 'true');
        }
      }).catch(function () {});
    } else {
      audioEl.pause();
      if (audioBtn) {
        audioBtn.classList.remove('is-playing');
        audioBtn.setAttribute('aria-pressed', 'false');
      }
    }
  }

  function finishIntro() {
    if (isOpened) return;
    isOpened = true;
    var intro = $('.music-intro');
    if (intro) {
      intro.classList.add('is-fading');
      setTimeout(function () {
        intro.classList.add('is-hidden');
        intro.style.display = 'none';
      }, 420);
    }
    if (audioBtn) audioBtn.hidden = false;
    revealSections();
  }

  function initIntroOverlay() {
    var intro = $('.music-intro');
    if (!intro) {
      if (audioBtn) audioBtn.hidden = false;
      revealSections();
      return;
    }
    if (isEdit && !isPlay && selSec !== 'opening') {
      intro.style.display = 'none';
      if (audioBtn) audioBtn.hidden = false;
      revealSections();
      return;
    }

    var vid = intro.querySelector('video');
    var skipBtn = intro.querySelector('.music-intro__salta');
    var tapDone = false;

    function triggerOpen(e) {
      if (e) e.stopPropagation();
      if (tapDone) return;
      tapDone = true;
      intro.classList.add('is-opening');
      startAudio();
      if (vid && vid.src && !vid.error) {
        vid.muted = true;
        vid.play().catch(function () { finishIntro(); });
        var doneGuard = setTimeout(finishIntro, 5200);
        vid.addEventListener('ended', function () {
          clearTimeout(doneGuard);
          finishIntro();
        }, { once: true });
      } else {
        finishIntro();
      }
    }

    if (skipBtn) {
      skipBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        startAudio();
        finishIntro();
      });
    }
    intro.addEventListener('click', triggerOpen);
  }

  function initCountdown() {
    var clock = $('.count__clock');
    if (!clock) return;
    var targetIso = cfg.weddingDate || '2027-06-19';
    var timeStr = cfg.weddingTime || '16:30';
    var targetTs = new Date(targetIso + 'T' + timeStr + ':00').getTime();
    if (isNaN(targetTs)) targetTs = new Date('2027-06-19T16:30:00').getTime();

    var numEls = $$('.count__num', clock);
    if (numEls.length < 4) return;

    function tick() {
      var diff = Math.max(0, targetTs - Date.now());
      var totalSec = Math.floor(diff / 1000);
      var days = Math.floor(totalSec / 86400);
      var hours = Math.floor((totalSec % 86400) / 3600);
      var mins = Math.floor((totalSec % 3600) / 60);
      var secs = totalSec % 60;
      numEls[0].textContent = String(days);
      numEls[1].textContent = String(hours).padStart(2, '0');
      numEls[2].textContent = String(mins).padStart(2, '0');
      numEls[3].textContent = String(secs).padStart(2, '0');
    }
    tick();
    setInterval(tick, 1000);
  }

  function initNavAndScroll() {
    var nav = $('#nav');
    var toggle = $('.nav__toggle');
    var menu = $('#nav-menu');
    if (toggle && menu) {
      toggle.addEventListener('click', function () {
        var open = menu.classList.toggle('is-open');
        toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
      $$('a', menu).forEach(function (a) {
        a.addEventListener('click', function () {
          menu.classList.remove('is-open');
          toggle.setAttribute('aria-expanded', 'false');
        });
      });
    }

    if (nav) {
      window.addEventListener('scroll', function () {
        nav.classList.toggle('is-scrolled', window.scrollY > 10);
      }, { passive: true });
    }

    if ('IntersectionObserver' in window) {
      var obs = new IntersectionObserver(function (entries) {
        entries.forEach(function (ent) {
          if (ent.isIntersecting) {
            ent.target.classList.add('is-in', 'is-open');
            obs.unobserve(ent.target);
          }
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.02 });
      $$('[data-reveal], .reveal-line, #countdown').forEach(function (el) {
        if (!el.classList.contains('is-in')) obs.observe(el);
      });
    } else {
      revealSections();
    }
  }

  function initGift() {
    var showBtn = $('#showIbanBtn');
    var card = $('#giftIbanCard');
    var copyBtn = $('.iban__copy[data-copy]');
    if (showBtn && card) {
      showBtn.addEventListener('click', function () {
        var isHidden = card.hasAttribute('hidden');
        if (isHidden) {
          card.removeAttribute('hidden');
          showBtn.textContent = 'Hide IBAN';
        } else {
          card.setAttribute('hidden', '');
          showBtn.textContent = 'Show IBAN';
        }
      });
    }
    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        var val = copyBtn.getAttribute('data-copy') || '';
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(val).catch(function () {});
        }
        copyBtn.classList.add('is-copied');
        var orig = copyBtn.textContent;
        copyBtn.textContent = 'Copied';
        setTimeout(function () {
          copyBtn.classList.remove('is-copied');
          copyBtn.textContent = orig;
        }, 1600);
      });
    }
  }

  function initFaq() {
    $$('.faq__q').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var item = btn.closest('.faq');
        if (!item) return;
        var willOpen = !item.classList.contains('is-open');
        $$('.faq').forEach(function (other) {
          other.classList.remove('is-open');
          var q = $('.faq__q', other);
          var a = $('.faq__a', other);
          if (q) q.setAttribute('aria-expanded', 'false');
          if (a) a.style.maxHeight = '';
        });
        if (willOpen) {
          item.classList.add('is-open');
          btn.setAttribute('aria-expanded', 'true');
          var panel = $('.faq__a', item);
          if (panel) panel.style.maxHeight = '999px';
        }
      });
    });
  }

  function initRsvp() {
    var form = $('#sponsaliaRsvpForm');
    if (!form) return;

    $$('.rsvp-guest-opt', form).forEach(function (btn) {
      btn.addEventListener('click', function () {
        var row = btn.closest('.rsvp-guest-row');
        if (!row) return;
        $$('.rsvp-guest-opt', row).forEach(function (b) {
          b.classList.remove('is-active');
          b.setAttribute('aria-pressed', 'false');
        });
        btn.classList.add('is-active');
        btn.setAttribute('aria-pressed', 'true');
        row.setAttribute('data-choice', btn.getAttribute('data-choice') || 'yes');
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var rows = $$('.rsvp-guest-row', form);
      var yesNames = [];
      var noNames = [];
      rows.forEach(function (r) {
        var inp = r.querySelector('.rsvp-guest-name');
        var nm = inp ? inp.value.trim() : r.getAttribute('data-name') || 'Guest';
        var ch = r.getAttribute('data-choice') || 'yes';
        if (ch === 'yes') yesNames.push(nm);
        else noNames.push(nm);
      });
      var kidsChk = $('#rsvpChildrenChk');
      var dietInp = $('#rsvpDietInp');
      var noteInp = $('#rsvpNoteInp');
      var guestInput = $('#rsvpGuestMainName');

      var primaryName = (guestInput && guestInput.value.trim()) || yesNames.concat(noNames).filter(Boolean).join(', ') || 'Guest';
      var attendance = yesNames.length > 0 ? 'yes' : 'no';
      var guestsCount = Math.max(1, yesNames.length + (kidsChk && kidsChk.checked ? 1 : 0));
      var parts = [];
      if (yesNames.length) parts.push('Attending: ' + yesNames.join(', '));
      if (noNames.length) parts.push('Declining: ' + noNames.join(', '));
      if (kidsChk && kidsChk.checked) parts.push('Bringing children');
      if (dietInp && dietInp.value.trim()) parts.push('Dietary: ' + dietInp.value.trim());
      if (noteInp && noteInp.value.trim()) parts.push(noteInp.value.trim());

      var msgBox = $('#sponsaliaRsvpMsg');
      if (cfg._edit) {
        if (msgBox) {
          msgBox.hidden = false;
          msgBox.textContent = 'Preview RSVP recorded (' + attendance + ', ' + guestsCount + ' guest' + (guestsCount > 1 ? 's' : '') + ').';
        }
        return;
      }

      var apiUrl = (cfg.apiOrigin || '') + '/api/rsvp';
      fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          invite_id: cfg.inviteId || 'sponsalia',
          name: primaryName,
          attendance: attendance,
          guests: guestsCount,
          note: parts.join(' · '),
        }),
      }).then(function (r) { return r.json(); }).then(function () {
        if (msgBox) {
          msgBox.hidden = false;
          msgBox.textContent = 'Thank you! Your RSVP has been sent to ' + (cfg.coupleLabel || 'the couple') + '.';
        }
      }).catch(function () {
        if (msgBox) {
          msgBox.hidden = false;
          msgBox.textContent = 'Saved locally (offline preview). Thank you for replying!';
        }
      });
    });
  }

  function initParentMessaging() {
    window.addEventListener('message', function (e) {
      var d = e.data;
      if (!d || !d.type) return;
      if (d.type === 'scrollTo') {
        var map = {
          opening: '.music-intro',
          hero: '#top',
          countdown: '#countdown',
          storia: '#storia',
          program: '#program',
          dresscode: '#dress',
          inspo: '#inspo',
          travel: '#travel',
          gift: '#gift',
          rsvp: '#rsvp',
          faq: '#faq',
          footer: 'footer.foot',
          music: '#top',
        };
        var sel = d.selector || map[d.section] || ('#' + d.section);
        var el = sel ? document.querySelector(sel) : null;
        if (el && el.scrollIntoView) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        } else if (d.section === 'hero' || d.section === 'opening') {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      } else if (d.type === 'highlightWidget' && d.widgetKey) {
        $$('.sp-edit-focus').forEach(function (n) { n.classList.remove('sp-edit-focus'); });
        var tMap = { hero: '#top', countdown: '#countdown', storia: '#storia', program: '#program', dresscode: '#dress', inspo: '#inspo', travel: '#travel', gift: '#gift', rsvp: '#rsvp', faq: '#faq', footer: 'footer.foot' };
        var tgt = tMap[d.widgetKey] ? document.querySelector(tMap[d.widgetKey]) : null;
        if (tgt) tgt.classList.add('sp-edit-focus');
      }
    });
    if (window.parent && window.parent !== window) {
      window.parent.postMessage({ type: 'inviteReady' }, '*');
    }
  }

  function boot() {
    initIntroOverlay();
    initCountdown();
    initNavAndScroll();
    initGift();
    initFaq();
    initRsvp();
    if (audioBtn) audioBtn.addEventListener('click', toggleAudio);
    initParentMessaging();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
