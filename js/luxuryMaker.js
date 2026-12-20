import { OTL_THEMES, MUSIC_TRACKS, getTheme } from './themes.js';
import { LUXURY_SCHEMAS } from './luxurySchemas.js';

function esc(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const DEFAULT_SWATCHES = [
  { hex: '#771d34', label: 'Ruby' },
  { hex: '#2f1119', label: 'Wine' },
  { hex: '#f4ece1', label: 'Ivory' },
  { hex: '#c5a059', label: 'Champagne' },
];

const DEFAULT_PROGRAMME_WEDDING = [
  { id: 'prog_1', time: '16:30', title: 'Guest Arrival', note: 'Welcome drinks on the terrace' },
  { id: 'prog_2', time: '17:30', title: 'The Ceremony', note: 'Vows & exchange of rings' },
  { id: 'prog_3', time: '19:30', title: 'Dinner & Toasts', note: 'Candlelit celebration' },
  { id: 'prog_4', time: '22:00', title: 'First Dance', note: 'Music until late' },
];

const DEFAULT_PROGRAMME_BIRTHDAY = [
  { id: 'prog_1', time: '19:30', title: 'Champagne Welcome', note: 'Cocktail reception' },
  { id: 'prog_2', time: '20:30', title: 'Candlelight Dinner', note: 'Live music & courses' },
  { id: 'prog_3', time: '22:30', title: 'Cake & Midnight Toast', note: 'Make a wish together' },
];

export const LUXURY_PROFILES = {
  'ruby-hour': { p1: 'Aurelia', p2: 'Sebastian', venue: 'The Hartwell Ballroom', addr: 'Chicago', dress: 'Black tie, in fabrics that catch the candlelight', letterHead: 'Dear family and friends' },
  'lilac-veil': { p1: 'Isabelle', p2: 'Alexandre', venue: 'Château de Tourreau', addr: 'Provence, France', dress: 'Garden Formal', letterHead: 'Written in our hearts' },
  'petal-epoque': { p1: 'Émilie', p2: 'James', venue: 'Château de Villette', addr: 'Condécourt, France', dress: 'Dressed for a beautiful day', letterHead: 'Some moments are made to be shared' },
  'swan-reverie': { p1: 'Charlotte', p2: 'Oliver', venue: 'Villa Balbiano', addr: 'Lake Como, Italy', dress: 'A touch of elegance', letterHead: 'Some things are meant to be.' },
  'lulwa': { p1: 'Noor', p2: 'Adam', venue: 'Jumeirah Al Qasr', addr: 'Dubai, UAE', dress: 'Dress beautifully', letterHead: 'Save the Date' },
  'zahra-royale': { p1: 'Maryam', p2: 'Khalid', venue: 'Qasr Al Sarab', addr: 'Abu Dhabi, UAE', dress: 'Dress beautifully', letterHead: 'You are part of our story', quote: 'Two hearts written for a lifetime.' },
  'carmin': { p1: 'Maria', p2: 'Victor', venue: 'Palazzo Rosso', addr: 'Genoa, Italy', dress: 'In every shade of red', letterHead: 'An evening in red' },
  'laylat-al-omr': { p1: 'Layla', p2: 'Omar', venue: 'Emirates Palace Mandarin Oriental', addr: 'Abu Dhabi, UAE', dress: 'Dress for the occasion', letterHead: 'Written with love', quote: 'With love and gratitude under the stars.' },
  'lotus-palace': { p1: 'Anaya Mehra', p2: 'Kabir Kapoor', venue: 'Rambagh Palace', addr: 'Jaipur, India', dress: 'Traditional Festive Attire', letterHead: 'Save the date' },
  'royal-palace': { p1: 'Ananya', p2: 'Rohan', venue: 'Taj Lake Palace', addr: 'Udaipur, India', dress: 'Royal blue, violet, gold and soft rose', letterHead: 'Together with their families' },
  'arabian-veil': { p1: 'نورة', p2: 'سلطان', venue: 'Al Faisaliah Hotel', addr: 'Riyadh', dress: 'ألوان ليلتنا', letterHead: 'رسالة من القلب' },
  'bordeaux-lace': { p1: 'Charlotte', p2: 'James', venue: 'Villa Médicis', addr: 'Bordeaux', dress: 'Black tie optional, in the shades of wine', letterHead: 'Dear family & friends' },
  'opaline': { p1: 'Maria', p2: 'Victor', venue: 'Grand Pavilion', addr: 'Paris', dress: 'Opal & Pearl Formal', letterHead: 'A card is waiting on the velvet' },
  'starlight-vows': { p1: 'Vivienne', p2: 'Julian', venue: 'Belvedere House', addr: 'New York', dress: 'Black tie, roaring twenties', letterHead: 'A night among the stars' },
  'scarlet-soiree': { p1: 'Meredith', p2: 'Vaughn', venue: 'Hartwell Hall', addr: '14 Legare Street, Charleston', dress: 'Black tie · Scarlet & Velvet', letterHead: 'The letter is opening' },
  'velvet-vows': { p1: 'Emily', p2: 'Jack', venue: 'The Conservatory', addr: 'London', dress: 'Velvet & Ivory', letterHead: 'Dear family & friends' },
  'behind-the-curtain': { p1: 'Evelyn', p2: 'Grayson', venue: 'Hollowell House', addr: 'Seattle, Washington', dress: 'Black tie and a mask, of course', letterHead: 'Dear guests · We have kept a few things to ourselves' },
  'love-simulator': { p1: 'Madison', p2: 'Tyler', venue: 'Magnolia Hill Estate', addr: 'Austin, TX', dress: 'Dress code · Create a guest', letterHead: 'Sul sul, dear guests! That is “hello” in Simlish' },
  'the-show': { p1: 'Mila', p2: 'Leon', venue: 'The Glass Atelier', addr: 'Milan', dress: 'Black tie', letterHead: 'The wedding show' },
  'vows': { p1: 'Maria', p2: 'Victor', venue: 'The Araaki Bet Place', addr: 'Florence', dress: 'Evening elegance in the colours of the night', letterHead: 'With all our love' },
  'lilac-waltz': { p1: 'Savannah', p2: 'Austin', venue: 'The Winter Garden', addr: 'Boston', dress: 'Dress for the Occasion', letterHead: 'To our dearest family and friends,' },
  'candlelight': { p1: 'Evelyn Rose Hartley', p2: 'Turns Thirty', milestone: 'Evelyn Rose Hartley turns thirty. Dinner by candlelight', venue: 'Candlelight Dining Room', addr: 'London', dress: 'Red, wine or black', letterHead: 'Tap the tracing paper to light it' },
  'the-mirror': { p1: 'Isabella', p2: "Isabella's", milestone: "Isabella's Birthday Celebration", venue: 'Villa dei Cipressi', addr: 'Italy', dress: 'Ivory, burgundy and a touch of gold', letterHead: 'You are invited to celebrate' },
  'azure-birthday': { p1: 'Margot Elise Vale', p2: 'is turning Thirty', milestone: 'Margot Elise Vale is turning Thirty', venue: 'Villa Azure', addr: 'Nice, France', dress: 'Every shade of blue', letterHead: 'Join me to celebrate' },
  'mis-xv': { p1: 'Lucía Valentina', p2: 'Mis XV Años', milestone: 'Lucía Valentina Ortega Navarro celebra sus XV años', venue: 'Hacienda Los Rosales', addr: 'Sevilla, España', dress: 'Código de vestimenta · Rosa y Perla', letterHead: 'Una carta para ti' },
  'soiree': { p1: 'Sofia', p2: "Sofia's Birthday", milestone: "Sofia's birthday celebration", venue: 'Palazzo Velluto', addr: 'Rome, Italy', dress: 'Velvet, roses and gold', letterHead: 'Slowly, by candlelight' },
  'christmas-carousel': { to: 'Charlotte', from: 'Emily', headline: 'My dear Charlotte,', letterHead: 'Dearest Charlotte,', body: 'Merry Christmas! May the year ahead bring you laughter, love, and a little wonder.', wish: 'Close your eyes, make a wish, then light the star.' },
  'noel': { to: 'Charlotte', from: 'Emily', headline: 'Merry Christmas', letterHead: 'Merry Christmas', body: 'Wishing you warmth and joy this holiday season.', wish: 'Shake your phone' },
  'through-the-frost': { to: 'Charlotte', from: 'Emily', headline: 'My dear Charlotte,', letterHead: 'Wipe the glass', body: 'May there be a light in your window, something sweet in the oven, and a familiar laugh at your table.', wish: 'Wishing you warmth, laughter and a home full of love.' },
  'christmas-letter-for-mom': { to: 'Mom', from: 'With love', headline: 'Merry Christmas, Mom!', letterHead: 'Merry Christmas, Mom!', body: 'Christmas always brings me back to the little things you do, like saving my favorite ornament for me to hang.', wish: 'Espresso Machine' },
  'christmas-family-album': { to: 'For our family', from: 'Christmas Day', headline: 'The Christmas Album', letterHead: 'A letter to Mom', body: 'I found the little girl in these photographs long before I knew her as my mom. I’d know that laugh anywhere.', wish: 'Brush the frost off a stamp to open a Christmas wish.' },
};

export function getLuxuryCategory(theme) {
  if (!theme) return 'wedding';
  if (theme.event === 'card') return 'card';
  if (theme.event === 'birthday') return 'birthday';
  return 'wedding';
}

export function getLuxuryTemplatesByCategory(category) {
  return OTL_THEMES.filter((t) => getLuxuryCategory(t) === category);
}

export function getTemplateSchema(id) {
  return LUXURY_SCHEMAS[id] || LUXURY_SCHEMAS['ruby-hour'];
}

export function createInitialLuxuryState(themeSlug = 'otl:ruby-hour') {
  const theme = getTheme(themeSlug);
  const id = theme.id || themeSlug.replace(/^otl:/, '');
  const category = getLuxuryCategory(theme);
  const schema = getTemplateSchema(id);
  const mech = schema.mechanics || {};
  const ext = schema.extracted || {};
  const prof = LUXURY_PROFILES[id] || LUXURY_PROFILES['ruby-hour'];
  const defaultTrack = MUSIC_TRACKS[3] || MUSIC_TRACKS[0];

  const programme = (ext.progSample && ext.progSample.length)
    ? ext.progSample.map((p, idx) => ({ id: `prog_${idx + 1}`, time: p.time || '', title: p.title || `Moment ${idx + 1}`, note: p.note || '' }))
    : (category === 'birthday' ? DEFAULT_PROGRAMME_BIRTHDAY : DEFAULT_PROGRAMME_WEDDING).map((x) => ({ ...x }));

  const swatches = (ext.swatches && ext.swatches.length)
    ? ext.swatches.map((s) => ({ hex: s.hex || '#771d34', label: s.label || 'Shade' }))
    : DEFAULT_SWATCHES.map((s) => ({ ...s }));

  const faqs = (ext.faqs && ext.faqs.length)
    ? ext.faqs.map((f, i) => ({ id: `faq_${i + 1}`, title: f.title, text: f.text }))
    : [
        { id: 'faq_1', title: 'Gifts & Wishing Well', text: 'Your presence is the greatest gift. Should you wish to honour us, a wishing well will be available.' },
        { id: 'faq_2', title: 'Arrival & Timing', text: 'Doors open thirty minutes prior to the ceremony.' },
      ];

  return {
    mode: 'luxury',
    themeSlug: theme.slug || `otl:${id}`,
    templateId: id,
    category,
    lang: schema.lang || 'en',
    dir: schema.dir || 'ltr',
    collapsed: {},
    dirty: {
      intro: false,
      names: false,
      forGuest: false,
      hud: false,
      letter: false,
      date: false,
      programme: false,
      venue: false,
      dress: false,
      swatches: false,
      backstage: false,
      detailsFaq: false,
      rsvp: false,
      photos: false,
      cardExtras: false,
      stamps: false,
      treeGifts: false,
      momGifts: false,
      frostPoem: false,
      noelCard: false,
      music: false,
    },

    intro: {
      cueText: mech.introCue || 'Tap to unveil',
      skipOpeningInLive: true,
    },

    forGuest: '',
    hero: {
      primaryName: prof.p1 || prof.to || '',
      secondaryName: prof.p2 || prof.from || '',
      displayOrder: 'a',
      monogram: (prof.p1 && prof.p2 && category === 'wedding') ? `${prof.p1[0]} & ${prof.p2[0]}` : '',
      eyebrow: category === 'card' ? 'Personal Keepsake' : (category === 'birthday' ? 'You Are Invited' : 'Together with their families'),
      subtitle: prof.body || (category === 'birthday' ? 'Join us for a joyful evening' : 'We are getting married'),
      milestoneHeadline: prof.milestone || '',
      namesStyle: { font: '', bold: false, italic: false, color: '' },
    },

    letter: {
      heading: prof.letterHead || 'Dear family and friends',
      body: ext.letterSample || prof.body || 'We have waited for this evening and cannot wait to celebrate together.',
      signature: category === 'card' ? (prof.from || 'With love') : (prof.p2 && category === 'wedding' ? `${prof.p1} & ${prof.p2}` : prof.p1 || ''),
      promiseQuote: prof.quote || 'Forever begins with you.',
    },

    scheduleDate: {
      mainDate: '',
      mainTime: '18:00',
      dateLabel: '',
      showCountdown: true,
      showCalendar: category !== 'card',
      scratchCue: mech.hasScratch ? 'Brush petals or cards away to reveal the date' : '',
    },

    programme,

    venue: {
      name: ext.venueName || prof.venue || '',
      address: ext.venueAddress || prof.addr || '',
      mapsLink: '',
      arrivalNote: 'Valet and directions available on the evening map.',
    },

    dress: {
      heading: ext.dressHeading || prof.dress || 'Black Tie',
      note: 'Dress in celebration of our evening colour palette.',
      swatches,
    },

    photos: {
      portraitSrc: '',
      venueSrc: '',
    },

    detailsFaq: faqs,

    rsvp: {
      enabled: Boolean(mech.hasRsvp),
      heading: ext.h2List?.find((h) => /join|there|come|seat|asistencia|تشاركوننا|agreement/i.test(h)) || 'Will you join us?',
      deadlineText: 'Kindly confirm before the RSVP date',
      allowPlusOne: true,
      allowDietary: true,
      allowSong: true,
      thanksMessage: 'Thank you! We are thrilled to celebrate with you.',
    },

    // Template-specific unique scene payloads
    hudMeters: [
      { label: 'Love', val: 100 },
      { label: 'Fun', val: 96 },
      { label: 'Social', val: 92 },
      { label: 'Excitement', val: 100 },
    ],

    backstage: {
      badge: `${prof.p1 || 'Mila'} & ${prof.p2 || 'Leon'} · 11 · 09 · 27`,
      giftsNote: 'Your presence is the most precious gift.',
      adultsOnly: 'We adore little ones, yet this night is for grown-ups.',
      noPhones: 'Unplugged runway ceremony — photographers will share every frame.',
      producerPhone: '+1 000 000 0000',
    },

    cardExtras: {
      headline: prof.headline || prof.p1 || 'Merry Christmas',
      recipient: prof.to || 'Charlotte',
      sender: prof.from || 'Emily',
      wishPrompt: prof.wish || 'Close your eyes, make a wish, then light the star.',
    },

    stamps: [
      { year: '1952', title: 'Ginger stars', note: 'Baking spiced cookies in a warm kitchen.' },
      { year: '1971', title: 'The winter train', note: 'Snow-dusted windows through the pines.' },
      { year: '1984', title: 'Before the curtain', note: 'Backstage laughter before the winter concert.' },
    ],
    treeGifts: [
      { title: 'Gingerbread tin', note: 'Fresh gingerbread tied in velvet ribbon.' },
      { title: 'Train tickets', note: 'A scenic winter getaway for two.' },
      { title: 'Concert tickets', note: 'Front-row seats for a candlelit evening.' },
    ],

    momGifts: {
      locketScript: 'I love you, Mom.',
      noteTitle: 'A Little Note',
      noteBody: 'Thank you for every warm cup, gentle word, and holiday magic.',
      certTitle: 'Espresso Machine · Gift Certificate',
      voucherCode: 'XMAS-MOM-2027',
      lastTitle: 'For Mom · Open me last',
      lastBody: 'I’m coming home for Christmas with a hug waiting at the door.',
    },

    frostPoem: {
      greeting: 'My dear Charlotte,',
      line1: 'May there be a light in your window, something sweet in the oven,',
      line2: 'and a familiar laugh at your table.',
      signaturePrefix: 'With all my love,',
      bottomWish: 'Wishing you warmth, laughter and a home full of love.',
    },

    noelCard: {
      title: 'Merry Christmas',
      shakeCue: 'Shake your phone',
      to: 'Charlotte',
      wish: 'Wishing you a glowing winter full of wonder.',
      from: 'Emily',
      replayCue: 'Watch again',
    },

    music: {
      useOriginal: true,
      trackId: defaultTrack.id,
      title: 'Design Original Score',
      artist: 'Curated Studio Audio',
      customSrc: '',
      enabled: true,
    },

    og: {
      title: '',
      description: '',
      source: 'cover',
      dataUrl: '',
      defaultSrc: schema.coverLocal || theme.coverLocal || '/invite/otl/covers/ruby-hour.jpg',
    },
  };
}

function makeSceneCard(numLabel, sceneKey, scrollSel, title, sub, bodyHtml, isCollapsed) {
  return `
    <article class="card ${isCollapsed ? 'collapsed' : ''}" data-sec-key="${sceneKey}">
      <div class="card-head-wrap">
        <button type="button" class="card-head" data-toggle-sec="${sceneKey}" aria-expanded="${!isCollapsed}">
          <span class="card-head-left">
            <span class="sec-num lux-num">${esc(numLabel)}</span>
            <span>
              <div class="sec-title">${esc(title)}</div>
              ${sub ? `<div class="sec-sub">${esc(sub)}</div>` : ''}
            </span>
          </span>
          <svg class="chev" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </button>
        ${scrollSel ? `<button type="button" class="scene-jump-btn" data-jump-scene="${esc(scrollSel)}" title="Scroll live phone preview to this scene">View ↗</button>` : ''}
      </div>
      <div class="card-body">${bodyHtml}</div>
    </article>
  `;
}

export function renderLuxuryFormSections(root, lux, callbacks) {
  const id = lux.templateId;
  const theme = getTheme(lux.themeSlug);
  const schema = getTemplateSchema(id);
  const mech = schema.mechanics || {};
  const isCard = lux.category === 'card';
  const isBirthday = lux.category === 'birthday';
  const isWedding = lux.category === 'wedding';
  const dirAttr = lux.dir === 'rtl' ? ' dir="rtl"' : '';

  const catCount = {
    wedding: getLuxuryTemplatesByCategory('wedding').length,
    birthday: getLuxuryTemplatesByCategory('birthday').length,
    card: getLuxuryTemplatesByCategory('card').length,
  };

  const categoryBarHtml = `
    <div class="luxury-bar" role="tablist" aria-label="Luxury category">
      <button type="button" class="type-btn lux-cat-btn ${isWedding ? 'active' : ''}" data-lux-cat="wedding" role="tab" aria-selected="${isWedding}">
        <span class="type-emo">💍</span><span class="type-lbl">Weddings (${catCount.wedding})</span>
      </button>
      <button type="button" class="type-btn lux-cat-btn ${isBirthday ? 'active' : ''}" data-lux-cat="birthday" role="tab" aria-selected="${isBirthday}">
        <span class="type-emo">🥂</span><span class="type-lbl">Birthdays (${catCount.birthday})</span>
      </button>
      <button type="button" class="type-btn lux-cat-btn ${isCard ? 'active' : ''}" data-lux-cat="card" role="tab" aria-selected="${isCard}">
        <span class="type-emo">🎁</span><span class="type-lbl">Greeting Cards (${catCount.card})</span>
      </button>
    </div>
    <div class="luxury-banner">
      <img class="luxury-banner-thumb" src="${esc(schema.coverLocal || theme.coverLocal || '')}" alt="${esc(schema.name)}" loading="lazy" />
      <div class="luxury-banner-meta">
        <div class="luxury-banner-kicker">CUSTOM EDITOR · ${esc(schema.name.toUpperCase())} ${lux.lang !== 'en' ? `· ${lux.lang.toUpperCase()}` : ''}</div>
        <div class="luxury-banner-mood">${esc(schema.tagline || theme.mood?.en || '')}</div>
        ${schema.badges?.length ? `<div class="luxury-badges">${schema.badges.map((b) => `<span class="lux-badge">${esc(b)}</span>`).join('')}</div>` : ''}
      </div>
    </div>
  `;

  const scenes = [];
  let seq = 0;
  const nextNum = () => String(seq++).padStart(2, '0');

  // --- GREETING CARD BESPOKE EDITORS (tailored 1-to-1 per card template) ---
  if (mech.isCardNoel) {
    scenes.push({
      num: '01',
      key: 'noelCard',
      scroll: '#intro,.intro',
      title: 'Snow Globe & Shake Intro',
      sub: 'Front greeting and interactive shake prompt inside Noël snow globe.',
      html: `
        <div class="field">
          <label class="lbl" for="noelTitle">Globe Greeting Title</label>
          <input id="noelTitle" class="inp" data-lux-bind="noelCard.title" data-lux-dirty="noelCard" value="${esc(lux.noelCard.title)}" />
        </div>
        <div class="field-row">
          <div class="field">
            <label class="lbl" for="noelShake">Shake Cue</label>
            <input id="noelShake" class="inp" data-lux-bind="noelCard.shakeCue" data-lux-dirty="noelCard" value="${esc(lux.noelCard.shakeCue)}" />
          </div>
          <div class="field">
            <label class="lbl" for="noelReplay">Replay Button Label</label>
            <input id="noelReplay" class="inp" data-lux-bind="noelCard.replayCue" data-lux-dirty="noelCard" value="${esc(lux.noelCard.replayCue)}" />
          </div>
        </div>
      `,
    });
    scenes.push({
      num: '02',
      key: 'noelBody',
      scroll: '#card,.card',
      title: 'Holiday Keepsake Card (To / Wish / From)',
      sub: 'Revealed inside the snow globe.',
      html: `
        <div class="field-row">
          <div class="field">
            <label class="lbl" for="luxCardTo">To (Recipient)</label>
            <input id="luxCardTo" class="inp" data-lux-bind="noelCard.to" data-lux-dirty="noelCard" value="${esc(lux.noelCard.to)}" />
          </div>
          <div class="field">
            <label class="lbl" for="luxCardFrom">From (Sender)</label>
            <input id="luxCardFrom" class="inp" data-lux-bind="noelCard.from" data-lux-dirty="noelCard" value="${esc(lux.noelCard.from)}" />
          </div>
        </div>
        <div class="field">
          <label class="lbl" for="noelWish">Holiday Wish Message</label>
          <textarea id="noelWish" class="ta" rows="3" data-lux-bind="noelCard.wish" data-lux-dirty="noelCard">${esc(lux.noelCard.wish)}</textarea>
        </div>
      `,
    });
  } else if (mech.isCardFrost) {
    scenes.push({
      num: '01',
      key: 'frostGlass',
      scroll: '#glass,.glass',
      title: 'Frosted Windowpane Cue & Salutation',
      sub: 'Guests wipe away condensation to read your winter poem.',
      html: `
        <div class="field">
          <label class="lbl" for="luxIntroCue">Window Wipe Prompt</label>
          <input id="luxIntroCue" class="inp" data-lux-bind="intro.cueText" data-lux-dirty="intro" value="${esc(lux.intro.cueText)}" />
        </div>
        <div class="field-row">
          <div class="field">
            <label class="lbl" for="frostGreet">Salutation ("My dear Charlotte,")</label>
            <input id="frostGreet" class="inp" data-lux-bind="frostPoem.greeting" data-lux-dirty="frostPoem" value="${esc(lux.frostPoem.greeting)}" />
          </div>
          <div class="field">
            <label class="lbl" for="luxCardTo">Signed By ("Emily")</label>
            <input id="luxCardTo" class="inp" data-lux-bind="cardExtras.sender" data-lux-dirty="frostPoem" value="${esc(lux.cardExtras.sender)}" />
          </div>
        </div>
      `,
    });
    scenes.push({
      num: '02',
      key: 'frostPoem',
      scroll: '#underGlass,.poem',
      title: 'Winter Poem Stanza & Revealed Blessing',
      sub: 'Text displayed beneath the frosted glass.',
      html: `
        <div class="field">
          <label class="lbl" for="frostL1">Verse Line 1</label>
          <input id="frostL1" class="inp" data-lux-bind="frostPoem.line1" data-lux-dirty="frostPoem" value="${esc(lux.frostPoem.line1)}" />
        </div>
        <div class="field">
          <label class="lbl" for="frostL2">Verse Line 2</label>
          <input id="frostL2" class="inp" data-lux-bind="frostPoem.line2" data-lux-dirty="frostPoem" value="${esc(lux.frostPoem.line2)}" />
        </div>
        <div class="field">
          <label class="lbl" for="frostBottom">Revealed Closing Wish</label>
          <textarea id="frostBottom" class="ta" rows="2" data-lux-bind="frostPoem.bottomWish" data-lux-dirty="frostPoem">${esc(lux.frostPoem.bottomWish)}</textarea>
        </div>
      `,
    });
  } else if (mech.isCardMom) {
    scenes.push({
      num: '01',
      key: 'momCover',
      scroll: '.cover,#opening',
      title: 'Snow Globe Cover & Breath Cue',
      sub: 'Blow away the snow to enter Mom’s keepsake card.',
      html: `
        <div class="field">
          <label class="lbl" for="luxCardHead">Cover Headline</label>
          <input id="luxCardHead" class="inp" data-lux-bind="cardExtras.headline" data-lux-dirty="cardExtras" value="${esc(lux.cardExtras.headline)}" />
        </div>
        <div class="field">
          <label class="lbl" for="luxIntroCue">Snow Reveal Prompt</label>
          <input id="luxIntroCue" class="inp" data-lux-bind="intro.cueText" data-lux-dirty="intro" value="${esc(lux.intro.cueText)}" />
        </div>
      `,
    });
    scenes.push({
      num: '02',
      key: 'momLocket',
      scroll: '#keepsake',
      title: 'Heart Locket Portrait & Letter',
      sub: 'Upload a keepsake portrait and edit Mom’s personal letter.',
      html: `
        <div class="lux-photo-slot" style="margin-bottom:10px;">
          <div class="lux-photo-lbl">Heart Locket Portrait Photo</div>
          <div class="lux-photo-row">
            ${lux.photos.portraitSrc ? `<img src="${lux.photos.portraitSrc}" alt="Locket portrait" class="lux-thumb" />` : '<div class="lux-thumb empty">Default</div>'}
            <label class="btn-soft" style="cursor:pointer;"><span>${lux.photos.portraitSrc ? 'Replace' : 'Upload portrait'}</span><input type="file" accept="image/*" id="inpLuxPortrait" hidden /></label>
          </div>
        </div>
        <div class="field">
          <label class="lbl" for="momLocketCap">Locket Script Caption</label>
          <input id="momLocketCap" class="inp" data-lux-bind="momGifts.locketScript" data-lux-dirty="momGifts" value="${esc(lux.momGifts.locketScript)}" />
        </div>
        <div class="field">
          <label class="lbl" for="luxLetBody">Christmas Letter to Mom</label>
          <textarea id="luxLetBody" class="ta" rows="3" data-lux-bind="letter.body" data-lux-dirty="letter">${esc(lux.letter.body)}</textarea>
        </div>
      `,
    });
    scenes.push({
      num: '03',
      key: 'momGifts',
      scroll: '#gifts',
      title: 'Three Gifts Under the Tree & Certificate',
      sub: 'Customize the Little Note, Espresso Voucher & Open-me-last surprise.',
      html: `
        <div class="field-row">
          <div class="field"><label class="lbl" for="momNoteT">Gift 1 Title</label><input id="momNoteT" class="inp" data-lux-bind="momGifts.noteTitle" data-lux-dirty="momGifts" value="${esc(lux.momGifts.noteTitle)}" /></div>
          <div class="field"><label class="lbl" for="momCode">Voucher Code</label><input id="momCode" class="inp" data-lux-bind="momGifts.voucherCode" data-lux-dirty="momGifts" value="${esc(lux.momGifts.voucherCode)}" /></div>
        </div>
        <div class="field"><label class="lbl" for="momCertT">Gift 2 Surprise Headline</label><input id="momCertT" class="inp" data-lux-bind="momGifts.certTitle" data-lux-dirty="momGifts" value="${esc(lux.momGifts.certTitle)}" /></div>
        <div class="field"><label class="lbl" for="momLastB">Open-Me-Last Final Surprise</label><textarea id="momLastB" class="ta" rows="2" data-lux-bind="momGifts.lastBody" data-lux-dirty="momGifts">${esc(lux.momGifts.lastBody)}</textarea></div>
      `,
    });
  } else if (mech.isCardAlbum) {
    scenes.push({
      num: '01',
      key: 'albumCover',
      scroll: '#cover',
      title: 'Wrapped Family Parcel & Tag',
      sub: 'Front gift tag, ribbon action & parcel dedication.',
      html: `
        <div class="field">
          <label class="lbl" for="luxCardHead">Album Cover Title</label>
          <input id="luxCardHead" class="inp" data-lux-bind="cardExtras.headline" data-lux-dirty="cardExtras" value="${esc(lux.cardExtras.headline)}" />
        </div>
        <div class="field-row">
          <div class="field"><label class="lbl" for="luxCardTo">Gift Tag Recipient</label><input id="luxCardTo" class="inp" data-lux-bind="cardExtras.recipient" data-lux-dirty="cardExtras" value="${esc(lux.cardExtras.recipient)}" /></div>
          <div class="field"><label class="lbl" for="luxCardFrom">Handwritten Dedication</label><input id="luxCardFrom" class="inp" data-lux-bind="cardExtras.sender" data-lux-dirty="cardExtras" value="${esc(lux.cardExtras.sender)}" /></div>
        </div>
      `,
    });
    scenes.push({
      num: '02',
      key: 'albumStamps',
      scroll: '#album',
      title: 'Christmas Post · 3 Scratch-Off Stamps',
      sub: 'Edit the 1952, 1971 & 1984 frosted family postmark stamps.',
      html: lux.stamps.map((st, idx) => `
        <div class="fn-row">
          <div class="lux-prog-grid">
            <input class="inp" data-stamp-field="year" data-stamp-idx="${idx}" value="${esc(st.year)}" placeholder="Year" />
            <input class="inp" data-stamp-field="title" data-stamp-idx="${idx}" value="${esc(st.title)}" placeholder="Stamp title" />
            <span></span>
          </div>
          <input class="inp lux-prog-note" data-stamp-field="note" data-stamp-idx="${idx}" value="${esc(st.note)}" placeholder="Memory caption..." />
        </div>
      `).join(''),
    });
    scenes.push({
      num: '03',
      key: 'albumTree',
      scroll: '#tree',
      title: 'Under the Christmas Tree (3 Parcels)',
      sub: 'Customize the 3 interactive gift parcels.',
      html: lux.treeGifts.map((g, idx) => `
        <div class="fn-row">
          <input class="inp" data-tree-field="title" data-tree-idx="${idx}" value="${esc(g.title)}" placeholder="Parcel label" />
          <input class="inp lux-prog-note" data-tree-field="note" data-tree-idx="${idx}" value="${esc(g.note)}" placeholder="Unwrapped message..." />
        </div>
      `).join(''),
    });
    scenes.push({
      num: '04',
      key: 'albumLast',
      scroll: '#last-letter',
      title: 'One Last Folding Letter & Portrait',
      sub: 'Final wax-sealed letter at the end of the album.',
      html: `
        <div class="field"><label class="lbl" for="luxLetHead">Letter Salutation</label><input id="luxLetHead" class="inp" data-lux-bind="letter.heading" data-lux-dirty="letter" value="${esc(lux.letter.heading)}" /></div>
        <div class="field"><label class="lbl" for="luxLetBody">Final Note</label><textarea id="luxLetBody" class="ta" rows="3" data-lux-bind="letter.body" data-lux-dirty="letter">${esc(lux.letter.body)}</textarea></div>
      `,
    });
  } else if (mech.isCardCarousel) {
    scenes.push({
      num: '01',
      key: 'carouselIntro',
      scroll: '.theatre,#greeting',
      title: 'Music Box Ribbon Opening',
      sub: 'Ribbon prompt & carousel opening inscription.',
      html: `
        <div class="field"><label class="lbl" for="luxCardHead">Opening Salutation</label><input id="luxCardHead" class="inp" data-lux-bind="cardExtras.headline" data-lux-dirty="cardExtras" value="${esc(lux.cardExtras.headline)}" /></div>
        <div class="field-row">
          <div class="field"><label class="lbl" for="luxIntroCue">Ribbon Action Label</label><input id="luxIntroCue" class="inp" data-lux-bind="intro.cueText" data-lux-dirty="intro" value="${esc(lux.intro.cueText)}" /></div>
          <div class="field"><label class="lbl" for="luxSub">Carousel Subtitle</label><input id="luxSub" class="inp" data-lux-bind="hero.subtitle" data-lux-dirty="cardExtras" value="${esc(lux.hero.subtitle)}" /></div>
        </div>
      `,
    });
    scenes.push({
      num: '02',
      key: 'carouselLetter',
      scroll: '#letter',
      title: 'Keepsake Portrait & Personal Letter',
      sub: 'Upload a portrait & customize the signed card paper.',
      html: `
        <div class="lux-photo-slot" style="margin-bottom:10px;">
          <div class="lux-photo-lbl">Portrait Photograph Slot</div>
          <div class="lux-photo-row">
            ${lux.photos.portraitSrc ? `<img src="${lux.photos.portraitSrc}" alt="Card portrait" class="lux-thumb" />` : '<div class="lux-thumb empty">Default</div>'}
            <label class="btn-soft" style="cursor:pointer;"><span>${lux.photos.portraitSrc ? 'Replace' : 'Upload portrait'}</span><input type="file" accept="image/*" id="inpLuxPortrait" hidden /></label>
          </div>
        </div>
        <div class="field-row">
          <div class="field"><label class="lbl" for="luxCardTo">Recipient ("To")</label><input id="luxCardTo" class="inp" data-lux-bind="cardExtras.recipient" data-lux-dirty="cardExtras" value="${esc(lux.cardExtras.recipient)}" /></div>
          <div class="field"><label class="lbl" for="luxCardFrom">Signed By ("From")</label><input id="luxCardFrom" class="inp" data-lux-bind="cardExtras.sender" data-lux-dirty="cardExtras" value="${esc(lux.cardExtras.sender)}" /></div>
        </div>
        <div class="field"><label class="lbl" for="luxLetBody">Letter Body</label><textarea id="luxLetBody" class="ta" rows="3" data-lux-bind="letter.body" data-lux-dirty="letter">${esc(lux.letter.body)}</textarea></div>
      `,
    });
    scenes.push({
      num: '03',
      key: 'carouselWish',
      scroll: '#wish',
      title: 'Cut-Glass Wishing Star Finale',
      sub: 'Interactive wish message before lighting the star.',
      html: `
        <div class="field"><label class="lbl" for="luxWishPrompt">Wishing Star Message</label><input id="luxWishPrompt" class="inp" data-lux-bind="cardExtras.wishPrompt" data-lux-dirty="cardExtras" value="${esc(lux.cardExtras.wishPrompt)}" /></div>
      `,
    });
  } else {
    // --- LUXURY WEDDING & BIRTHDAY SCENE-BY-SCENE CUSTOM EDITORS ---
    // Scene 0: Opening Gate / Curtain / Blow / Scratch / ForGuest (only if template has intro or forGuest)
    if (mech.hasIntro || mech.hasForGuest) {
      const introTitle = mech.hasBlow
        ? 'Glitter / Starlight Blow Opening'
        : (id === 'behind-the-curtain'
          ? 'Key & Door Opening'
          : (id === 'carmin'
            ? 'Velvet Theatre Curtain'
            : (id === 'love-simulator' ? 'Plumbob Crystal Loading Gate' : 'Opening Envelope / Film Gate')));
      scenes.push({
        num: nextNum(),
        key: 'intro',
        scroll: '#intro,#cover,.cover,.intro',
        title: introTitle,
        sub: `Template interactive prompt: “${mech.introCue}”`,
        html: `
          <div class="field">
            <label class="lbl" for="luxIntroCue">Opening Cue / Button Prompt</label>
            <input id="luxIntroCue" class="inp"${dirAttr} data-lux-bind="intro.cueText" data-lux-dirty="intro" value="${esc(lux.intro.cueText)}" />
          </div>
          ${mech.hasForGuest ? `
            <div class="field">
              <label class="lbl" for="luxGuest">Personalized Guest Name on Envelope <span class="opt">optional</span></label>
              <input id="luxGuest" class="inp"${dirAttr} data-lux-bind="forGuest" data-lux-dirty="forGuest" value="${esc(lux.forGuest)}" placeholder="e.g. For Sophia / Dear Aunt Maya" />
            </div>
          ` : ''}
          <div class="tog-row">
            <div><div class="tog-title">Auto-open past gate in Live edit</div><div class="tog-sub">Play preview still demonstrates the full guest opening animation.</div></div>
            <label class="switch"><input type="checkbox" data-lux-bool="intro.skipOpeningInLive" ${lux.intro.skipOpeningInLive ? 'checked' : ''} /><span class="slider"></span></label>
          </div>
        `,
      });
    }

    // Scene 1: Hero Couple / Celebrant
    if (isWedding) {
      const aFirst = lux.hero.displayOrder !== 'b';
      const firstVal = aFirst ? lux.hero.primaryName : lux.hero.secondaryName;
      const secondVal = aFirst ? lux.hero.secondaryName : lux.hero.primaryName;
      scenes.push({
        num: nextNum(),
        key: 'names',
        scroll: 'h1,.hero,.first',
        title: `Hero Headline (${lux.hero.primaryName || 'Partner 1'} & ${lux.hero.secondaryName || 'Partner 2'})`,
        sub: 'Updates hero typography, seal monogram & envelope signature.',
        html: `
          <div class="field">
            <span class="lbl">Names order</span>
            <div class="seg full">
              <button type="button" class="seg-btn ${aFirst ? 'active' : ''}" data-lux-order="a">Partner 1 first</button>
              <button type="button" class="seg-btn ${!aFirst ? 'active' : ''}" data-lux-order="b">Partner 2 first</button>
            </div>
          </div>
          <div class="field-row">
            <div class="field"><label class="lbl" for="luxP1">Partner 1</label><input id="luxP1" class="inp"${dirAttr} data-lux-bind="${aFirst ? 'hero.primaryName' : 'hero.secondaryName'}" data-lux-dirty="names" value="${esc(firstVal)}" /></div>
            <div class="field"><label class="lbl" for="luxP2">Partner 2</label><input id="luxP2" class="inp"${dirAttr} data-lux-bind="${aFirst ? 'hero.secondaryName' : 'hero.primaryName'}" data-lux-dirty="names" value="${esc(secondVal)}" /></div>
          </div>
          <div class="field-row">
            <div class="field"><label class="lbl" for="luxMono">Seal Monogram</label><input id="luxMono" class="inp" data-lux-bind="hero.monogram" data-lux-dirty="names" value="${esc(lux.hero.monogram)}" /></div>
            <div class="field"><label class="lbl" for="luxEyebrow">Line Above Names</label><input id="luxEyebrow" class="inp"${dirAttr} data-lux-bind="hero.eyebrow" data-lux-dirty="names" value="${esc(lux.hero.eyebrow)}" /></div>
          </div>
          <div class="font-bar">
            <button type="button" class="btn-soft" data-lux-font><span class="aa">Aa</span> Font &amp; colour</button>
            <button type="button" class="btn-fmt bold ${lux.hero.namesStyle.bold ? 'active' : ''}" data-lux-fmt="bold">B</button>
            <button type="button" class="btn-fmt italic ${lux.hero.namesStyle.italic ? 'active' : ''}" data-lux-fmt="italic">I</button>
          </div>
        `,
      });
    } else {
      scenes.push({
        num: nextNum(),
        key: 'names',
        scroll: 'h1,.hero,.first',
        title: `Birthday Star (${lux.hero.primaryName || 'Celebrant'})`,
        sub: 'Updates main celebration title and typography.',
        html: `
          <div class="field"><label class="lbl" for="luxP1">Honoree Name</label><input id="luxP1" class="inp" data-lux-bind="hero.primaryName" data-lux-dirty="names" value="${esc(lux.hero.primaryName)}" /></div>
          <div class="field"><label class="lbl" for="luxMile">Milestone Headline</label><input id="luxMile" class="inp" data-lux-bind="hero.milestoneHeadline" data-lux-dirty="names" value="${esc(lux.hero.milestoneHeadline)}" /></div>
          <div class="font-bar">
            <button type="button" class="btn-soft" data-lux-font><span class="aa">Aa</span> Font &amp; colour</button>
            <button type="button" class="btn-fmt bold ${lux.hero.namesStyle.bold ? 'active' : ''}" data-lux-fmt="bold">B</button>
            <button type="button" class="btn-fmt italic ${lux.hero.namesStyle.italic ? 'active' : ''}" data-lux-fmt="italic">I</button>
          </div>
        `,
      });
    }

    // Love Simulator exclusive Scene: Couple Status HUD Bars
    if (mech.hasSimHud) {
      scenes.push({
        num: nextNum(),
        key: 'hud',
        scroll: '#hud,#status',
        title: 'Sim Mood HUD Status Meters',
        sub: 'Interactive Relationship / Fun / Social / Excitement bars in Love Simulator.',
        html: lux.hudMeters.map((m, idx) => `
          <div class="field-row">
            <div class="field"><label class="lbl">Meter Label</label><input class="inp" data-hud-field="label" data-hud-idx="${idx}" value="${esc(m.label)}" /></div>
            <div class="field"><label class="lbl">Level (0–100)</label><input type="number" min="0" max="100" class="inp" data-hud-field="val" data-hud-idx="${idx}" value="${esc(m.val)}" /></div>
          </div>
        `).join(''),
      });
    }

    // Letter / Vellum / Tracing Paper / Envelope Scene
    if (mech.hasLetter) {
      const letTitle = id === 'starlight-vows' ? 'Lift the Vellum Letter'
        : (id === 'candlelight' ? 'Tracing Paper Candle Letter'
          : (id === 'velvet-vows' ? 'Velvet Jewel Box Letter'
            : (id === 'love-simulator' ? 'Sul Sul Welcome Note'
              : (id === 'behind-the-curtain' ? 'Velvet Curtain Secret Note' : 'Personal Envelope Letter'))));
      scenes.push({
        num: nextNum(),
        key: 'letter',
        scroll: '#letter,#envsec,#carta,#note,#promise',
        title: letTitle,
        sub: `Template salutation: “${lux.letter.heading.slice(0, 42)}”`,
        html: `
          <div class="field"><label class="lbl" for="luxLetHead">Letter Salutation</label><input id="luxLetHead" class="inp"${dirAttr} data-lux-bind="letter.heading" data-lux-dirty="letter" value="${esc(lux.letter.heading)}" /></div>
          <div class="field"><label class="lbl" for="luxLetBody">Letter Message Body</label><textarea id="luxLetBody" class="ta" rows="4"${dirAttr} data-lux-bind="letter.body" data-lux-dirty="letter">${esc(lux.letter.body)}</textarea></div>
          <div class="field-row">
            <div class="field"><label class="lbl" for="luxLetSig">Signature</label><input id="luxLetSig" class="inp"${dirAttr} data-lux-bind="letter.signature" data-lux-dirty="letter" value="${esc(lux.letter.signature)}" /></div>
            ${schema.extracted.h2List?.some((h) => /promise|blessing/i.test(h)) ? `<div class="field"><label class="lbl" for="luxQuote">Blessing Quote</label><input id="luxQuote" class="inp"${dirAttr} data-lux-bind="letter.promiseQuote" data-lux-dirty="letter" value="${esc(lux.letter.promiseQuote)}" /></div>` : ''}
          </div>
        `,
      });
    }

    // Date / Scratch / Unfold / Countdown Scene
    if (mech.hasDate) {
      const dateTitle = mech.hasScratch
        ? 'Scratch Reveal & Date Card'
        : (id === 'candlelight' ? 'Untie the Bow Date & Countdown'
          : (id === 'starlight-vows' ? 'Pull-Tab Case Date & Midnight Timer'
            : (id === 'behind-the-curtain' ? 'Twenty-Eight Shades Calendar' : 'Date Reveal & Calendar')));
      scenes.push({
        num: nextNum(),
        key: 'date',
        scroll: '#date,#sealDate,#calendar,#scratchWrap',
        title: dateTitle,
        sub: mech.hasCountdown ? 'Syncs date display, calendar export & live countdown clock.' : 'Syncs date display & Google Calendar button.',
        html: `
          <div class="field-row">
            <div class="field"><label class="lbl" for="luxDate">Event Date <span class="req">*</span></label><input id="luxDate" type="date" class="inp" data-lux-bind="scheduleDate.mainDate" data-lux-dirty="date" value="${esc(lux.scheduleDate.mainDate)}" /></div>
            <div class="field"><label class="lbl" for="luxTime">Start Time</label><input id="luxTime" type="time" class="inp" data-lux-bind="scheduleDate.mainTime" data-lux-dirty="date" value="${esc(lux.scheduleDate.mainTime)}" /></div>
          </div>
          <div class="field"><label class="lbl" for="luxDateLbl">Custom Formatted Date Override</label><input id="luxDateLbl" class="inp"${dirAttr} data-lux-bind="scheduleDate.dateLabel" data-lux-dirty="date" value="${esc(lux.scheduleDate.dateLabel)}" placeholder="e.g. Saturday, 12 June 2027 · 18:00" /></div>
          ${mech.hasScratch ? `<div class="field"><label class="lbl" for="luxScratchCue">Scratch Instructions Cue</label><input id="luxScratchCue" class="inp"${dirAttr} data-lux-bind="scheduleDate.scratchCue" data-lux-dirty="date" value="${esc(lux.scheduleDate.scratchCue)}" /></div>` : ''}
          ${mech.hasCountdown ? `<div class="tog-row"><div><div class="tog-title">Show Live Countdown Timer</div></div><label class="switch"><input type="checkbox" data-lux-bool="scheduleDate.showCountdown" ${lux.scheduleDate.showCountdown ? 'checked' : ''} /><span class="slider"></span></label></div>` : ''}
          <div class="tog-row"><div><div class="tog-title">Show Add to Google Calendar</div></div><label class="switch"><input type="checkbox" data-lux-bool="scheduleDate.showCalendar" ${lux.scheduleDate.showCalendar ? 'checked' : ''} /><span class="slider"></span></label></div>
        `,
      });
    }

    // Programme / Dance Card / Lineup Scene (ONLY when template has programme)
    if (mech.hasPlan) {
      const planTitle = mech.hasFan
        ? 'Fan Programme Leaves'
        : (mech.hasDanceCard
          ? 'Paper Theatre 4-Act Dance Card'
          : (id === 'the-show' ? 'The Fashion Lineup Schedule'
            : (id === 'behind-the-curtain' ? 'In Five Acts Evening Timeline'
              : (id === 'love-simulator' ? 'Social Party Plan Goals' : 'Evening Programme / Schedule'))));
      scenes.push({
        num: nextNum(),
        key: 'programme',
        scroll: '#programme,#eve,#evening,#dance-card,[data-block="plan"]',
        title: planTitle,
        sub: `Customize times & moments shown in ${schema.name}.`,
        html: `
          <div class="fn-list">
            ${lux.programme.map((item, idx) => `
              <div class="fn-row">
                <div class="lux-prog-grid">
                  <input class="inp" data-prog-field="time" data-prog-idx="${idx}" value="${esc(item.time)}" placeholder="18:00" />
                  <input class="inp"${dirAttr} data-prog-field="title" data-prog-idx="${idx}" value="${esc(item.title)}" placeholder="Milestone" />
                  <button type="button" class="btn-icon danger" data-lux-del-prog="${idx}" aria-label="Remove milestone">✕</button>
                </div>
                <input class="inp lux-prog-note"${dirAttr} data-prog-field="note" data-prog-idx="${idx}" value="${esc(item.note)}" placeholder="Description..." />
              </div>
            `).join('')}
          </div>
          <button type="button" class="btn-soft full" id="btnLuxAddProg">+ Add programme moment</button>
        `,
      });
    }

    // Venue & Interactive Map Scene
    if (mech.hasVenue) {
      scenes.push({
        num: nextNum(),
        key: 'venue',
        scroll: '#venue,#location,#spot,[data-block="venue"]',
        title: `Venue & Route (${lux.venue.name || 'Location'})`,
        sub: 'Updates estate name, street address, Google Maps pin & Route button.',
        html: `
          <div class="field"><label class="lbl" for="luxVenueName">Venue / Palace Name</label><input id="luxVenueName" class="inp"${dirAttr} data-lux-bind="venue.name" data-lux-dirty="venue" value="${esc(lux.venue.name)}" /></div>
          <div class="field"><label class="lbl" for="luxVenueAddr">Street Address &amp; City</label><textarea id="luxVenueAddr" class="ta" rows="2"${dirAttr} data-lux-bind="venue.address" data-lux-dirty="venue">${esc(lux.venue.address)}</textarea></div>
          <div class="field"><label class="lbl" for="luxMaps">Google Maps URL</label><input id="luxMaps" type="url" class="inp" data-lux-bind="venue.mapsLink" data-lux-dirty="venue" value="${esc(lux.venue.mapsLink)}" placeholder="https://maps.google.com/..." /></div>
          <div class="lux-photo-slot" style="margin-top:8px;">
            <div class="lux-photo-lbl">Venue Frame Photo <span class="opt">optional override</span></div>
            <div class="lux-photo-row">
              ${lux.photos.venueSrc ? `<img src="${lux.photos.venueSrc}" alt="Venue" class="lux-thumb" />` : '<div class="lux-thumb empty">Default</div>'}
              <label class="btn-soft" style="cursor:pointer;"><span>${lux.photos.venueSrc ? 'Replace' : 'Upload venue photo'}</span><input type="file" accept="image/*" id="inpLuxVenue" hidden /></label>
              ${lux.photos.venueSrc ? `<button type="button" class="btn-link danger" id="btnClrLuxVenue">Reset</button>` : ''}
            </div>
          </div>
        `,
      });
    }

    // Dress Code & Colour Swatches Scene
    if (mech.hasDress) {
      const dressTitle = id === 'love-simulator' ? 'Create-a-Guest (CAS) Attire Swatches'
        : (id === 'lilac-waltz' ? 'Fairy Atelier Silk Sketch & Dress Code'
          : (id === 'carmin' ? 'In Every Shade of Red Palette' : 'Dress Code & Colour Palette'));
      scenes.push({
        num: nextNum(),
        key: 'dress',
        scroll: '#dress,#shades,#attire,#dress-code,[data-block="dress"]',
        title: dressTitle,
        sub: mech.hasSwatches ? `Includes ${lux.dress.swatches.length} live colour swatches.` : 'Attire heading & fabric guidance.',
        html: `
          <div class="field"><label class="lbl" for="luxDressHead">Dress Code Title</label><input id="luxDressHead" class="inp"${dirAttr} data-lux-bind="dress.heading" data-lux-dirty="dress" value="${esc(lux.dress.heading)}" /></div>
          <div class="field"><label class="lbl" for="luxDressNote">Attire Guidance</label><textarea id="luxDressNote" class="ta" rows="2"${dirAttr} data-lux-bind="dress.note" data-lux-dirty="dress">${esc(lux.dress.note)}</textarea></div>
          <div class="field">
            <span class="lbl">Silk / Outfit Colour Swatches</span>
            <div class="lux-sw-grid">
              ${lux.dress.swatches.map((sw, idx) => `
                <div class="lux-sw-chip">
                  <input type="color" class="lux-sw-color" data-lux-sw-color="${idx}" value="${esc(sw.hex)}" />
                  <input type="text" class="inp lux-sw-label" data-lux-sw-label="${idx}" value="${esc(sw.label)}" />
                </div>
              `).join('')}
            </div>
          </div>
        `,
      });
    }

    // Custom Portrait / Keepsake Photo Scene (for templates with couple/editorial photo slots)
    scenes.push({
      num: nextNum(),
      key: 'photos',
      scroll: '.portrait,.letter__ph,.couple,[data-photo-slot]',
      title: 'Portrait & Keepsake Photography',
      sub: 'Replace the couple or keepsake photograph with your own.',
      html: `
        <div class="lux-photo-slot">
          <div class="lux-photo-lbl">Main Portrait / Couple Photo</div>
          <div class="lux-photo-row">
            ${lux.photos.portraitSrc ? `<img src="${lux.photos.portraitSrc}" alt="Portrait" class="lux-thumb" />` : '<div class="lux-thumb empty">Default</div>'}
            <label class="btn-soft" style="cursor:pointer;"><span>${lux.photos.portraitSrc ? 'Replace' : 'Upload portrait'}</span><input type="file" accept="image/*" id="inpLuxPortrait" hidden /></label>
            ${lux.photos.portraitSrc ? `<button type="button" class="btn-link danger" id="btnClrLuxPortrait">Reset</button>` : ''}
          </div>
        </div>
      `,
    });

    // Balenciaga Backstage Pass exclusive Scene
    if (mech.hasBackstage) {
      scenes.push({
        num: nextNum(),
        key: 'backstage',
        scroll: '[data-block="details"],.pass-sec',
        title: 'Interactive Backstage Pass Card',
        sub: 'Front pass badge & flip-side rules (Gifts, Adults only, Producer contact).',
        html: `
          <div class="field-row">
            <div class="field"><label class="lbl" for="bsBadge">Pass Badge Header</label><input id="bsBadge" class="inp" data-lux-bind="backstage.badge" data-lux-dirty="backstage" value="${esc(lux.backstage.badge)}" /></div>
            <div class="field"><label class="lbl" for="bsPhone">Producer Contact Phone</label><input id="bsPhone" class="inp" data-lux-bind="backstage.producerPhone" data-lux-dirty="backstage" value="${esc(lux.backstage.producerPhone)}" /></div>
          </div>
          <div class="field"><label class="lbl" for="bsGifts">Gifts Policy</label><input id="bsGifts" class="inp" data-lux-bind="backstage.giftsNote" data-lux-dirty="backstage" value="${esc(lux.backstage.giftsNote)}" /></div>
          <div class="field"><label class="lbl" for="bsAdults">Adults-Only Note</label><input id="bsAdults" class="inp" data-lux-bind="backstage.adultsOnly" data-lux-dirty="backstage" value="${esc(lux.backstage.adultsOnly)}" /></div>
          <div class="field"><label class="lbl" for="bsNoPh">Unplugged / Photography Note</label><input id="bsNoPh" class="inp" data-lux-bind="backstage.noPhones" data-lux-dirty="backstage" value="${esc(lux.backstage.noPhones)}" /></div>
        `,
      });
    }

    // Good to Know / Cloche Bells / Thought Bubbles / FAQ Scene
    if (mech.hasFaq || mech.hasDetails || lux.detailsFaq.length) {
      const faqTitle = id === 'love-simulator' ? 'Tips & Tricks + Wishes'
        : (id === 'lilac-waltz' ? 'Good to Know Cloche Bells'
          : (id === 'behind-the-curtain' ? 'Rules of the House (Q&A)' : 'Good to Know, Wishes & FAQ'));
      scenes.push({
        num: nextNum(),
        key: 'faq',
        scroll: '[data-block="faq"],.faq,#guest-notes,[data-block="details"]',
        title: faqTitle,
        sub: 'Edit collapsible Q&A / guest detail cards.',
        html: `
          <div class="fn-list">
            ${lux.detailsFaq.map((f, idx) => `
              <div class="fn-row">
                <div class="lux-faq-top">
                  <input class="inp"${dirAttr} data-faq-field="title" data-faq-idx="${idx}" value="${esc(f.title)}" placeholder="Question or wish title" />
                  <button type="button" class="btn-icon danger" data-lux-del-faq="${idx}" aria-label="Remove item">✕</button>
                </div>
                <textarea class="ta" rows="2"${dirAttr} data-faq-field="text" data-faq-idx="${idx}" placeholder="Answer...">${esc(f.text)}</textarea>
              </div>
            `).join('')}
          </div>
          <button type="button" class="btn-soft full" id="btnLuxAddFaq">+ Add FAQ / detail</button>
        `,
      });
    }

    // RSVP Scene
    if (mech.hasRsvp) {
      const rsvpTitle = mech.hasAgreement ? 'The Agreement (RSVP Signature)'
        : (id === 'the-show' ? 'Front Row Seat Request (RSVP)'
          : (id === 'lilac-waltz' ? 'Sign the Guest Book (RSVP)' : 'Interactive Guest RSVP Form'));
      scenes.push({
        num: nextNum(),
        key: 'rsvp',
        scroll: '#rsvp,[data-block="rsvp"]',
        title: rsvpTitle,
        sub: 'Toggle guest fields & customize confirmation message.',
        html: `
          <div class="tog-row"><div><div class="tog-title">Show RSVP Guest Section</div></div><label class="switch"><input type="checkbox" data-lux-bool="rsvp.enabled" ${lux.rsvp.enabled ? 'checked' : ''} /><span class="slider"></span></label></div>
          ${lux.rsvp.enabled ? `
            <div class="field"><label class="lbl" for="luxRsvpHead">RSVP Section Heading</label><input id="luxRsvpHead" class="inp"${dirAttr} data-lux-bind="rsvp.heading" data-lux-dirty="rsvp" value="${esc(lux.rsvp.heading)}" /></div>
            <div class="field"><label class="lbl" for="luxRsvpThanks">Confirmation Message</label><input id="luxRsvpThanks" class="inp"${dirAttr} data-lux-bind="rsvp.thanksMessage" data-lux-dirty="rsvp" value="${esc(lux.rsvp.thanksMessage)}" /></div>
            <div class="tog-row"><div><div class="tog-title">Plus-one option</div></div><label class="switch"><input type="checkbox" data-lux-bool="rsvp.allowPlusOne" ${lux.rsvp.allowPlusOne ? 'checked' : ''} /><span class="slider"></span></label></div>
            <div class="tog-row"><div><div class="tog-title">Menu &amp; dietary choices</div></div><label class="switch"><input type="checkbox" data-lux-bool="rsvp.allowDietary" ${lux.rsvp.allowDietary ? 'checked' : ''} /><span class="slider"></span></label></div>
            <div class="tog-row"><div><div class="tog-title">Song request field</div></div><label class="switch"><input type="checkbox" data-lux-bool="rsvp.allowSong" ${lux.rsvp.allowSong ? 'checked' : ''} /><span class="slider"></span></label></div>
          ` : ''}
        `,
      });
    }
  }

  // Audio Scene (only for templates with sound/music or user override)
  if (!mech.isCardNoel && !mech.isCardFrost) {
    scenes.push({
      num: nextNum(),
      key: 'music',
      scroll: 'audio,#sound,#musicDock',
      title: 'Soundtrack & Music Controls',
      sub: 'Use the template’s curated audio or attach your own song.',
      html: `
        <div class="tog-row">
          <div><div class="tog-title">Use template’s original soundtrack</div><div class="tog-sub">Or switch off to pick from Studio songs or upload your MP3.</div></div>
          <label class="switch"><input type="checkbox" data-lux-bool="music.useOriginal" ${lux.music.useOriginal ? 'checked' : ''} /><span class="slider"></span></label>
        </div>
        ${!lux.music.useOriginal ? `
          <div class="music-row">
            <div><div class="music-title">${esc(lux.music.title)}</div><div class="music-sub">${esc(lux.music.artist || 'Custom audio')}</div></div>
            <button type="button" class="btn-soft" id="btnLuxPickMusic">Choose track</button>
          </div>
        ` : ''}
      `,
    });
  }

  // Social / WhatsApp Link Preview Scene (present on every template)
  scenes.push({
    num: nextNum(),
    key: 'og',
    scroll: '',
    title: 'WhatsApp & Social Share Card',
    sub: 'Title, description & preview thumbnail when shared.',
    html: `
      <div class="field"><label class="lbl" for="luxOgTitle">Share Title</label><input id="luxOgTitle" class="inp"${dirAttr} data-lux-bind="og.title" value="${esc(lux.og.title)}" placeholder="${esc(schema.name)}" /></div>
      <div class="field"><label class="lbl" for="luxOgDesc">Share Description</label><input id="luxOgDesc" class="inp"${dirAttr} data-lux-bind="og.description" value="${esc(lux.og.description)}" placeholder="${esc(schema.tagline)}" /></div>
      <div class="og-row">
        <img src="${esc(lux.og.dataUrl || lux.og.defaultSrc)}" alt="Share thumbnail" class="og-thumb" />
        <label class="btn-soft" style="cursor:pointer;"><span>Upload share image</span><input type="file" accept="image/*" id="inpLuxOg" hidden /></label>
      </div>
    `,
  });

  const cardsHtml = scenes.map((sc) => makeSceneCard(sc.num, sc.key, sc.scroll, sc.title, sc.sub, sc.html, !!lux.collapsed[sc.key])).join('');
  root.innerHTML = categoryBarHtml + cardsHtml;

  // Bind expand/collapse
  root.querySelectorAll('[data-toggle-sec]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-toggle-sec');
      lux.collapsed[key] = !lux.collapsed[key];
      callbacks.onRerender();
    });
  });

  // Jump-to-scene buttons inside headers
  root.querySelectorAll('[data-jump-scene]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      callbacks.onScrollScene(btn.getAttribute('data-jump-scene'));
    });
  });

  root.querySelectorAll('[data-lux-cat]').forEach((btn) => {
    btn.addEventListener('click', () => callbacks.onSwitchCategory(btn.getAttribute('data-lux-cat')));
  });

  root.querySelectorAll('[data-lux-order]').forEach((btn) => {
    btn.addEventListener('click', () => {
      lux.hero.displayOrder = btn.getAttribute('data-lux-order');
      lux.dirty.names = true;
      callbacks.onRerender();
      callbacks.onLiveChange('names');
    });
  });

  const setNested = (pathStr, val) => {
    const parts = pathStr.split('.');
    let obj = lux;
    for (let i = 0; i < parts.length - 1; i++) obj = obj[parts[i]];
    obj[parts[parts.length - 1]] = val;
  };

  root.querySelectorAll('[data-lux-bind]').forEach((el) => {
    el.addEventListener('input', (e) => {
      const bindPath = el.getAttribute('data-lux-bind');
      const dirtyKey = el.getAttribute('data-lux-dirty');
      setNested(bindPath, e.target.value);
      if (dirtyKey) lux.dirty[dirtyKey] = true;
      const card = el.closest('[data-sec-key]');
      const scrollSel = card?.querySelector('[data-jump-scene]')?.getAttribute('data-jump-scene') || '';
      callbacks.onLiveChange(dirtyKey || 'names', scrollSel);
    });
  });

  root.querySelectorAll('[data-lux-bool]').forEach((chk) => {
    chk.addEventListener('change', (e) => {
      const bindPath = chk.getAttribute('data-lux-bool');
      setNested(bindPath, e.target.checked);
      const rootKey = bindPath.split('.')[0];
      if (rootKey === 'rsvp') lux.dirty.rsvp = true;
      if (rootKey === 'scheduleDate') lux.dirty.date = true;
      if (rootKey === 'music') lux.dirty.music = true;
      if (rootKey === 'intro') lux.dirty.intro = true;
      callbacks.onRerender();
      callbacks.onLiveChange(rootKey);
    });
  });

  root.querySelectorAll('[data-lux-fmt]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const fmt = btn.getAttribute('data-lux-fmt');
      lux.hero.namesStyle[fmt] = !lux.hero.namesStyle[fmt];
      lux.dirty.names = true;
      callbacks.onRerender();
      callbacks.onLiveChange('names');
    });
  });

  root.querySelector('[data-lux-font]')?.addEventListener('click', () => callbacks.onOpenFontModal());
  root.querySelector('#btnLuxPickMusic')?.addEventListener('click', () => callbacks.onOpenMusicModal());

  // Programme items
  root.querySelectorAll('[data-prog-field]').forEach((el) => {
    el.addEventListener('input', (e) => {
      const idx = Number(el.getAttribute('data-prog-idx'));
      const fld = el.getAttribute('data-prog-field');
      if (lux.programme[idx]) lux.programme[idx][fld] = e.target.value;
      lux.dirty.programme = true;
      callbacks.onLiveChange('programme', '#programme,#eve,#evening,#dance-card,[data-block="plan"]');
    });
  });
  root.querySelectorAll('[data-lux-del-prog]').forEach((btn) => {
    btn.addEventListener('click', () => {
      lux.programme.splice(Number(btn.getAttribute('data-lux-del-prog')), 1);
      lux.dirty.programme = true;
      callbacks.onRerender();
      callbacks.onLiveChange('programme');
    });
  });
  root.querySelector('#btnLuxAddProg')?.addEventListener('click', () => {
    lux.programme.push({ id: 'prog_' + Date.now(), time: '21:00', title: 'Celebration', note: 'Dancing & music' });
    lux.dirty.programme = true;
    callbacks.onRerender();
    callbacks.onLiveChange('programme');
  });

  // Sims HUD meters
  root.querySelectorAll('[data-hud-field]').forEach((el) => {
    el.addEventListener('input', (e) => {
      const idx = Number(el.getAttribute('data-hud-idx'));
      const fld = el.getAttribute('data-hud-field');
      if (lux.hudMeters[idx]) {
        lux.hudMeters[idx][fld] = fld === 'val' ? Math.max(0, Math.min(100, Number(e.target.value) || 0)) : e.target.value;
      }
      lux.dirty.hud = true;
      callbacks.onLiveChange('hud', '#hud,#status');
    });
  });

  // Album stamps & tree gifts
  root.querySelectorAll('[data-stamp-field]').forEach((el) => {
    el.addEventListener('input', (e) => {
      const idx = Number(el.getAttribute('data-stamp-idx'));
      const fld = el.getAttribute('data-stamp-field');
      if (lux.stamps[idx]) lux.stamps[idx][fld] = e.target.value;
      lux.dirty.stamps = true;
      callbacks.onLiveChange('stamps', '#album');
    });
  });
  root.querySelectorAll('[data-tree-field]').forEach((el) => {
    el.addEventListener('input', (e) => {
      const idx = Number(el.getAttribute('data-tree-idx'));
      const fld = el.getAttribute('data-tree-field');
      if (lux.treeGifts[idx]) lux.treeGifts[idx][fld] = e.target.value;
      lux.dirty.treeGifts = true;
      callbacks.onLiveChange('treeGifts', '#tree');
    });
  });

  // Swatches
  root.querySelectorAll('[data-lux-sw-color]').forEach((el) => {
    el.addEventListener('input', (e) => {
      const idx = Number(el.getAttribute('data-lux-sw-color'));
      if (lux.dress.swatches[idx]) lux.dress.swatches[idx].hex = e.target.value;
      lux.dirty.swatches = true;
      callbacks.onLiveChange('dress', '#dress,#shades,#attire,#dress-code');
    });
  });
  root.querySelectorAll('[data-lux-sw-label]').forEach((el) => {
    el.addEventListener('input', (e) => {
      const idx = Number(el.getAttribute('data-lux-sw-label'));
      if (lux.dress.swatches[idx]) lux.dress.swatches[idx].label = e.target.value;
      lux.dirty.swatches = true;
      callbacks.onLiveChange('dress', '#dress,#shades,#attire,#dress-code');
    });
  });

  // FAQ items
  root.querySelectorAll('[data-faq-field]').forEach((el) => {
    el.addEventListener('input', (e) => {
      const idx = Number(el.getAttribute('data-faq-idx'));
      const fld = el.getAttribute('data-faq-field');
      if (lux.detailsFaq[idx]) lux.detailsFaq[idx][fld] = e.target.value;
      lux.dirty.detailsFaq = true;
      callbacks.onLiveChange('faq', '[data-block="faq"],.faq,#guest-notes');
    });
  });
  root.querySelectorAll('[data-lux-del-faq]').forEach((btn) => {
    btn.addEventListener('click', () => {
      lux.detailsFaq.splice(Number(btn.getAttribute('data-lux-del-faq')), 1);
      lux.dirty.detailsFaq = true;
      callbacks.onRerender();
      callbacks.onLiveChange('faq');
    });
  });
  root.querySelector('#btnLuxAddFaq')?.addEventListener('click', () => {
    lux.detailsFaq.push({ id: 'faq_' + Date.now(), title: 'New question', text: 'Helpful detail for guests.' });
    lux.dirty.detailsFaq = true;
    callbacks.onRerender();
    callbacks.onLiveChange('faq');
  });

  // File uploads
  const bindFile = (sel, onData) => {
    const inp = root.querySelector(sel);
    if (!inp) return;
    inp.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        onData(String(reader.result || ''));
        lux.dirty.photos = true;
        callbacks.onRerender();
        callbacks.onLiveChange('photos');
      };
      reader.readAsDataURL(file);
    });
  };
  bindFile('#inpLuxPortrait', (d) => { lux.photos.portraitSrc = d; });
  bindFile('#inpLuxVenue', (d) => { lux.photos.venueSrc = d; });
  bindFile('#inpLuxOg', (d) => { lux.og.dataUrl = d; });
  root.querySelector('#btnClrLuxPortrait')?.addEventListener('click', () => {
    lux.photos.portraitSrc = '';
    callbacks.onRerender();
    callbacks.onLiveChange('photos');
  });
  root.querySelector('#btnClrLuxVenue')?.addEventListener('click', () => {
    lux.photos.venueSrc = '';
    callbacks.onRerender();
    callbacks.onLiveChange('photos');
  });
}
