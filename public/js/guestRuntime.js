export const GUEST_RUNTIME_JS = `
(function () {
  var C = window.INV || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var REDUCED = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var EDIT = Boolean(C._edit);

  function setText(sel, val) {
    var el = $(sel);
    if (!el) return;
    if (val === undefined || val === null || val === '') {
      el.hidden = true;
    } else {
      el.hidden = false;
      el.textContent = String(val);
    }
  }

  // 1. Hydrate all user-provided strings strictly with textContent (XSS safe)
  setText('#openTitle', C.openTitle);
  setText('#openSub', C.openSub);
  setText('#togetherTxt', C.together);
  setText('#inviteTxt', C.invite);
  setText('#n1', C.name1);
  if (C.name2) {
    setText('#ampTxt', '&');
    setText('#n2', C.name2);
  } else {
    setText('#ampTxt', '');
    setText('#n2', '');
  }
  setText('#p1', C.par1 ? (C.lab1 ? C.lab1 + ' ' + C.par1 : C.par1) : '');
  setText('#p2', C.par2 ? (C.lab2 ? C.lab2 + ' ' + C.par2 : C.par2) : '');
  setText('#letterTitle', C.letterTitle);
  setText('#letterBody', C.letterBody);
  setText('#letterSignoff', C.letterSignoff);
  setText('#storyHead', C.storyHead);
  setText('#venueName', C.venue && C.venue.name);
  setText('#venueAddr', C.venue && C.venue.addr);
  setText('#venueCity', C.venue && C.venue.city);
  setText('#dressNote', C.dressNote);
  setText('#detailsNote', C.detailsNote);
  setText('#welcomeHead', C.welcome);
  setText('#famTxt', C.fam);
  setText('#kidsTxt', C.kids);

  // Auto-shrink long names to keep single-line harmony
  function fitNames() {
    ['#n1', '#n2'].forEach(function (sel) {
      var el = $(sel);
      if (!el || el.hidden) return;
      el.style.fontSize = '';
      var fs = parseFloat(getComputedStyle(el).fontSize) || 44;
      while (el.scrollWidth > el.parentElement.clientWidth - 16 && fs > 22) {
        fs -= 2;
        el.style.fontSize = fs + 'px';
      }
    });
  }
  fitNames();
  window.addEventListener('resize', fitNames);

  // Logo, decor, cover
  var logoSlot = $('#crestSlot');
  var stageCrest = $('.stage-crest');
  if (C.logoMode === 'none') {
    if (logoSlot) logoSlot.hidden = true;
    if (stageCrest) stageCrest.hidden = true;
  } else if (C.logoMode === 'png' && C.logo) {
    if (logoSlot) {
      var img = document.createElement('img');
      img.src = C.logo; img.alt = 'Crest'; img.className = 'crest-img';
      logoSlot.innerHTML = ''; logoSlot.appendChild(img);
    }
    if (stageCrest) {
      var stImg = document.createElement('img');
      stImg.src = C.logo; stImg.alt = 'Crest'; stImg.className = 'crest-img';
      stageCrest.innerHTML = ''; stageCrest.appendChild(stImg);
    }
  }
  if (C.decor) {
    var dImg = $('#heroDecor');
    if (dImg) { dImg.src = C.decor; dImg.hidden = false; }
  }
  if (C.cover && C.cover.src) {
    var cImg = $('#heroBg');
    if (cImg) {
      cImg.src = C.cover.src;
      cImg.style.objectPosition = (C.cover.x || 50) + '% ' + (C.cover.y || 50) + '%';
      cImg.style.transform = 'scale(' + (C.cover.zoom || 1) + ')';
      cImg.hidden = false;
    }
  }

  // 2. Date & Countdown
  if (C.dc) {
    setText('#dcWd', C.dc.wd);
    setText('#dcDd', C.dc.dd);
    setText('#dcMo', C.dc.mo + ' ' + C.dc.yr);
    setText('#dcMu', C.dc.mu);
  }
  function updateCountdown() {
    var cdWrap = $('#cdGrid');
    var cdMsg = $('#cdMsg');
    if (!cdWrap || !C._targetMs) return;
    var diff = C._targetMs - Date.now();
    if (diff <= 0) {
      cdWrap.hidden = true;
      cdMsg.hidden = false;
      cdMsg.textContent = Math.abs(diff) < 86400000 ? 'Today is the celebration!' : 'Thank you for celebrating with us!';
      return;
    }
    cdWrap.hidden = false;
    cdMsg.hidden = true;
    var s = Math.floor(diff / 1000);
    var d = Math.floor(s / 86400);
    var h = Math.floor((s % 86400) / 3600);
    var m = Math.floor((s % 3600) / 60);
    var sec = s % 60;
    $('#cd-d').textContent = String(d).padStart(2, '0');
    $('#cd-h').textContent = String(h).padStart(2, '0');
    $('#cd-m').textContent = String(m).padStart(2, '0');
    $('#cd-s').textContent = String(sec).padStart(2, '0');
  }
  updateCountdown();
  setInterval(updateCountdown, 1000);

  // Calendar Links
  var gcalBtn = $('#gcalBtn');
  var icsBtn = $('#icsBtn');
  if (!C.cal && $('#calRow')) $('#calRow').hidden = true;
  if (gcalBtn && C.cal) gcalBtn.href = C.cal;
  if (icsBtn && C.icsContent) {
    icsBtn.addEventListener('click', function (e) {
      e.preventDefault();
      var blob = new Blob([C.icsContent], { type: 'text/calendar;charset=utf-8' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'invite.ics';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 2500);
    });
  }

  // 3. Interactive Date Flip Card (#rbox / #pg)
  var rbox = $('#rbox');
  var pg = $('#pg');
  var after = $('#after');
  var pulltip = $('#pulltip');
  var dateRevealed = EDIT || REDUCED;
  function completeDateFlip() {
    if (dateRevealed) return;
    dateRevealed = true;
    if (pg) { pg.style.setProperty('--ang', '180'); pg.classList.add('gone'); }
    if (after) after.classList.add('on');
    if (pulltip && C._seeyou) pulltip.textContent = C._seeyou;
    burst(18);
  }
  if (dateRevealed) {
    if (pg) pg.classList.add('gone');
    if (after) after.classList.add('on');
    if (pulltip && C._seeyou) pulltip.textContent = C._seeyou;
  } else if (rbox && pg) {
    var dragging = false, startX = 0, curAng = 0, moved = 0;
    rbox.addEventListener('pointerdown', function (e) {
      if (dateRevealed) return;
      dragging = true; startX = e.clientX; moved = 0;
      rbox.setPointerCapture(e.pointerId);
    });
    rbox.addEventListener('pointermove', function (e) {
      if (!dragging || dateRevealed) return;
      var dx = Math.max(0, startX - e.clientX);
      moved = Math.max(moved, Math.abs(e.clientX - startX));
      curAng = Math.min(180, (dx / 220) * 180);
      pg.style.setProperty('--ang', String(curAng));
    });
    rbox.addEventListener('pointerup', function () {
      if (!dragging || dateRevealed) return;
      dragging = false;
      if (moved < 8 || curAng > 42) completeDateFlip();
      else pg.style.setProperty('--ang', '0');
    });
    rbox.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); completeDateFlip(); }
    });
  }

  // 4. Festivities (3D Card Stack OR Vertical Editorial Timeline) & Gallery
  function buildEventsWidget() {
    var evSec = $('#secEvents');
    if (!evSec) return;
    if (!C.events || !C.events.length) {
      evSec.hidden = true;
      return;
    }
    evSec.hidden = false;
    var tlWrap = $('#evTimeline');
    var spOuter = $('#evStackOuter');

    if (C.eventsLayout === 'timeline' && tlWrap && spOuter) {
      spOuter.hidden = true;
      tlWrap.hidden = false;
      tlWrap.innerHTML = '';
      C.events.forEach(function (ev) {
        var row = document.createElement('div');
        row.className = 'tl-item';
        var dot = document.createElement('span'); dot.className = 'tl-dot'; dot.textContent = ev.emo || '✨';
        var body = document.createElement('div'); body.className = 'tl-body';
        var wh = document.createElement('div'); wh.className = 'ev-when'; wh.textContent = ev.when;
        var nm = document.createElement('h3'); nm.textContent = ev.name;
        body.appendChild(wh); body.appendChild(nm);
        if (ev.place) {
          var pl = document.createElement('p'); pl.className = 'ev-place'; pl.textContent = ev.place;
          body.appendChild(pl);
        }
        if (ev.dress) {
          var dr = document.createElement('div'); dr.className = 'ev-dress';
          var sw = document.createElement('span'); sw.className = 'ev-sw';
          sw.style.background = 'linear-gradient(135deg,' + (ev.c1 || '#b8893d') + ',' + (ev.c2 || '#f3d78a') + ')';
          var dt = document.createElement('span'); dt.textContent = ev.dress;
          dr.appendChild(sw); dr.appendChild(dt); body.appendChild(dr);
        }
        row.appendChild(dot); row.appendChild(body);
        tlWrap.appendChild(row);
      });
      return;
    }

    if (tlWrap) tlWrap.hidden = true;
    if (spOuter) spOuter.hidden = false;
    var evTrack = $('#evsphere');
    if (evTrack) {
      evTrack.innerHTML = '';
      C.events.forEach(function (ev) {
        var card = document.createElement('div');
        card.className = 'sp-card ev-card';
        var top = document.createElement('div'); top.className = 'ev-emo'; top.textContent = ev.emo || '✨';
        var nm = document.createElement('h3'); nm.textContent = ev.name;
        var wh = document.createElement('p'); wh.className = 'ev-when'; wh.textContent = ev.when;
        var pl = document.createElement('p'); pl.className = 'ev-place'; pl.textContent = ev.place || '';
        card.appendChild(top); card.appendChild(nm); card.appendChild(wh);
        if (ev.place) card.appendChild(pl);
        if (ev.dress) {
          var dr = document.createElement('div'); dr.className = 'ev-dress';
          var sw = document.createElement('span'); sw.className = 'ev-sw';
          sw.style.background = 'linear-gradient(135deg,' + (ev.c1 || '#b8893d') + ',' + (ev.c2 || '#f3d78a') + ')';
          var dt = document.createElement('span'); dt.textContent = ev.dress;
          dr.appendChild(sw); dr.appendChild(dt); card.appendChild(dr);
        }
        evTrack.appendChild(card);
      });
      initSphere('evsphere', 'evDots', 'evPrev', 'evNext', 176, 4600);
    }
  }

  function buildGalleryWidget() {
    var galSec = $('#secGallery');
    var galTrack = $('#sphere');
    if (!galSec || !galTrack) return;
    if (!C.photos || !C.photos.length) {
      galSec.hidden = true;
      return;
    }
    galSec.hidden = false;
    galTrack.innerHTML = '';
    C.photos.forEach(function (p) {
      var card = document.createElement('div');
      card.className = 'sp-card gal-item';
      var img = document.createElement('img');
      img.src = p.src;
      img.alt = p.cap || 'Celebration photo';
      img.loading = 'lazy';
      img.style.objectPosition = p.pos || '50% 50%';
      img.style.transform = 'scale(' + (p.zoom || 1) + ')';
      card.appendChild(img);
      if (p.cap) {
        var cap = document.createElement('div');
        cap.className = 'gal-caption';
        cap.textContent = p.cap;
        card.appendChild(cap);
      }
      galTrack.appendChild(card);
    });
    initSphere('sphere', 'galDots', 'galPrev', 'galNext', 156, 3600);
  }

  function initSphere(id, dotsId, prevId, nextId, step, autoMs) {
    var root = document.getElementById(id);
    if (!root) return;
    var items = $$('.sp-card', root);
    var n = items.length;
    if (!n) return;
    var pos = 0, visible = false;
    var dotsEl = document.getElementById(dotsId);
    if (dotsEl) {
      dotsEl.innerHTML = '';
      for (var d = 0; d < n; d++) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'sp-dot' + (d === 0 ? ' on' : '');
        b.setAttribute('aria-label', 'Go to slide ' + (d + 1));
        (function (idx) { b.onclick = function () { pos = idx; layout(); }; })(d);
        dotsEl.appendChild(b);
      }
    }
    function wrap(diff) {
      while (diff > n / 2) diff -= n;
      while (diff < -n / 2) diff += n;
      return diff;
    }
    function layout() {
      for (var i = 0; i < n; i++) {
        var d = wrap(i - pos);
        var c = Math.abs(d);
        var el = items[i];
        if (n === 1) {
          el.style.transform = 'translate3d(0,0,0)';
          el.style.opacity = '1';
          el.style.filter = 'none';
          el.style.zIndex = '5';
        } else {
          el.style.transform = 'translateX(' + (d * step) + 'px) translateZ(' + (-c * 130) + 'px) rotateY(' + (-d * 32) + 'deg) scale(' + (1 - c * 0.13) + ')';
          el.style.opacity = c > 2.2 ? '0' : String(Math.max(0.25, 1 - c * 0.25));
          el.style.filter = REDUCED ? 'none' : 'blur(' + (c * 2.1).toFixed(1) + 'px) brightness(' + (1 - c * 0.06).toFixed(2) + ')';
          el.style.zIndex = String(10 - Math.round(c));
        }
      }
      if (dotsEl) {
        var active = ((Math.round(pos) % n) + n) % n;
        $$('.sp-dot', dotsEl).forEach(function (dot, idx) { dot.classList.toggle('on', idx === active); });
      }
    }
    layout();
    var pBtn = document.getElementById(prevId);
    var nBtn = document.getElementById(nextId);
    if (pBtn) pBtn.onclick = function () { pos = (pos - 1 + n) % n; layout(); };
    if (nBtn) nBtn.onclick = function () { pos = (pos + 1) % n; layout(); };

    var drag = false, sx = 0, sp = 0;
    root.addEventListener('pointerdown', function (e) {
      drag = true; sx = e.clientX; sp = pos;
      root.setPointerCapture(e.pointerId);
    });
    root.addEventListener('pointermove', function (e) {
      if (!drag) return;
      pos = sp - (e.clientX - sx) / step;
      layout();
    });
    root.addEventListener('pointerup', function () {
      if (!drag) return;
      drag = false;
      pos = ((Math.round(pos) % n) + n) % n;
      layout();
    });
    root.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { pos = (pos - 1 + n) % n; layout(); }
      if (e.key === 'ArrowRight') { pos = (pos + 1) % n; layout(); }
    });
    if ('IntersectionObserver' in window && !EDIT && !REDUCED && n > 1) {
      var io = new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }, { threshold: 0.2 });
      io.observe(root);
      setInterval(function () { if (visible && !drag) { pos = (pos + 1) % n; layout(); } }, autoMs);
    }
  }

  buildEventsWidget();
  buildGalleryWidget();

  // 5. Dress Code Swatches & FAQ Disclosures
  var dressList = $('#dressList');
  if (dressList) {
    dressList.innerHTML = '';
    (C.dressSwatches || []).forEach(function (sw) {
      var card = document.createElement('div'); card.className = 'dc-swatch-card';
      var dot = document.createElement('span'); dot.className = 'dc-swatch-orb';
      dot.style.background = 'linear-gradient(135deg,' + (sw.c1 || '#b8893d') + ',' + (sw.c2 || '#f3d78a') + ')';
      var info = document.createElement('div');
      var lbl = document.createElement('strong'); lbl.textContent = sw.label || '';
      var note = document.createElement('small'); note.textContent = sw.note || '';
      info.appendChild(lbl); info.appendChild(note);
      card.appendChild(dot); card.appendChild(info);
      dressList.appendChild(card);
    });
  }

  var faqList = $('#faqList');
  if (faqList) {
    faqList.innerHTML = '';
    (C.faqs || []).forEach(function (item) {
      var det = document.createElement('details'); det.className = 'faq-item';
      var sum = document.createElement('summary'); sum.textContent = item.q || '';
      var ans = document.createElement('p'); ans.textContent = item.a || '';
      det.appendChild(sum); det.appendChild(ans);
      faqList.appendChild(det);
    });
  }

  // 6. Venue, Copy Address & Lazy Map Embed
  var mapBtn = $('#mapDirBtn');
  if (mapBtn && C.venue) mapBtn.href = C.venue.dir || C.venue.map || '#';
  var copyBtn = $('#copyAddrBtn');
  var copyMsg = $('#copyAddrMsg');
  if (copyBtn && C.venue) {
    copyBtn.addEventListener('click', function () {
      var txt = [C.venue.name, C.venue.addr].filter(Boolean).join(', ');
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).catch(function () {});
      }
      if (copyMsg) { copyMsg.textContent = 'Address copied!'; setTimeout(function () { copyMsg.textContent = ''; }, 2400); }
    });
  }
  var mapWrap = $('#mapEmbedWrap');
  if (mapWrap && C.venue && C.venue.embed && /^https:\\/\\//i.test(C.venue.embed)) {
    mapWrap.hidden = false;
    var loadEmbed = function () {
      if (mapWrap.dataset.loaded) return;
      mapWrap.dataset.loaded = '1';
      var ifr = document.createElement('iframe');
      ifr.src = C.venue.embed;
      ifr.loading = 'lazy';
      ifr.referrerPolicy = 'no-referrer-when-downgrade';
      ifr.title = 'Venue Map';
      mapWrap.appendChild(ifr);
    };
    if ('IntersectionObserver' in window) {
      var mio = new IntersectionObserver(function (es) {
        if (es[0].isIntersecting) { loadEmbed(); mio.disconnect(); }
      });
      mio.observe(mapWrap);
    } else {
      loadEmbed();
    }
  }

  // 7. RSVP Modes ('off' | 'ticket' | 'webhook')
  var rsvpSec = $('#secRsvp');
  var rsvpForm = $('#rsvpForm');
  var rsvpTicket = $('#rsvpTicket');
  var rsvpErr = $('#rsvpErr');
  var rsvpBtn = $('#rsvpSubmitBtn');
  if (rsvpSec) {
    if (C.rsvpMode === 'off') {
      rsvpSec.hidden = true;
    } else if (rsvpForm && rsvpTicket) {
      var showTicket = function (guestName, choice, count) {
        rsvpForm.hidden = true;
        rsvpTicket.hidden = false;
        $('#tkStatus').textContent = choice === 'yes' ? 'SEE YOU THERE' : choice === 'maybe' ? 'HOPING TO SEE YOU' : 'WE WILL MISS YOU';
        $('#tkName').textContent = guestName;
        $('#tkCount').textContent = choice === 'yes' ? (count + ' Guest' + (Number(count) > 1 ? 's' : '') + ' Confirmed') : (choice === 'maybe' ? 'Tentative Reply' : 'Unable to Attend');
        $('#tkDate').textContent = C.dc ? (C.dc.dd + ' ' + C.dc.mo + ' ' + C.dc.yr) : '';
        $('#tkPlace').textContent = (C.venue && C.venue.name) || '';
        if (choice === 'yes') burst(20);
      };
      rsvpForm.addEventListener('submit', async function (e) {
        e.preventDefault();
        if (rsvpErr) rsvpErr.hidden = true;
        var name = ($('#rsvpName') && $('#rsvpName').value || '').trim();
        var attEl = document.querySelector('input[name="att"]:checked');
        var att = attEl ? attEl.value : 'yes';
        var guests = Number(($('#rsvpGuests') && $('#rsvpGuests').value) || 1);
        var note = ($('#rsvpNote') && $('#rsvpNote').value || '').trim();
        if (!name) {
          if (rsvpErr) { rsvpErr.hidden = false; rsvpErr.textContent = 'Please enter your name.'; }
          return;
        }
        if (C.rsvpMode === 'ticket' || EDIT) {
          showTicket(name, att, guests);
          return;
        }
        try {
          if (rsvpBtn) { rsvpBtn.disabled = true; rsvpBtn.textContent = 'Sending...'; }
          var resp = await fetch(C.rsvpEndpoint || '/api/rsvp', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ invite_id: C.inviteId || 'default', name: name, attendance: att, guests: guests, note: note }),
          });
          if (!resp.ok) throw new Error('Server returned ' + resp.status);
          showTicket(name, att, guests);
        } catch (err) {
          if (rsvpErr) {
            rsvpErr.hidden = false;
            rsvpErr.textContent = 'Could not send right now. Your details are still filled—please tap Retry.';
          }
        } finally {
          if (rsvpBtn) { rsvpBtn.disabled = false; rsvpBtn.textContent = 'Confirm Reply'; }
        }
      });
      var resetRsvp = $('#tkEditBtn');
      if (resetRsvp) resetRsvp.onclick = function () { rsvpTicket.hidden = true; rsvpForm.hidden = false; };
      var printRsvp = $('#tkPrintBtn');
      if (printRsvp) printRsvp.onclick = function () { window.print(); };
    }
  }

  // 8. Audio Player + Loop Trim
  var bgm = $('#bgm');
  var musicBtn = $('#musicBtn');
  var muted = false;
  if (bgm && C.song) {
    bgm.src = C.song;
    bgm.addEventListener('timeupdate', function () {
      if (C.songB && bgm.currentTime >= C.songB) bgm.currentTime = C.songA || 0;
    });
  }
  function startMusic() {
    if (!bgm || !C.song || EDIT) return;
    try {
      if (C.songA) bgm.currentTime = C.songA;
      var p = bgm.play();
      if (p && p.catch) p.catch(function () {});
    } catch (e) {}
  }
  if (musicBtn && C.song) musicBtn.hidden = false;
  if (musicBtn && bgm) {
    musicBtn.addEventListener('click', function () {
      if (!C.song) return;
      if (bgm.paused) {
        muted = false; startMusic(); musicBtn.textContent = '🔊'; musicBtn.setAttribute('aria-pressed', 'true');
      } else {
        muted = !muted; bgm.muted = muted; musicBtn.textContent = muted ? '🔇' : '🔊'; musicBtn.setAttribute('aria-pressed', String(!muted));
      }
    });
  }

  // 9. Canvas 2D Ambient Particles & Burst
  var cvs = $('#petals');
  var pctx = cvs ? cvs.getContext('2d') : null;
  var particles = [];
  function resizeCanvas() {
    if (!cvs) return;
    cvs.width = window.innerWidth;
    cvs.height = window.innerHeight;
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  function spawnParticle(burstMode) {
    var w = cvs ? cvs.width : 390;
    var h = cvs ? cvs.height : 820;
    var pColors = C.particle === 'stars'
      ? ['#ffffff', '#e0c999', '#c7b897']
      : C.particle === 'gold'
        ? ['#d4af5a', '#f3d78a', '#ffffff']
        : ['#d9b47c', '#e68aa2', '#fff4e8', '#b91c1c'];
    return {
      x: burstMode ? w / 2 : Math.random() * w,
      y: burstMode ? h * 0.42 : -20 - Math.random() * h * 0.4,
      vx: burstMode ? (Math.random() - 0.5) * 6 : (Math.random() - 0.5) * 0.8,
      vy: burstMode ? (Math.random() - 0.7) * 6 : 0.7 + Math.random() * 1.1,
      size: 3 + Math.random() * 4.5,
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.06,
      col: pColors[Math.floor(Math.random() * pColors.length)],
      alpha: 0.55 + Math.random() * 0.4,
      burst: Boolean(burstMode),
    };
  }

  function burst(count) {
    if (REDUCED || EDIT || !pctx) return;
    for (var i = 0; i < count; i++) particles.push(spawnParticle(true));
  }

  var loopRunning = false;
  function startParticles() {
    if (REDUCED || EDIT || !pctx || loopRunning) return;
    loopRunning = true;
    for (var i = 0; i < 18; i++) particles.push(spawnParticle(false));
    (function frame() {
      pctx.clearRect(0, 0, cvs.width, cvs.height);
      for (var i = particles.length - 1; i >= 0; i--) {
        var pt = particles[i];
        pt.x += pt.vx; pt.y += pt.vy; pt.rot += pt.vr;
        if (pt.burst) { pt.vy += 0.14; pt.alpha -= 0.015; }
        if (pt.alpha <= 0 || pt.y > cvs.height + 24) {
          if (pt.burst) { particles.splice(i, 1); continue; }
          particles[i] = spawnParticle(false);
        }
        pctx.save();
        pctx.globalAlpha = Math.max(0, pt.alpha);
        pctx.translate(pt.x, pt.y);
        pctx.rotate(pt.rot);
        pctx.fillStyle = pt.col;
        if (C.particle === 'stars') {
          pctx.beginPath(); pctx.arc(0, 0, pt.size * 0.45, 0, Math.PI * 2); pctx.fill();
        } else {
          pctx.beginPath(); pctx.ellipse(0, 0, pt.size, pt.size * 0.55, 0, 0, Math.PI * 2); pctx.fill();
        }
        pctx.restore();
      }
      requestAnimationFrame(frame);
    })();
  }

  // 10. Opening Gate, 3D Tilt & Preloader
  var scene = $('#scene');
  var bw = $('#bw');
  var page = $('#page');
  var loader = $('#akload');
  var loaderBar = $('#akBar');
  var opened = false;

  if (scene && bw && !REDUCED) {
    scene.addEventListener('pointermove', function (e) {
      if (opened) return;
      var rect = scene.getBoundingClientRect();
      var x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      var y = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      bw.style.setProperty('--px', (x * 14).toFixed(2) + 'deg');
      bw.style.setProperty('--py', (-y * 10).toFixed(2) + 'deg');
    });
  }

  function finishReveal() {
    document.body.classList.remove('locked');
    if (scene) {
      if (EDIT && C._selectedWidget === 'opening') {
        scene.classList.remove('gone', 'swoosh');
        scene.classList.add('open');
        var skp = $('#skipOpen');
        if (skp) skp.hidden = true;
      } else {
        scene.classList.add('gone');
      }
    }
    if (page) page.classList.add('on');
    if (musicBtn && C.song) musicBtn.hidden = false;
    startParticles();
    burst(24);
    $$('.rv').forEach(function (el) { el.classList.add('is-in'); });
  }

  function openInvitation(instant) {
    if (opened) return;
    opened = true;
    startMusic();
    if (instant || REDUCED || EDIT) { finishReveal(); return; }
    if (C.openingMode === 'video' && $('#openVideo') && C.openingVideo) {
      var vid = $('#openVideo');
      scene.classList.add('open');
      vid.hidden = false;
      var poster = $('#openPoster');
      if (poster) poster.classList.add('fade');
      var done = false;
      var conclude = function () {
        if (done) return;
        done = true;
        scene.classList.add('swoosh');
        setTimeout(finishReveal, 650);
      };
      vid.onended = conclude;
      vid.onerror = conclude;
      var vp = vid.play();
      if (vp && vp.catch) vp.catch(conclude);
      return;
    }
    scene.classList.add('open');
    setTimeout(function () { if (scene) scene.classList.add('swoosh'); }, 1450);
    setTimeout(finishReveal, 2150);
  }

  var opener = $('#opener');
  var skipBtn = $('#skipOpen');
  if (opener) opener.addEventListener('click', function () { openInvitation(false); });
  if (skipBtn) skipBtn.addEventListener('click', function (e) { e.stopPropagation(); openInvitation(true); });

  if ('IntersectionObserver' in window && !REDUCED && !EDIT) {
    var rvio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); rvio.unobserve(en.target); }
      });
    }, { threshold: 0.12 });
    $$('.rv').forEach(function (el) { rvio.observe(el); });
  } else {
    $$('.rv').forEach(function (el) { el.classList.add('is-in'); });
  }

  function completeLoad() {
    if (loader) loader.classList.add('done');
    if (scene) scene.classList.add('ready');
    if (EDIT || REDUCED) openInvitation(true);
    try { window.parent.postMessage({ type: 'inviteReady' }, '*'); } catch (e) {}
  }

  if (EDIT) {
    completeLoad();
  } else {
    var pct = 20;
    var tick = setInterval(function () {
      pct = Math.min(92, pct + 18);
      if (loaderBar) loaderBar.style.width = pct + '%';
    }, 140);
    var waiters = [
      document.fonts ? document.fonts.ready.catch(function () {}) : Promise.resolve(),
      new Promise(function (res) { setTimeout(res, 450); }),
    ];
    Promise.race([
      Promise.all(waiters),
      new Promise(function (res) { setTimeout(res, 8000); }),
    ]).then(function () {
      clearInterval(tick);
      if (loaderBar) loaderBar.style.width = '100%';
      setTimeout(completeLoad, 160);
    });
  }

  // 11. Scrollytelling Click-to-Select & Scroll Sync Bridge
  if (EDIT) {
    $$('[data-widget]').forEach(function (sec) {
      sec.addEventListener('click', function (e) {
        if (e.target.closest('a, button, input, select, textarea, summary')) return;
        var wk = sec.getAttribute('data-widget');
        $$('[data-widget]').forEach(function (s) { s.classList.remove('ai-selected'); });
        sec.classList.add('ai-selected');
        try { window.parent.postMessage({ type: 'selectWidget', widgetKey: wk }, '*'); } catch (err) {}
      });
    });
    if (C._selectedWidget) {
      var curEl = $('[data-widget="' + C._selectedWidget + '"]');
      if (curEl) curEl.classList.add('ai-selected');
    }
  }

  window.addEventListener('message', function (e) {
    if (!e.data) return;
    if (e.data.type === 'scrollTo') {
      if (EDIT && scene) {
        if (e.data.section === 'opening') {
          scene.classList.remove('gone', 'swoosh');
          scene.classList.add('open');
          return;
        } else {
          scene.classList.add('gone');
        }
      }
      var target = $('[data-widget="' + e.data.section + '"]') || $('#heroSec');
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    if (e.data.type === 'highlightWidget') {
      if (EDIT && scene) {
        if (e.data.widgetKey === 'opening') {
          scene.classList.remove('gone', 'swoosh');
          scene.classList.add('open');
        } else {
          scene.classList.add('gone');
        }
      }
      $$('[data-widget]').forEach(function (s) { s.classList.remove('ai-selected'); });
      var el = $('[data-widget="' + e.data.widgetKey + '"]');
      if (el) el.classList.add('ai-selected');
    }
  });
})();
`;
