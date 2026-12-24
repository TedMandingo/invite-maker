const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const vm = require('node:vm');
const { pathToFileURL } = require('node:url');

const { createStudioServer } = require('../server');

const ROOT = path.resolve(__dirname, '..');

describe('Invite Studio Scrollytelling + 8-Step Workflow Integration', () => {
  let tmpDir;
  let server;
  let baseUrl;

  before(async () => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'invite-studio-test-'));
    fs.symlinkSync(path.join(ROOT, 'public'), path.join(tmpDir, 'public'));
    const srv = createStudioServer(tmpDir);
    server = srv.server;
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    baseUrl = `http://127.0.0.1:${server.address().port}`;
  });

  after(async () => {
    if (server) await new Promise((resolve) => server.close(resolve));
    if (tmpDir) fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  it('serves Scrollytelling Launcher, 3-Pane Editor, and supports byte-range audio', async () => {
    const [hubRes, edRes, audioRange] = await Promise.all([
      fetch(`${baseUrl}/invite/`),
      fetch(`${baseUrl}/invite/make`),
      fetch(`${baseUrl}/assets/audio/royal-strings.m4a`, { headers: { Range: 'bytes=0-1023' } }),
    ]);
    assert.equal(hubRes.status, 200);
    assert.match(await hubRes.text(), /id="aiPromptInp"/);

    assert.equal(edRes.status, 200);
    const edHtml = await edRes.text();
    assert.match(edHtml, /id="studioShell"/);
    assert.match(edHtml, /id="aiBarForm"/);
    assert.equal(audioRange.status, 206);
  });

  it('generates project & 8-step storyboard via AI prompt, edits individual widgets, and persists projects in SQLite', async () => {
    const genRes = await fetch(`${baseUrl}/api/ai/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        prompt: 'Create an Emerald Jharokha wedding invitation for Priya & Vikram on March 14, 2027 at Taj Lake Palace in Udaipur with Haldi, Mehendi, Sangeet, and live RSVP.',
      }),
    });
    assert.equal(genRes.status, 200);
    const gen = await genRes.json();
    assert.equal(gen.patch.theme, 'emerald-jharokha');
    assert.equal(gen.patch.type, 'wedding');
    assert.equal(gen.patch.groom, 'Priya');
    assert.equal(gen.patch.bride, 'Vikram');
    assert.equal(gen.patch.date, '2027-03-14');
    assert.equal(gen.patch.venue.city, 'Udaipur');
    assert.ok(gen.patch.events.some((e) => e.key === 'haldi'));
    assert.ok(gen.patch.events.some((e) => e.key === 'sangeet'));
    assert.match(gen.patch.aiWorkflow.grokPrompt, /@image 1/);
    assert.ok(gen.patch.aiWorkflow.storyboardPrompts.length >= 5);

    // Granular element-level AI edit on dress code widget only
    const editRes = await fetch(`${baseUrl}/api/ai/edit-widget`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        widgetKey: 'dress',
        instruction: 'Suggest spring pastel swatches',
        state: gen.patch,
      }),
    });
    assert.equal(editRes.status, 200);
    const edited = await editRes.json();
    assert.ok(Array.isArray(edited.patch.dressSwatches) && edited.patch.dressSwatches.length >= 2);
    assert.equal(edited.patch.groom, undefined);

    // Save & read multi-project workspace in SQLite
    const savePrj = await fetch(`${baseUrl}/api/projects`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'Priya & Vikram Udaipur',
        theme: gen.patch.theme,
        event_type: 'wedding',
        prompt_text: 'Udaipur prompt',
        state: gen.patch,
      }),
    });
    assert.equal(savePrj.status, 200);
    const { id } = await savePrj.json();

    const listPrj = await (await fetch(`${baseUrl}/api/projects`)).json();
    assert.ok(listPrj.projects.some((p) => p.id === id));

    const getPrj = await (await fetch(`${baseUrl}/api/projects/${id}`)).json();
    assert.equal(getPrj.state.groom, 'Priya');

    const delPrj = await fetch(`${baseUrl}/api/projects/${id}`, { method: 'DELETE' });
    assert.equal(delPrj.status, 200);
  });

  it('enforces promo pricing, sandbox checkout, OG upload, 409 identity lock, live publish, and SQLite RSVPs', async () => {
    const order = await (await fetch(`${baseUrl}/api/invite/order`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'qa@example.com', theme: 'ruby-hour', type: 'wedding', name1: 'Aarav', name2: 'Ananya', date: '2027-02-14' }),
    })).json();
    const paid = await (await fetch(`${baseUrl}/api/invite/status`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ order_id: order.order_id, confirm: true }),
    })).json();
    assert.equal(paid.paid, true);

    const ogRes = await fetch(`${baseUrl}/api/invite/og`, {
      method: 'POST',
      headers: { 'Content-Type': 'image/jpeg', 'X-Order': order.order_id, 'X-Signature': paid.signature },
      body: Buffer.from([0xff, 0xd8, 0xff, 0xd9]),
    });
    assert.equal(ogRes.status, 200);

    const fakeJpgB64 = Buffer.from([0xff, 0xd8, 0xff, 0xd9]).toString('base64');
    const unlockOk = await fetch(`${baseUrl}/api/invite/unlock`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        order_id: order.order_id, payment_id: paid.payment_id, signature: paid.signature, theme: 'ruby-hour',
        html: '<!doctype html><html><head><!--OG_META--></head><body>Hi</body></html>',
        assets: [{ name: 'photos/cover.jpg', base64: fakeJpgB64 }],
        config: { name1: 'Ananya', name2: 'Aarav', date: '2027-02-14', title: 'Ananya & Aarav' },
      }),
    });
    assert.equal(unlockOk.status, 200);
    const unlocked = await unlockOk.json();
    assert.ok(!unlocked.html.includes('<base href='), 'ZIP HTML must stay relative without <base>');
    const pubDoc = await fetch(`${baseUrl}/p/${unlocked.slug}`);
    assert.equal(pubDoc.status, 200);
    assert.match(await pubDoc.text(), new RegExp(`<base href="/p/${unlocked.slug}/" />`));
    const pubAsset = await fetch(`${baseUrl}/p/${unlocked.slug}/photos/cover.jpg`);
    assert.equal(pubAsset.status, 200);
    assert.equal(pubAsset.headers.get('content-type'), 'image/jpeg');

    // Re-unlock (existingPub UPDATE branch) must also succeed cleanly with 200
    const reUnlock = await fetch(`${baseUrl}/api/invite/unlock`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        order_id: order.order_id, payment_id: paid.payment_id, signature: paid.signature, theme: 'ruby-hour',
        html: '<!doctype html><html><head><!--OG_META--></head><body>Updated</body></html>',
        assets: [{ name: 'photos/cover.jpg', base64: fakeJpgB64 }],
        config: { name1: 'Aarav', name2: 'Ananya', date: '2027-02-14', title: 'Aarav & Ananya Updated' },
      }),
    });
    assert.equal(reUnlock.status, 200);

    const unlock409 = await fetch(`${baseUrl}/api/invite/unlock`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        order_id: order.order_id, payment_id: paid.payment_id, signature: paid.signature, theme: 'ruby-hour',
        html: '<!doctype html><html><head></head><body>Hi</body></html>',
        config: { name1: 'Changed', name2: 'Ananya', date: '2027-02-14' },
      }),
    });
    assert.equal(unlock409.status, 409);

    const rsvp = await fetch(`${baseUrl}/api/rsvp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ invite_id: 'inv-scrolly', name: 'QA Tester', attendance: 'yes', guests: 2 }),
    });
    assert.equal(rsvp.status, 201);
    const rsvps = await (await fetch(`${baseUrl}/api/rsvps?invite_id=inv-scrolly`)).json();
    assert.equal(rsvps.rsvps[0].guest_name, 'QA Tester');
  });

  it('compiles reorderable widgets (Letter, Dress, FAQ, Timeline), XSS-safe HTML, RFC .ics, and valid ZIPs', async () => {
    const icsMod = await import(pathToFileURL(path.join(ROOT, 'public/js/ics.js')).href);
    const stateMod = await import(pathToFileURL(path.join(ROOT, 'public/js/state.js')).href);
    const compMod = await import(pathToFileURL(path.join(ROOT, 'public/js/inviteCompiler.js')).href);
    const zipMod = await import(pathToFileURL(path.join(ROOT, 'public/js/zipExport.js')).href);
    const rtMod = await import(pathToFileURL(path.join(ROOT, 'public/js/guestRuntime.js')).href);

    assert.doesNotThrow(() => new vm.Script(rtMod.GUEST_RUNTIME_JS));

    const s = stateMod.createDefaultState('ruby-hour', 'wedding');
    s.eventsLayout = 'timeline';
    s.letterStyle = 'vellum';
    s.widgetOrder = ['faq', 'letter', 'date', 'events', 'venue', 'dress', 'rsvp'];
    s.enabledWidgets.gallery = false;
    s.groom = 'Aarav <script>alert(1)</script>';

    const html = compMod.compileInvitationHtml({ state: s, mode: 'zip' });
    assert.ok(!html.includes('<script>alert(1)</script>'));
    assert.ok(!html.includes('id="secGallery"'), 'Disabled gallery widget should be omitted');
    assert.ok(html.indexOf('id="faqSec"') < html.indexOf('id="secLetter"'), 'Widget order should be respected');
    assert.match(html, /class="letter-shell is-vel"/);
    assert.match(html, /id="evTimeline"/);

    const icsText = icsMod.buildIcsContent({
      inviteId: 'inv-1', date: '2027-03-15', time: '19:00', timezone: 'Asia/Kolkata',
      title: 'Aarav & Ananya', venueName: 'Palace', venueAddr: 'Jaipur',
    });
    assert.match(icsText, /DTSTART:20270315T133000Z/);

    const zipBytes = zipMod.buildZipUint8([{ name: 'index.html', data: html }, { name: 'invite.ics', data: icsText }]);
    assert.equal(zipBytes[0], 0x50);
    assert.equal(zipBytes[1], 0x4b);
  });

  it('supports Light, Dark, and System theme modes with dotted background & editorial CSS tokens', async () => {
    const modeMod = await import(pathToFileURL(path.join(ROOT, 'public/js/themeMode.js')).href);
    assert.equal(modeMod.normalizeUiMode('light'), 'light');
    assert.equal(modeMod.normalizeUiMode('dark'), 'dark');
    assert.equal(modeMod.normalizeUiMode('invalid'), 'system');

    assert.equal(modeMod.resolveUiTheme('light', true), 'light');
    assert.equal(modeMod.resolveUiTheme('dark', false), 'dark');
    assert.equal(modeMod.resolveUiTheme('system', true), 'dark');
    assert.equal(modeMod.resolveUiTheme('system', false), 'light');

    const [hubRes, edRes, cssRes] = await Promise.all([
      fetch(`${baseUrl}/invite/`),
      fetch(`${baseUrl}/invite/make`),
      fetch(`${baseUrl}/css/studio.css`),
    ]);
    const [hubHtml, edHtml, cssTxt] = await Promise.all([hubRes.text(), edRes.text(), cssRes.text()]);

    assert.match(hubHtml, /id="hubThemeSwitcher"/);
    assert.match(hubHtml, /invite-studio-ui-mode/);
    assert.match(hubHtml, /Plus\+Jakarta\+Sans/);
    assert.ok(!hubHtml.includes('Fraunces'));
    assert.ok(!edHtml.includes('Fraunces'));
    assert.ok(!cssTxt.includes('Fraunces'));
    assert.ok(!cssTxt.includes('--font-serif'));
    assert.match(edHtml, /id="editorThemeSwitcher"/);
    assert.match(edHtml, /invite-studio-ui-mode/);
    assert.match(cssTxt, /\[data-theme="light"\]/);
    assert.match(cssTxt, /\[data-theme="dark"\]/);
    assert.match(cssTxt, /--dot-color/);
    assert.match(cssTxt, /\.btn-circle-ico/);
  });

  it('localizes all 31 Luxury Templates, 30 music tracks, promos, AI luxury edits, and Luxury /p/<slug> publish', async () => {
    const otlMod = await import(pathToFileURL(path.join(ROOT, 'public/js/otlThemes.js')).href);
    const musMod = await import(pathToFileURL(path.join(ROOT, 'public/js/musicList.js')).href);
    const schMod = await import(pathToFileURL(path.join(ROOT, 'public/js/luxurySchemas.js')).href);

    assert.equal(otlMod.OTL_THEMES.length, 31);
    assert.equal(musMod.MUSIC_TRACKS.length, 30);

    // Every Luxury cover, video, manifest file, and audio track exists on disk and is non-empty
    const manifestPath = path.join(ROOT, 'public/assets/luxury/site-manifests.json');
    const manifests = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    assert.equal(Object.keys(manifests).length, 31);

    for (const t of otlMod.OTL_THEMES) {
      assert.ok(schMod.LUXURY_SCHEMAS[t.id], `Missing schema for ${t.id}`);
      const coverPath = path.join(ROOT, 'public', t.coverLocal);
      assert.ok(fs.existsSync(coverPath) && fs.statSync(coverPath).size > 0, `Missing cover: ${t.coverLocal}`);
      if (t.videoLocal) {
        const vidPath = path.join(ROOT, 'public', t.videoLocal);
        assert.ok(fs.existsSync(vidPath) && fs.statSync(vidPath).size > 0, `Missing video: ${t.videoLocal}`);
      }
      const siteIdx = path.join(ROOT, 'public/assets/luxury/sites', t.id, 'index.html');
      assert.ok(fs.existsSync(siteIdx) && fs.statSync(siteIdx).size > 0, `Missing site index.html for ${t.id}`);
      const siteFiles = manifests[t.id];
      assert.ok(Array.isArray(siteFiles) && siteFiles.length > 0, `Missing manifest assets for ${t.id}`);
      for (const rel of siteFiles) {
        const fp = path.join(ROOT, 'public/assets/luxury/sites', t.id, rel);
        assert.ok(fs.existsSync(fp) && fs.statSync(fp).size > 0, `Missing site file ${t.id}/${rel}`);
      }
    }

    for (const tr of musMod.MUSIC_TRACKS) {
      const mp = path.join(ROOT, 'public', tr.file);
      assert.ok(fs.existsSync(mp) && fs.statSync(mp).size > 0, `Missing audio: ${tr.file}`);
    }

    // Check routes, MIME types, range request on MP3, and trailing-slash redirect
    const [hubHtml, edHtml, uiFonts, mp3Range, vidRange, redirRes, siteRes] = await Promise.all([
      fetch(`${baseUrl}/invite/`).then((r) => r.text()),
      fetch(`${baseUrl}/invite/make?t=otl:ruby-hour`).then((r) => r.text()),
      fetch(`${baseUrl}/assets/fonts/ui-fonts.css`),
      fetch(`${baseUrl}/assets/audio/a-thousand-years.mp3`, { headers: { Range: 'bytes=0-1023' } }),
      fetch(`${baseUrl}/assets/videos/ruby-hour.mp4`, { headers: { Range: 'bytes=0-1023' } }),
      fetch(`${baseUrl}/invite/otl/sites/ruby-hour`, { redirect: 'manual' }),
      fetch(`${baseUrl}/assets/luxury/sites/ruby-hour/`),
    ]);

    assert.match(hubHtml, /Luxury Templates/);
    assert.match(hubHtml, /id="promptStudioSel"/);
    assert.match(hubHtml, /id="promptLuxSel"/);
    assert.match(edHtml, /id="studioSel"/);
    assert.match(edHtml, /id="luxSel"/);
    assert.match(edHtml, /id="studioSelMobile"/);
    assert.match(edHtml, /id="luxSelMobile"/);
    assert.equal(uiFonts.status, 200);
    assert.equal(mp3Range.status, 206);
    assert.equal(vidRange.status, 206);
    assert.equal(redirRes.status, 302);
    assert.equal(siteRes.status, 200);

    // Promo pricing parity: FREE (0), TEST (0), LAUNCH100 (199), SAVE100 (199)
    for (const [code, expectedPrice] of [['FREE', 0], ['TEST', 0], ['LAUNCH100', 199], ['SAVE100', 199]]) {
      const pr = await fetch(`${baseUrl}/api/invite/code`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code }),
      });
      assert.equal(pr.status, 200);
      const data = await pr.json();
      assert.equal(data.price, expectedPrice, `Expected price ${expectedPrice} for ${code}`);
    }

    // Luxury AI generation + widget editing
    const luxGen = await fetch(`${baseUrl}/api/ai/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        mode: 'luxury',
        themeSlug: 'otl:love-simulator',
        prompt: 'Love Simulator RPG wedding for Madison & Tyler on August 22, 2027 at Magnolia Hill Estate in Austin.',
      }),
    }).then((r) => r.json());
    assert.equal(luxGen.patch.mode, 'luxury');
    assert.equal(luxGen.patch.theme, 'otl:love-simulator');
    assert.equal(luxGen.patch.luxuryPatch.names.name1, 'Madison');

    const luxEdit = await fetch(`${baseUrl}/api/ai/edit-widget`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        mode: 'luxury',
        widgetKey: 'lux:letter',
        instruction: 'Make poetic & warm',
        state: { names: { name1: 'Madison', name2: 'Tyler' }, venue: { address: 'Austin' } },
      }),
    }).then((r) => r.json());
    assert.match(luxEdit.patch.letter.heading, /Candlelight/i);

    // Luxury free unlock via FREE promo + server disk-copy of luxurySiteId assets
    const freeOrd = await fetch(`${baseUrl}/api/invite/order`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'lux@example.com', cc: '+971', phone: '501234567', code: 'FREE',
        theme: 'otl:ruby-hour', type: 'wedding', name1: 'Aurelia', name2: 'Sebastian', date: '2027-06-12',
      }),
    }).then((r) => r.json());
    assert.equal(freeOrd.free, true);

    const luxUnlock = await fetch(`${baseUrl}/api/invite/unlock`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        order_id: freeOrd.order_id,
        payment_id: freeOrd.payment_id,
        signature: freeOrd.signature,
        theme: 'otl:ruby-hour',
        luxurySiteId: 'ruby-hour',
        html: '<!doctype html><html><head><!--OG_META--></head><body>Luxury</body></html>',
        assets: [],
        config: { name1: 'Aurelia', name2: 'Sebastian', date: '2027-06-12', title: 'Aurelia & Sebastian' },
      }),
    }).then((r) => r.json());
    assert.equal(luxUnlock.ok, true);

    const [pubVelvet, pubFont, pubPage] = await Promise.all([
      fetch(`${baseUrl}/p/${luxUnlock.slug}/media/velvet.jpg`),
      fetch(`${baseUrl}/p/${luxUnlock.slug}/fonts/AlbertSans-normal-400-600.woff2`),
      fetch(`${baseUrl}/p/${luxUnlock.slug}`),
    ]);
    assert.equal(pubVelvet.status, 200);
    assert.equal(pubFont.status, 200);
    assert.equal(pubFont.headers.get('content-type'), 'font/woff2');
    const pubStyles = pubPage;
    assert.equal(pubStyles.status, 200);
  });

  it('includes all 50 Invite-Maker Studio Templates in THEMES with localized assets and fonts', async () => {
    const thMod = await import(pathToFileURL(path.join(ROOT, 'public/js/themes.js')).href);
    assert.equal(thMod.THEMES.length, 89);
    assert.equal(thMod.STUDIO_50_THEMES.length, 50);

    for (const t of thMod.STUDIO_50_THEMES) {
      for (const rel of [t.coverUrl, t.videoUrl, t.bundleUrl]) {
        const fp = path.join(ROOT, 'public', rel);
        assert.ok(fs.existsSync(fp) && fs.statSync(fp).size > 0, `Missing Studio 50 asset ${rel}`);
      }
    }

    assert.ok(fs.existsSync(path.join(ROOT, 'public/assets/studio/lib/invsrc.js')));
    assert.ok(fs.existsSync(path.join(ROOT, 'public/assets/fonts/studio-fonts.css')));
    for (let i = 1; i <= 6; i += 1) {
      const pf = path.join(ROOT, `public/assets/images/photos/p${i}.jpg`);
      assert.ok(fs.existsSync(pf) && fs.statSync(pf).size > 0, `Missing Studio photo p${i}.jpg`);
    }

    const [stFonts, stCover, stVid, stBundle] = await Promise.all([
      fetch(`${baseUrl}/assets/fonts/studio-fonts.css`),
      fetch(`${baseUrl}/assets/images/studio-covers/royal-emerald.jpg`),
      fetch(`${baseUrl}/assets/videos/studio/royal-emerald.mp4`, { headers: { Range: 'bytes=0-1023' } }),
      fetch(`${baseUrl}/assets/studio/t/royal-emerald.js`),
    ]);
    assert.equal(stFonts.status, 200);
    assert.equal(stCover.status, 200);
    assert.equal(stVid.status, 206);
    assert.equal(stBundle.status, 200);
  });

  it('supports Baroque maker state, validation, AI copilot, localized fonts, SQLite project persistence, and publish unlock', async () => {
    const [bqStateMod, bqRendererMod] = await Promise.all([
      import(pathToFileURL(path.join(ROOT, 'public/js/baroqueState.js')).href),
      import(pathToFileURL(path.join(ROOT, 'public/js/baroqueRenderer.js')).href),
    ]);

    const bq = bqStateMod.createBaroqueState('royal-emerald', 'wedding');
    assert.equal(bq.mode, 'baroque');
    assert.equal(bq.themeSlug, 'royal-emerald');
    assert.equal(bqStateMod.validateBaroqueState(bq).length, 0);
    assert.equal(bqStateMod.getBaroqueSections('wedding').length, 10);
    assert.equal(bqStateMod.getBaroqueSections('birthday').length, 9);
    assert.equal(bqStateMod.resolveBaroqueThemeSlug('emerald-jharokha'), 'royal-emerald');

    // Switch to Christian template faith defaults
    assert.equal(bqStateMod.getBaroqueEmblemLabel('holy-ivory-lace'), 'Cross');
    assert.equal(bqStateMod.getBaroqueEmblemLabel('nikah-emerald-arch'), 'Crescent');

    // Check baroqueRenderer config builder with localized paths & custom styles
    bq.groomName = 'Kabir';
    bq.brideName = 'Meera';
    bq.cityWord = 'UDAIPUR';
    bq.sectionOrder = ['functions', 'date', 'venue', 'photos', 'welcome'];
    bq.enabledSections.cover = false;
    bq.enabledSections.music = false;
    assert.equal(bqStateMod.getBaroqueSections(bq)[3].key, 'functions');
    const invCfg = bqRendererMod.buildBaroqueInvConfig(bq, { mode: 'play', isExport: true });
    assert.equal(invCfg.name1, 'Kabir');
    assert.equal(invCfg.name2, 'Meera');
    assert.equal(invCfg.venue.city, 'UDAIPUR');
    assert.equal(invCfg._edit, false);
    assert.equal(invCfg.cover.src, '');
    assert.equal(invCfg.song, '');

    // Ensure $$ inside invsrc.js never gets corrupted by String.replace $-pattern escaping
    const tplRaw = fs.readFileSync(path.join(ROOT, 'public/assets/studio/t/rose-garden.js'), 'utf8');
    const invSrcRaw = fs.readFileSync(path.join(ROOT, 'public/assets/studio/lib/invsrc.js'), 'utf8');
    const ctx = { window: {}, TPLS: {} };
    vm.runInNewContext(tplRaw + '\n' + invSrcRaw, ctx);
    const simulated = ctx.TPLS['rose-garden'].replace('<!--INV-->', () => `<script>${ctx.window.INVJS || ctx.INVJS}</script>`);
    assert.ok(simulated.includes("$$('use')"), '$$ in invsrc.js must stay intact inside compiled Baroque HTML');

    // Verify all 8 previously missing fonts are localized via baroque-fonts.css
    const bqFontsCss = fs.readFileSync(path.join(ROOT, 'public/assets/fonts/baroque-fonts.css'), 'utf8');
    for (const fam of ['Cookie', 'Kalam', 'Libre Baskerville', 'Pacifico', 'Poppins', 'Rajdhani', 'Satisfy', 'Yatra One']) {
      assert.ok(bqFontsCss.includes(fam), `Missing localized font ${fam} in baroque-fonts.css`);
    }
    const fontRes = await fetch(`${baseUrl}/assets/fonts/baroque-fonts.css`);
    const makeRes = await fetch(`${baseUrl}/invite/make`);
    assert.equal(fontRes.status, 200);
    const makeHtml = await makeRes.text();
    assert.match(makeHtml, /id="makerMinBtn"/);
    assert.match(makeHtml, /id="makerBaroqueBtn"/);

    // Baroque AI widget edit endpoint
    const bqAiEdit = await fetch(`${baseUrl}/api/ai/edit-widget`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        mode: 'baroque',
        widgetKey: 'baroque:functions',
        instruction: 'Add Sangeet ceremony',
        state: bq,
      }),
    }).then((r) => r.json());
    assert.ok(Array.isArray(bqAiEdit.patch.functions) && bqAiEdit.patch.functions.some((f) => /Sangeet/i.test(f.name)));

    // Persist Baroque project in SQLite & retrieve it cleanly
    const saveBq = await fetch(`${baseUrl}/api/projects`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'Kabir & Meera Baroque',
        theme: 'royal-emerald',
        event_type: 'wedding',
        state: bq,
      }),
    }).then((r) => r.json());
    assert.equal(saveBq.ok, true);
    const loadedBq = await fetch(`${baseUrl}/api/projects/${saveBq.id}`).then((r) => r.json());
    assert.equal(loadedBq.state.mode, 'baroque');
    assert.equal(loadedBq.state.themeSlug, 'royal-emerald');
    assert.equal(loadedBq.state.groomName, 'Kabir');

    // Baroque publish unlock flow
    const bqOrd = await fetch(`${baseUrl}/api/invite/order`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'baroque@example.com', cc: '+91', phone: '9876543210', code: 'FREE',
        theme: 'royal-emerald', type: 'wedding', name1: 'Kabir', name2: 'Meera', date: bq.mainDate,
      }),
    }).then((r) => r.json());
    assert.equal(bqOrd.free, true);

    const bqUnlock = await fetch(`${baseUrl}/api/invite/unlock`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        order_id: bqOrd.order_id,
        payment_id: bqOrd.payment_id,
        signature: bqOrd.signature,
        theme: 'royal-emerald',
        html: '<!doctype html><html><head><!--OG_META--></head><body>Baroque Ready</body></html>',
        assets: [{ name: 'photos/p1.jpg', base64: fs.readFileSync(path.join(ROOT, 'public/assets/images/photos/p1.jpg')).toString('base64') }],
        config: { name1: 'Kabir', name2: 'Meera', date: bq.mainDate, title: 'Kabir & Meera' },
      }),
    }).then((r) => r.json());
    assert.equal(bqUnlock.ok, true);
    const pubPhoto = await fetch(`${baseUrl}/p/${bqUnlock.slug}/photos/p1.jpg`);
    assert.equal(pubPhoto.status, 200);
  });

  it('includes all 34 localized Sponsalia templates under Minimalism with full renderer, offline ZIP helpers, AI editing, and live publish parity', async () => {
    const [spCat, spMaker, spRend, thMod] = await Promise.all([
      import(pathToFileURL(path.join(ROOT, 'public/js/sponsaliaCatalog.js')).href),
      import(pathToFileURL(path.join(ROOT, 'public/js/sponsaliaMaker.js')).href),
      import(pathToFileURL(path.join(ROOT, 'public/js/sponsaliaRenderer.js')).href),
      import(pathToFileURL(path.join(ROOT, 'public/js/themes.js')).href),
    ]);

    assert.equal(spCat.SPONSALIA_TEMPLATES.length, 34);
    assert.equal(spCat.SPONSALIA_SEALS.length, 56);
    assert.equal(spCat.SPONSALIA_SONGS.length, 22);
    assert.equal(spCat.SPONSALIA_CSS_FILES.length, 15);
    assert.equal(thMod.THEMES.filter((t) => !t.fromInviteMaker).length, 39);
    assert.equal(thMod.THEMES.filter((t) => t.isSponsalia).length, 34);

    // Every localized Sponsalia asset referenced in the catalog must exist on disk with zero sponsalia.app hotlinks
    assert.equal(JSON.stringify(spCat.SPONSALIA_TEMPLATES).includes('sponsalia.app'), false);
    assert.equal(JSON.stringify(spCat.SPONSALIA_SEALS).includes('https://'), false);
    assert.equal(JSON.stringify(spCat.SPONSALIA_SONGS).includes('https://'), false);
    for (const cssRel of spCat.SPONSALIA_CSS_FILES) {
      assert.ok(fs.existsSync(path.join(ROOT, 'public', cssRel)), `Missing Sponsalia CSS ${cssRel}`);
    }
    for (const tpl of spCat.SPONSALIA_TEMPLATES) {
      assert.ok(fs.existsSync(path.join(ROOT, 'public', tpl.vetrina)), `Missing vetrina ${tpl.vetrina}`);
      assert.ok(fs.existsSync(path.join(ROOT, 'public', tpl.thumb)), `Missing thumb ${tpl.thumb}`);
    }
    for (const seal of spCat.SPONSALIA_SEALS) {
      assert.ok(fs.existsSync(path.join(ROOT, 'public', seal.thumb)), `Missing seal thumb ${seal.thumb}`);
      assert.ok(fs.existsSync(path.join(ROOT, 'public', seal.video)), `Missing seal video ${seal.video}`);
    }
    for (const song of spCat.SPONSALIA_SONGS) {
      assert.ok(fs.existsSync(path.join(ROOT, 'public', song.url)), `Missing song ${song.url}`);
    }

    // Hub page shows updated counts, collection pills, and unified search/filter bar
    const hubHtml = await (await fetch(`${baseUrl}/invite/`)).text();
    assert.match(hubHtml, /id="galleryTotalBadge"/);
    assert.match(hubHtml, /All Templates \(120\)/);
    assert.match(hubHtml, /Studio Library \(89\)/);
    assert.match(hubHtml, /Minimalism \(39\)/);
    assert.match(hubHtml, /Baroque \(50\)/);
    assert.match(hubHtml, /Luxury Templates \(31\)/);
    assert.match(hubHtml, /Saved \(0\)/);
    assert.match(hubHtml, /id="tplFilterBar"/);
    assert.match(hubHtml, /id="tplSubFilters"/);
    assert.match(hubHtml, /id="tplSearchInp"/);

    // Render distinct hero families + ZIP asset extraction
    for (const slug of [
      'sponsalia:sponsalia-n1',
      'sponsalia:acquerello-italia',
      'sponsalia:batticuore',
      'sponsalia:villa-aurora',
      'sponsalia:toile-bleu',
    ]) {
      const state = spMaker.createInitialSponsaliaState(slug);
      const html = spRend.compileSponsaliaHtml(state, { mode: 'live', originUrl: baseUrl });
      assert.match(html, /class="invito /);
      assert.match(html, /id="countdown"/);
      assert.match(html, /id="program"/);
      assert.match(html, /id="travel"/);
      assert.match(html, /id="dress"/);
      assert.match(html, /id="gift"/);
      assert.match(html, /id="rsvp"/);
      assert.match(html, /id="faq"/);
      assert.match(html, /class="bottomnav"/);
      assert.match(html, /class="music-toggle"/);
      assert.match(html, /scrollbar-width:none/);

      const zipHtml = spRend.compileSponsaliaHtml(state, { mode: 'zip' });
      const used = spRend.collectSponsaliaUsedAssets(zipHtml);
      assert.ok(used.some((p) => p.startsWith('assets/sponsalia/css/')), 'ZIP HTML references localized CSS');
      assert.ok(used.includes('assets/sponsalia/sponsaliaBridge.js'), 'ZIP HTML includes sponsaliaBridge.js');
    }

    const cssSample = fs.readFileSync(path.join(ROOT, 'public/assets/sponsalia/css/0zwn7mb16e0pe.css'), 'utf8');
    const fontAssets = spRend.collectSponsaliaAssetsFromCss(cssSample);
    assert.ok(fontAssets.length > 50 && fontAssets.every((p) => p.startsWith('assets/sponsalia/')));

    // Sponsalia AI generate + AI widget edit + SQLite project round-trip + /api/rsvp + /p/<slug> publish
    const aiGen = await fetch(`${baseUrl}/api/ai/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        prompt: 'Acquerello Italia botanical minimalist wedding for Giulia & Marco in Lake Como',
        studioTheme: 'sponsalia:acquerello-italia',
      }),
    }).then((r) => r.json());
    assert.ok(aiGen.patch);
    assert.equal(aiGen.patch.mode, 'sponsalia');
    assert.equal(aiGen.patch.theme, 'sponsalia:acquerello-italia');
    assert.equal(aiGen.patch.couple.nameA, 'Giulia');
    assert.equal(aiGen.patch.couple.nameB, 'Marco');

    const spState = spMaker.createInitialSponsaliaState('sponsalia:acquerello-italia');
    const aiHero = await fetch(`${baseUrl}/api/ai/edit-widget`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        mode: 'sponsalia',
        widgetKey: 'sp:hero',
        instruction: 'Change names to Elena & Luca and date to September 18, 2027',
        state: spState,
      }),
    }).then((r) => r.json());
    assert.ok(aiHero.patch && aiHero.patch.couple);
    assert.equal(aiHero.patch.couple.nameA, 'Elena');
    assert.equal(aiHero.patch.couple.nameB, 'Luca');

    const [aiProg, aiDress] = await Promise.all([
      fetch(`${baseUrl}/api/ai/edit-widget`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'sponsalia',
          widgetKey: 'sp:program',
          instruction: 'Add midnight sparklers sendoff',
          state: spState,
        }),
      }).then((r) => r.json()),
      fetch(`${baseUrl}/api/ai/edit-widget`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'sponsalia',
          widgetKey: 'sp:dresscode',
          instruction: 'Sage green and Champagne Ivory formal garden attire',
          state: spState,
        }),
      }).then((r) => r.json()),
    ]);
    assert.ok(aiProg.patch && aiProg.patch.program && Array.isArray(aiProg.patch.program.steps));
    assert.ok(aiDress.patch && aiDress.patch.dresscode);

    const saveSp = await fetch(`${baseUrl}/api/projects`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'Giulia & Marco Minimalism',
        theme: 'sponsalia:acquerello-italia',
        event_type: 'wedding',
        state: spState,
      }),
    }).then((r) => r.json());
    assert.equal(saveSp.ok, true);
    const loadedSp = await fetch(`${baseUrl}/api/projects/${saveSp.id}`).then((r) => r.json());
    assert.equal(loadedSp.state.maker, 'sponsalia');
    assert.equal(loadedSp.state.templateId, 'acquerello-italia');

    // Interactive party RSVP persistence for Sponsalia Minimalism invite_id
    const spInviteId = `sp-${spState.templateId}`;
    const rsvpPost = await fetch(`${baseUrl}/api/rsvp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        invite_id: spInviteId,
        name: 'Sofia Conti',
        attendance: 'yes',
        guests: 2,
        note: 'Vegetarian · Cannot wait!',
      }),
    });
    assert.equal(rsvpPost.status, 201);
    const rsvpList = await fetch(`${baseUrl}/api/rsvps?invite_id=${encodeURIComponent(spInviteId)}`).then((r) => r.json());
    assert.ok(Array.isArray(rsvpList.rsvps) && rsvpList.rsvps.some((r) => r.guest_name === 'Sofia Conti'));

    // Hosted Sponsalia publish
    const spOrd = await fetch(`${baseUrl}/api/invite/order`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'sponsalia@example.com', cc: '+39', phone: '3470001122', code: 'FREE',
        theme: 'sponsalia:acquerello-italia', type: 'wedding',
        name1: spState.couple.nameA, name2: spState.couple.nameB, date: spState.couple.weddingDate,
      }),
    }).then((r) => r.json());
    assert.equal(spOrd.free, true);
    const hostedHtml = spRend.compileSponsaliaHtml(spState, { mode: 'export', originUrl: '' });
    const spUnlock = await fetch(`${baseUrl}/api/invite/unlock`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        order_id: spOrd.order_id,
        payment_id: spOrd.payment_id,
        signature: spOrd.signature,
        theme: 'sponsalia:acquerello-italia',
        html: hostedHtml,
        config: { name1: spState.couple.nameA, name2: spState.couple.nameB, date: spState.couple.weddingDate, title: 'Giulia & Marco' },
      }),
    }).then((r) => r.json());
    assert.equal(spUnlock.ok, true);
    const liveSp = await fetch(`${baseUrl}/p/${spUnlock.slug}`);
    assert.equal(liveSp.status, 200);
    const liveBody = await liveSp.text();
    assert.match(liveBody, /\/js\/sponsaliaBridge\.js/);
  });

  it('supports Luxury as the 3rd Widget Maker with 8-Step ON THE LIST workflows, Step 7 Decor/Design edits, Scene reordering, and RSVP No-out parity', async () => {
    const luxMod = await import(pathToFileURL(path.join(ROOT, 'public/js/luxuryMaker.js')).href);
    const makeHtml = await (await fetch(`${baseUrl}/invite/make`)).text();
    assert.match(makeHtml, /id="makerMinBtn"/);
    assert.match(makeHtml, /id="makerBaroqueBtn"/);
    assert.match(makeHtml, /id="makerLuxBtn"/);
    assert.match(makeHtml, /id="makerLuxMobileBtn"/);
    assert.match(makeHtml, /aria-label="Default \(89\)"/);
    assert.match(makeHtml, /aria-label="Luxury \(31\)"/);
    assert.match(makeHtml, /id="playToggle"[\s\S]*id="zoomOutBtn"[\s\S]*id="zoomActualBtn"[\s\S]*id="zoomInBtn"/);
    const studioCssSrc = fs.readFileSync(path.join(ROOT, 'public/css/studio.css'), 'utf8');
    assert.match(studioCssSrc, /--k:\s*0\.806/);

    const compMod = await import(pathToFileURL(path.join(ROOT, 'public/js/inviteCompiler.js')).href);
    const minStateMod = await import(pathToFileURL(path.join(ROOT, 'public/js/state.js')).href);
    const bqRendMod = await import(pathToFileURL(path.join(ROOT, 'public/js/baroqueRenderer.js')).href);
    const bqStMod = await import(pathToFileURL(path.join(ROOT, 'public/js/baroqueState.js')).href);

    const minLiveHtml = compMod.compileInvitationHtml({
      state: minStateMod.createDefaultState('kumkum-red', 'wedding'),
      mode: 'live',
      selectedWidget: 'opening',
    });
    assert.match(minLiveHtml, /baroque-fonts\.css/);
    assert.match(minLiveHtml, /"_selectedWidget":"opening"/);

    const bqOpeningSample = bqStMod.createBaroqueState('rose-garden', 'wedding');
    bqOpeningSample.openingTitle = 'Custom Live Opening';
    const bqCfgOpen = bqRendMod.buildBaroqueInvConfig(bqOpeningSample, { mode: 'edit' });
    assert.equal(bqCfgOpen.openTitle, 'Custom Live Opening');
    const bqRendSrc = fs.readFileSync(path.join(ROOT, 'public/js/baroqueRenderer.js'), 'utf8');
    assert.match(bqRendSrc, /ak-opening-lock/);
    assert.match(bqRendSrc, /html body button#music/);
    assert.match(bqRendSrc, /scrollbar-width:\s*none/);
    const otlBridgeSrc = fs.readFileSync(path.join(ROOT, 'public/js/otlBridge.js'), 'utf8');
    assert.match(otlBridgeSrc, /clip-path:none!important/);
    assert.match(otlBridgeSrc, /fitLuxuryNames/);
    assert.match(otlBridgeSrc, /akLuxAudioBtn/);
    assert.match(otlBridgeSrc, /scrollbar-width:none!important/);
    const guestRtSrc = fs.readFileSync(path.join(ROOT, 'public/js/guestRuntime.js'), 'utf8');
    assert.doesNotMatch(guestRtSrc, /if \(musicBtn && C\.song && !EDIT\)/);
    const compSrc = fs.readFileSync(path.join(ROOT, 'public/js/inviteCompiler.js'), 'utf8');
    assert.match(compSrc, /scrollbar-width:\s*none/);

    const lux = luxMod.createInitialLuxuryState('otl:ruby-hour');
    const built = luxMod.buildLuxuryScenes(lux);
    assert.ok(built.scenes.some((s) => s.key === 'design'), 'Luxury must expose Step 7 Design & Decor scene');
    assert.equal(lux.rsvp.declineCta, "No, I'm out");
    assert.ok(Array.isArray(lux.sceneOrder) && lux.sceneOrder.includes('design'));
    assert.equal(luxMod.LUXURY_DECOR_PRESETS.length, 3);
    assert.match(lux.aiWorkflow.grokPrompt, /@image 1/);

    lux.designEdits.letterCardStyle = 'vellum';
    lux.designEdits.backdropColor = '#4a0915';
    lux.designEdits.decorPreset = 'wax-seal';
    lux.designEdits.decorSrc = luxMod.LUXURY_DECOR_PRESETS[0].dataUrl;
    lux.enabledScenes.faq = false;
    lux.dirty.enabledScenes = true;
    lux.dirty.designEdits = true;

    const compiled = luxMod.compileLuxuryDocument(
      fs.readFileSync(path.join(ROOT, 'public/assets/luxury/sites/ruby-hour/index.html'), 'utf8'),
      lux,
      { editMode: true, originUrl: baseUrl, selectedScene: 'intro' }
    );
    assert.match(compiled, /"letterCardStyle":"vellum"/);
    assert.match(compiled, /"backdropColor":"#4a0915"/);
    assert.match(compiled, /"declineCta":"No, I'm out"/);
    assert.match(compiled, /"_selectedScene":"intro"/);
    assert.match(compiled, /baroque-fonts\.css/);

    lux.hero.primaryName = '';
    const missing = luxMod.validateLuxuryState(lux);
    assert.ok(missing.some((m) => m.sec === 'names'));

    const designEdit = await fetch(`${baseUrl}/api/ai/edit-widget`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        mode: 'luxury',
        widgetKey: 'lux:design',
        instruction: 'Use Translucent Vellum card styling and #4a0915 burgundy backdrop',
        state: lux,
      }),
    }).then((r) => r.json());
    assert.equal(designEdit.patch.designEdits.letterCardStyle, 'vellum');
    assert.equal(designEdit.patch.designEdits.backdropColor, '#4a0915');

    const rsvpEdit = await fetch(`${baseUrl}/api/ai/edit-widget`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        mode: 'luxury',
        widgetKey: 'lux:rsvp',
        instruction: 'Use "No, I\'m out" decline button',
        state: lux,
      }),
    }).then((r) => r.json());
    assert.equal(rsvpEdit.patch.rsvp.declineCta, "No, I'm out");
  });
});
