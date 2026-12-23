import { OTL_THEMES } from './otlThemes.js';
import { getTheme } from './themes.js';
import { LUXURY_SCHEMAS } from './luxurySchemas.js';
import { MUSIC_TRACKS, getMusicTrack } from './musicList.js';
import { icon } from './icons.js';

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
  const theme = getTheme(themeSlug.startsWith('otl:') ? themeSlug : `otl:${themeSlug}`);
  const id = theme.id || themeSlug.replace(/^otl:/, '');
  const category = getLuxuryCategory(theme);
  const schema = getTemplateSchema(id);
  const mech = schema.mechanics || {};
  const ext = schema.extracted || {};
  const prof = LUXURY_PROFILES[id] || LUXURY_PROFILES['ruby-hour'];
  const defaultTrack = MUSIC_TRACKS.find((m) => m.id === 'a-thousand-years') || MUSIC_TRACKS[0];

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
      mainDate: '2027-06-12',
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
      trimStart: 0,
    },

    og: {
      title: '',
      description: '',
      source: 'cover',
      dataUrl: '',
      defaultSrc: schema.coverLocal || theme.coverLocal || 'assets/images/covers/ruby-hour.jpg',
    },
  };
}

export function normalizeLuxuryState(raw, fallbackThemeSlug = 'otl:ruby-hour') {
  const base = createInitialLuxuryState(raw?.themeSlug || fallbackThemeSlug);
  if (!raw || typeof raw !== 'object') return base;
  return {
    ...base,
    ...raw,
    dirty: { ...base.dirty, ...(raw.dirty || {}) },
    intro: { ...base.intro, ...(raw.intro || {}) },
    hero: {
      ...base.hero,
      ...(raw.hero || {}),
      namesStyle: { ...base.hero.namesStyle, ...(raw.hero?.namesStyle || {}) },
    },
    letter: { ...base.letter, ...(raw.letter || {}) },
    scheduleDate: { ...base.scheduleDate, ...(raw.scheduleDate || {}) },
    programme: Array.isArray(raw.programme) && raw.programme.length ? raw.programme : base.programme,
    venue: { ...base.venue, ...(raw.venue || {}) },
    dress: {
      ...base.dress,
      ...(raw.dress || {}),
      swatches: Array.isArray(raw.dress?.swatches) && raw.dress.swatches.length ? raw.dress.swatches : base.dress.swatches,
    },
    photos: { ...base.photos, ...(raw.photos || {}) },
    detailsFaq: Array.isArray(raw.detailsFaq) ? raw.detailsFaq : base.detailsFaq,
    rsvp: { ...base.rsvp, ...(raw.rsvp || {}) },
    hudMeters: Array.isArray(raw.hudMeters) && raw.hudMeters.length ? raw.hudMeters : base.hudMeters,
    backstage: { ...base.backstage, ...(raw.backstage || {}) },
    cardExtras: { ...base.cardExtras, ...(raw.cardExtras || {}) },
    stamps: Array.isArray(raw.stamps) && raw.stamps.length ? raw.stamps : base.stamps,
    treeGifts: Array.isArray(raw.treeGifts) && raw.treeGifts.length ? raw.treeGifts : base.treeGifts,
    momGifts: { ...base.momGifts, ...(raw.momGifts || {}) },
    frostPoem: { ...base.frostPoem, ...(raw.frostPoem || {}) },
    noelCard: { ...base.noelCard, ...(raw.noelCard || {}) },
    music: { ...base.music, ...(raw.music || {}) },
    og: { ...base.og, ...(raw.og || {}), defaultSrc: base.og.defaultSrc },
  };
}

export function buildLuxuryScenes(lux) {
  const id = lux.templateId;
  const theme = getTheme(lux.themeSlug);
  const schema = getTemplateSchema(id);
  const mech = schema.mechanics || {};
  const isCard = lux.category === 'card';
  const isWedding = lux.category === 'wedding';
  const dirAttr = lux.dir === 'rtl' ? ' dir="rtl"' : '';

  const scenes = [];
  let seq = 1;
  const nextNum = () => String(seq++).padStart(2, '0');

  if (mech.isCardNoel) {
    scenes.push({
      num: nextNum(),
      key: 'noelCard',
      icon: 'gift',
      scroll: '#intro,.intro',
      title: 'Snow Globe & Shake',
      sub: 'Front greeting and shake prompt inside Noël snow globe.',
      html: `
        <div class="field">
          <label for="noelTitle">Globe Greeting Title</label>
          <input id="noelTitle" class="inp" data-lux-bind="noelCard.title" data-lux-dirty="noelCard" value="${esc(lux.noelCard.title)}" />
        </div>
        <div class="grid2">
          <div class="field"><label for="noelShake">Shake Cue</label><input id="noelShake" class="inp" data-lux-bind="noelCard.shakeCue" data-lux-dirty="noelCard" value="${esc(lux.noelCard.shakeCue)}" /></div>
          <div class="field"><label for="noelReplay">Replay Label</label><input id="noelReplay" class="inp" data-lux-bind="noelCard.replayCue" data-lux-dirty="noelCard" value="${esc(lux.noelCard.replayCue)}" /></div>
        </div>
      `,
    });
    scenes.push({
      num: nextNum(),
      key: 'noelBody',
      icon: 'mail',
      scroll: '#card,.card',
      title: 'Holiday Keepsake Card',
      sub: 'To, wish & From signature revealed inside the globe.',
      html: `
        <div class="grid2">
          <div class="field"><label for="luxCardTo">To (Recipient)</label><input id="luxCardTo" class="inp" data-lux-bind="noelCard.to" data-lux-dirty="noelCard" value="${esc(lux.noelCard.to)}" /></div>
          <div class="field"><label for="luxCardFrom">From (Sender)</label><input id="luxCardFrom" class="inp" data-lux-bind="noelCard.from" data-lux-dirty="noelCard" value="${esc(lux.noelCard.from)}" /></div>
        </div>
        <div class="field"><label for="noelWish">Holiday Wish Message</label><textarea id="noelWish" class="txt" rows="3" data-lux-bind="noelCard.wish" data-lux-dirty="noelCard">${esc(lux.noelCard.wish)}</textarea></div>
      `,
    });
  } else if (mech.isCardFrost) {
    scenes.push({
      num: nextNum(),
      key: 'frostGlass',
      icon: 'sparkles',
      scroll: '#glass,.glass',
      title: 'Frosted Windowpane Cue',
      sub: 'Guests wipe away condensation to read your poem.',
      html: `
        <div class="field"><label for="luxIntroCue">Window Wipe Prompt</label><input id="luxIntroCue" class="inp" data-lux-bind="intro.cueText" data-lux-dirty="intro" value="${esc(lux.intro.cueText)}" /></div>
        <div class="grid2">
          <div class="field"><label for="frostGreet">Salutation</label><input id="frostGreet" class="inp" data-lux-bind="frostPoem.greeting" data-lux-dirty="frostPoem" value="${esc(lux.frostPoem.greeting)}" /></div>
          <div class="field"><label for="luxCardFrom">Signed By</label><input id="luxCardFrom" class="inp" data-lux-bind="cardExtras.sender" data-lux-dirty="frostPoem" value="${esc(lux.cardExtras.sender)}" /></div>
        </div>
      `,
    });
    scenes.push({
      num: nextNum(),
      key: 'frostPoem',
      icon: 'mail',
      scroll: '#underGlass,.poem',
      title: 'Winter Poem Stanza',
      sub: 'Revealed verse beneath the frosted glass.',
      html: `
        <div class="field"><label for="frostL1">Verse Line 1</label><input id="frostL1" class="inp" data-lux-bind="frostPoem.line1" data-lux-dirty="frostPoem" value="${esc(lux.frostPoem.line1)}" /></div>
        <div class="field"><label for="frostL2">Verse Line 2</label><input id="frostL2" class="inp" data-lux-bind="frostPoem.line2" data-lux-dirty="frostPoem" value="${esc(lux.frostPoem.line2)}" /></div>
        <div class="field"><label for="frostBottom">Revealed Closing Wish</label><textarea id="frostBottom" class="txt" rows="2" data-lux-bind="frostPoem.bottomWish" data-lux-dirty="frostPoem">${esc(lux.frostPoem.bottomWish)}</textarea></div>
      `,
    });
  } else if (mech.isCardMom) {
    scenes.push({
      num: nextNum(),
      key: 'momCover',
      icon: 'gift',
      scroll: '.cover,#opening',
      title: 'Snow Globe Cover & Cue',
      sub: 'Blow away the snow to open Mom’s keepsake card.',
      html: `
        <div class="field"><label for="luxCardHead">Cover Headline</label><input id="luxCardHead" class="inp" data-lux-bind="cardExtras.headline" data-lux-dirty="cardExtras" value="${esc(lux.cardExtras.headline)}" /></div>
        <div class="field"><label for="luxIntroCue">Snow Reveal Prompt</label><input id="luxIntroCue" class="inp" data-lux-bind="intro.cueText" data-lux-dirty="intro" value="${esc(lux.intro.cueText)}" /></div>
      `,
    });
    scenes.push({
      num: nextNum(),
      key: 'momLocket',
      icon: 'heart',
      scroll: '#keepsake',
      title: 'Heart Locket & Letter',
      sub: 'Upload a portrait for the locket and personalize Mom’s note.',
      html: `
        <div class="photo-box" style="margin-bottom:10px;">
          <div class="cover-thumb">${lux.photos.portraitSrc ? `<img src="${esc(lux.photos.portraitSrc)}" alt="Locket portrait" />` : '<div style="display:grid;place-items:center;height:100%;font-size:11px;color:var(--muted);">Default</div>'}</div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
            <label class="btn-outline btn-sm" style="cursor:pointer;"><span>${lux.photos.portraitSrc ? 'Replace' : 'Upload portrait'}</span><input type="file" accept="image/*" id="inpLuxPortrait" hidden /></label>
            ${lux.photos.portraitSrc ? '<button type="button" class="btn-outline btn-sm" id="btnClrLuxPortrait">Reset</button>' : ''}
          </div>
        </div>
        <div class="field"><label for="momLocketCap">Locket Script Caption</label><input id="momLocketCap" class="inp" data-lux-bind="momGifts.locketScript" data-lux-dirty="momGifts" value="${esc(lux.momGifts.locketScript)}" /></div>
        <div class="field"><label for="luxLetBody">Letter to Mom</label><textarea id="luxLetBody" class="txt" rows="3" data-lux-bind="letter.body" data-lux-dirty="letter">${esc(lux.letter.body)}</textarea></div>
      `,
    });
    scenes.push({
      num: nextNum(),
      key: 'momGifts',
      icon: 'gift',
      scroll: '#gifts',
      title: 'Three Gifts & Voucher',
      sub: 'Note, espresso certificate & Open-me-last surprise.',
      html: `
        <div class="grid2">
          <div class="field"><label for="momNoteT">Gift 1 Title</label><input id="momNoteT" class="inp" data-lux-bind="momGifts.noteTitle" data-lux-dirty="momGifts" value="${esc(lux.momGifts.noteTitle)}" /></div>
          <div class="field"><label for="momCode">Voucher Code</label><input id="momCode" class="inp" data-lux-bind="momGifts.voucherCode" data-lux-dirty="momGifts" value="${esc(lux.momGifts.voucherCode)}" /></div>
        </div>
        <div class="field"><label for="momCertT">Gift 2 Surprise Headline</label><input id="momCertT" class="inp" data-lux-bind="momGifts.certTitle" data-lux-dirty="momGifts" value="${esc(lux.momGifts.certTitle)}" /></div>
        <div class="field"><label for="momLastB">Open-Me-Last Final Surprise</label><textarea id="momLastB" class="txt" rows="2" data-lux-bind="momGifts.lastBody" data-lux-dirty="momGifts">${esc(lux.momGifts.lastBody)}</textarea></div>
      `,
    });
  } else if (mech.isCardAlbum) {
    scenes.push({
      num: nextNum(),
      key: 'albumCover',
      icon: 'book',
      scroll: '#cover',
      title: 'Wrapped Parcel & Tag',
      sub: 'Front gift tag & parcel dedication.',
      html: `
        <div class="field"><label for="luxCardHead">Album Cover Title</label><input id="luxCardHead" class="inp" data-lux-bind="cardExtras.headline" data-lux-dirty="cardExtras" value="${esc(lux.cardExtras.headline)}" /></div>
        <div class="grid2">
          <div class="field"><label for="luxCardTo">Gift Tag Recipient</label><input id="luxCardTo" class="inp" data-lux-bind="cardExtras.recipient" data-lux-dirty="cardExtras" value="${esc(lux.cardExtras.recipient)}" /></div>
          <div class="field"><label for="luxCardFrom">Dedication</label><input id="luxCardFrom" class="inp" data-lux-bind="cardExtras.sender" data-lux-dirty="cardExtras" value="${esc(lux.cardExtras.sender)}" /></div>
        </div>
      `,
    });
    scenes.push({
      num: nextNum(),
      key: 'albumStamps',
      icon: 'sparkles',
      scroll: '#album',
      title: '3 Scratch-Off Stamps',
      sub: '1952, 1971 & 1984 frosted postmark stamps.',
      html: lux.stamps.map((st, idx) => `
        <div class="fn-row">
          <div class="grid2" style="margin-bottom:6px;">
            <input class="inp" data-stamp-field="year" data-stamp-idx="${idx}" value="${esc(st.year)}" placeholder="Year" />
            <input class="inp" data-stamp-field="title" data-stamp-idx="${idx}" value="${esc(st.title)}" placeholder="Stamp title" />
          </div>
          <input class="inp" data-stamp-field="note" data-stamp-idx="${idx}" value="${esc(st.note)}" placeholder="Memory caption..." />
        </div>
      `).join(''),
    });
    scenes.push({
      num: nextNum(),
      key: 'albumTree',
      icon: 'gift',
      scroll: '#tree',
      title: 'Under the Tree Parcels',
      sub: '3 interactive gift parcels beneath the tree.',
      html: lux.treeGifts.map((g, idx) => `
        <div class="fn-row">
          <input class="inp" style="margin-bottom:6px;" data-tree-field="title" data-tree-idx="${idx}" value="${esc(g.title)}" placeholder="Parcel label" />
          <input class="inp" data-tree-field="note" data-tree-idx="${idx}" value="${esc(g.note)}" placeholder="Unwrapped message..." />
        </div>
      `).join(''),
    });
    scenes.push({
      num: nextNum(),
      key: 'albumLast',
      icon: 'mail',
      scroll: '#last-letter',
      title: 'One Last Folding Letter',
      sub: 'Final wax-sealed letter at the end of the album.',
      html: `
        <div class="field"><label for="luxLetHead">Letter Salutation</label><input id="luxLetHead" class="inp" data-lux-bind="letter.heading" data-lux-dirty="letter" value="${esc(lux.letter.heading)}" /></div>
        <div class="field"><label for="luxLetBody">Final Note</label><textarea id="luxLetBody" class="txt" rows="3" data-lux-bind="letter.body" data-lux-dirty="letter">${esc(lux.letter.body)}</textarea></div>
      `,
    });
  } else if (mech.isCardCarousel) {
    scenes.push({
      num: nextNum(),
      key: 'carouselIntro',
      icon: 'sparkles',
      scroll: '.theatre,#greeting',
      title: 'Music Box Opening',
      sub: 'Ribbon prompt & carousel opening inscription.',
      html: `
        <div class="field"><label for="luxCardHead">Opening Salutation</label><input id="luxCardHead" class="inp" data-lux-bind="cardExtras.headline" data-lux-dirty="cardExtras" value="${esc(lux.cardExtras.headline)}" /></div>
        <div class="grid2">
          <div class="field"><label for="luxIntroCue">Ribbon Action Label</label><input id="luxIntroCue" class="inp" data-lux-bind="intro.cueText" data-lux-dirty="intro" value="${esc(lux.intro.cueText)}" /></div>
          <div class="field"><label for="luxSub">Carousel Subtitle</label><input id="luxSub" class="inp" data-lux-bind="hero.subtitle" data-lux-dirty="cardExtras" value="${esc(lux.hero.subtitle)}" /></div>
        </div>
      `,
    });
    scenes.push({
      num: nextNum(),
      key: 'carouselLetter',
      icon: 'mail',
      scroll: '#letter',
      title: 'Portrait & Card Letter',
      sub: 'Portrait photograph & signed card paper.',
      html: `
        <div class="photo-box" style="margin-bottom:10px;">
          <div class="cover-thumb">${lux.photos.portraitSrc ? `<img src="${esc(lux.photos.portraitSrc)}" alt="Card portrait" />` : '<div style="display:grid;place-items:center;height:100%;font-size:11px;color:var(--muted);">Default</div>'}</div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
            <label class="btn-outline btn-sm" style="cursor:pointer;"><span>${lux.photos.portraitSrc ? 'Replace' : 'Upload portrait'}</span><input type="file" accept="image/*" id="inpLuxPortrait" hidden /></label>
            ${lux.photos.portraitSrc ? '<button type="button" class="btn-outline btn-sm" id="btnClrLuxPortrait">Reset</button>' : ''}
          </div>
        </div>
        <div class="grid2">
          <div class="field"><label for="luxCardTo">To (Recipient)</label><input id="luxCardTo" class="inp" data-lux-bind="cardExtras.recipient" data-lux-dirty="cardExtras" value="${esc(lux.cardExtras.recipient)}" /></div>
          <div class="field"><label for="luxCardFrom">Signed By (From)</label><input id="luxCardFrom" class="inp" data-lux-bind="cardExtras.sender" data-lux-dirty="cardExtras" value="${esc(lux.cardExtras.sender)}" /></div>
        </div>
        <div class="field"><label for="luxLetBody">Letter Body</label><textarea id="luxLetBody" class="txt" rows="3" data-lux-bind="letter.body" data-lux-dirty="letter">${esc(lux.letter.body)}</textarea></div>
      `,
    });
    scenes.push({
      num: nextNum(),
      key: 'carouselWish',
      icon: 'sparkles',
      scroll: '#wish',
      title: 'Cut-Glass Wishing Star',
      sub: 'Interactive wish message before lighting the star.',
      html: `<div class="field"><label for="luxWishPrompt">Wishing Star Message</label><input id="luxWishPrompt" class="inp" data-lux-bind="cardExtras.wishPrompt" data-lux-dirty="cardExtras" value="${esc(lux.cardExtras.wishPrompt)}" /></div>`,
    });
  } else {
    if (mech.hasIntro || mech.hasForGuest) {
      const introTitle = mech.hasBlow
        ? 'Glitter & Starlight Opening'
        : (id === 'behind-the-curtain'
          ? 'Key & Door Opening'
          : (id === 'carmin'
            ? 'Velvet Theatre Curtain'
            : (id === 'love-simulator' ? 'Plumbob Crystal Loading' : '3D Opening & Seal')));
      scenes.push({
        num: nextNum(),
        key: 'intro',
        icon: 'sparkles',
        scroll: '#intro,#cover,.cover,.intro',
        title: introTitle,
        sub: `Interactive gate: “${mech.introCue || 'Tap to reveal'}”`,
        html: `
          <div class="field"><label for="luxIntroCue">Opening Cue / Button Prompt</label><input id="luxIntroCue" class="inp"${dirAttr} data-lux-bind="intro.cueText" data-lux-dirty="intro" value="${esc(lux.intro.cueText)}" /></div>
          ${mech.hasForGuest ? `<div class="field"><label for="luxGuest">Guest Envelope Name <span class="opt">optional</span></label><input id="luxGuest" class="inp"${dirAttr} data-lux-bind="forGuest" data-lux-dirty="forGuest" value="${esc(lux.forGuest)}" placeholder="e.g. For Sophia / Dear Aunt Maya" /></div>` : ''}
          <div class="switch-row">
            <div><strong style="font-size:12.5px;">Auto-open past gate in Live edit</strong><div style="font-size:11px;color:var(--muted);">Play preview shows the full entrance motion.</div></div>
            <input type="checkbox" data-lux-bool="intro.skipOpeningInLive" ${lux.intro.skipOpeningInLive ? 'checked' : ''} />
          </div>
        `,
      });
    }

    if (isWedding) {
      const aFirst = lux.hero.displayOrder !== 'b';
      const firstVal = aFirst ? lux.hero.primaryName : lux.hero.secondaryName;
      const secondVal = aFirst ? lux.hero.secondaryName : lux.hero.primaryName;
      scenes.push({
        num: nextNum(),
        key: 'names',
        icon: 'type',
        scroll: 'h1,.hero,.first',
        title: `Couple & Typography`,
        sub: `${lux.hero.primaryName || 'Partner 1'} & ${lux.hero.secondaryName || 'Partner 2'}`,
        html: `
          <div class="field">
            <label>Display order</label>
            <div class="seg">
              <button type="button" class="seg-btn ${aFirst ? 'active' : ''}" data-lux-order="a">Partner 1 first</button>
              <button type="button" class="seg-btn ${!aFirst ? 'active' : ''}" data-lux-order="b">Partner 2 first</button>
            </div>
          </div>
          <div class="grid2">
            <div class="field"><label for="luxP1">Partner 1</label><input id="luxP1" class="inp"${dirAttr} data-lux-bind="${aFirst ? 'hero.primaryName' : 'hero.secondaryName'}" data-lux-dirty="names" value="${esc(firstVal)}" /></div>
            <div class="field"><label for="luxP2">Partner 2</label><input id="luxP2" class="inp"${dirAttr} data-lux-bind="${aFirst ? 'hero.secondaryName' : 'hero.primaryName'}" data-lux-dirty="names" value="${esc(secondVal)}" /></div>
          </div>
          <div class="grid2">
            <div class="field"><label for="luxMono">Seal Monogram</label><input id="luxMono" class="inp" data-lux-bind="hero.monogram" data-lux-dirty="names" value="${esc(lux.hero.monogram)}" /></div>
            <div class="field"><label for="luxEyebrow">Line Above Names</label><input id="luxEyebrow" class="inp"${dirAttr} data-lux-bind="hero.eyebrow" data-lux-dirty="names" value="${esc(lux.hero.eyebrow)}" /></div>
          </div>
          <div class="field"><label for="luxSub">Invitation Line (Hero Subtitle)</label><input id="luxSub" class="inp"${dirAttr} data-lux-bind="hero.subtitle" data-lux-dirty="names" value="${esc(lux.hero.subtitle)}" placeholder="invite you to celebrate their wedding" /></div>
          <div class="style-row">
            <button type="button" class="tb-btn" data-lux-font>Aa Font &amp; colour</button>
            <button type="button" class="tb-btn ${lux.hero.namesStyle.bold ? 'active' : ''}" data-lux-fmt="bold"><b>B</b></button>
            <button type="button" class="tb-btn ${lux.hero.namesStyle.italic ? 'active' : ''}" data-lux-fmt="italic"><i>I</i></button>
          </div>
        `,
      });
    } else {
      scenes.push({
        num: nextNum(),
        key: 'names',
        icon: 'cake',
        scroll: 'h1,.hero,.first',
        title: `Birthday Honoree`,
        sub: lux.hero.primaryName || 'Celebrant',
        html: `
          <div class="field"><label for="luxP1">Honoree Name</label><input id="luxP1" class="inp" data-lux-bind="hero.primaryName" data-lux-dirty="names" value="${esc(lux.hero.primaryName)}" /></div>
          <div class="field"><label for="luxMile">Milestone Headline</label><input id="luxMile" class="inp" data-lux-bind="hero.milestoneHeadline" data-lux-dirty="names" value="${esc(lux.hero.milestoneHeadline)}" /></div>
          <div class="field"><label for="luxSub">Celebration Subtitle</label><input id="luxSub" class="inp" data-lux-bind="hero.subtitle" data-lux-dirty="names" value="${esc(lux.hero.subtitle)}" /></div>
          <div class="style-row">
            <button type="button" class="tb-btn" data-lux-font>Aa Font &amp; colour</button>
            <button type="button" class="tb-btn ${lux.hero.namesStyle.bold ? 'active' : ''}" data-lux-fmt="bold"><b>B</b></button>
            <button type="button" class="tb-btn ${lux.hero.namesStyle.italic ? 'active' : ''}" data-lux-fmt="italic"><i>I</i></button>
          </div>
        `,
      });
    }

    if (mech.hasSimHud) {
      scenes.push({
        num: nextNum(),
        key: 'hud',
        icon: 'sliders',
        scroll: '#hud,#status',
        title: 'Sim Mood HUD Meters',
        sub: 'Live green status bars in Love Simulator.',
        html: lux.hudMeters.map((m, idx) => `
          <div class="grid2">
            <div class="field"><label>Meter Label</label><input class="inp" data-hud-field="label" data-hud-idx="${idx}" value="${esc(m.label)}" /></div>
            <div class="field"><label>Level (0–100)</label><input type="number" min="0" max="100" class="inp" data-hud-field="val" data-hud-idx="${idx}" value="${esc(m.val)}" /></div>
          </div>
        `).join(''),
      });
    }

    if (mech.hasLetter) {
      const letTitle = id === 'starlight-vows' ? 'Lift the Vellum Letter'
        : (id === 'candlelight' ? 'Tracing Paper Letter'
          : (id === 'velvet-vows' ? 'Velvet Box Letter' : 'Personal Letter'));
      scenes.push({
        num: nextNum(),
        key: 'letter',
        icon: 'mail',
        scroll: '#letter,#envsec,#carta,#note,#promise',
        title: letTitle,
        sub: lux.letter.heading.slice(0, 38),
        html: `
          <div class="field"><label for="luxLetHead">Letter Salutation</label><input id="luxLetHead" class="inp"${dirAttr} data-lux-bind="letter.heading" data-lux-dirty="letter" value="${esc(lux.letter.heading)}" /></div>
          <div class="field"><label for="luxLetBody">Letter Message Body</label><textarea id="luxLetBody" class="txt" rows="4"${dirAttr} data-lux-bind="letter.body" data-lux-dirty="letter">${esc(lux.letter.body)}</textarea></div>
          <div class="grid2">
            <div class="field"><label for="luxLetSig">Signature</label><input id="luxLetSig" class="inp"${dirAttr} data-lux-bind="letter.signature" data-lux-dirty="letter" value="${esc(lux.letter.signature)}" /></div>
            ${schema.extracted?.h2List?.some((h) => /promise|blessing/i.test(h)) ? `<div class="field"><label for="luxQuote">Blessing Quote</label><input id="luxQuote" class="inp"${dirAttr} data-lux-bind="letter.promiseQuote" data-lux-dirty="letter" value="${esc(lux.letter.promiseQuote)}" /></div>` : ''}
          </div>
        `,
      });
    }

    if (mech.hasDate) {
      scenes.push({
        num: nextNum(),
        key: 'date',
        icon: 'calendar',
        scroll: '#date,#sealDate,#calendar,#scratchWrap',
        title: mech.hasScratch ? 'Scratch Date & Calendar' : 'Date & Countdown',
        sub: lux.scheduleDate.mainDate || 'Pick date & time',
        html: `
          <div class="grid2">
            <div class="field"><label for="luxDate">Event Date <span class="opt">*</span></label><input id="luxDate" type="date" class="inp" data-lux-bind="scheduleDate.mainDate" data-lux-dirty="date" value="${esc(lux.scheduleDate.mainDate)}" /></div>
            <div class="field"><label for="luxTime">Start Time</label><input id="luxTime" type="time" class="inp" data-lux-bind="scheduleDate.mainTime" data-lux-dirty="date" value="${esc(lux.scheduleDate.mainTime)}" /></div>
          </div>
          <div class="field"><label for="luxDateLbl">Custom Date Text <span class="opt">optional</span></label><input id="luxDateLbl" class="inp"${dirAttr} data-lux-bind="scheduleDate.dateLabel" data-lux-dirty="date" value="${esc(lux.scheduleDate.dateLabel)}" placeholder="Saturday, 12 June 2027 · 18:00" /></div>
          ${mech.hasScratch ? `<div class="field"><label for="luxScratchCue">Scratch Prompt Cue</label><input id="luxScratchCue" class="inp"${dirAttr} data-lux-bind="scheduleDate.scratchCue" data-lux-dirty="date" value="${esc(lux.scheduleDate.scratchCue)}" /></div>` : ''}
          ${mech.hasCountdown ? `<div class="switch-row"><span>Show Live Countdown</span><input type="checkbox" data-lux-bool="scheduleDate.showCountdown" ${lux.scheduleDate.showCountdown ? 'checked' : ''} /></div>` : ''}
          <div class="switch-row"><span>Show Google Calendar Button</span><input type="checkbox" data-lux-bool="scheduleDate.showCalendar" ${lux.scheduleDate.showCalendar ? 'checked' : ''} /></div>
        `,
      });
    }

    if (mech.hasPlan) {
      scenes.push({
        num: nextNum(),
        key: 'programme',
        icon: 'layers',
        scroll: '#programme,#eve,#evening,#dance-card,[data-block="plan"]',
        title: mech.hasFan ? 'Fan Programme Leaves' : (mech.hasDanceCard ? 'Dance Card Acts' : 'Evening Programme'),
        sub: `${lux.programme.length} scheduled moments`,
        html: `
          <div>
            ${lux.programme.map((item, idx) => `
              <div class="fn-row">
                <div style="display:grid;grid-template-columns:86px 1fr 28px;gap:6px;margin-bottom:6px;align-items:center;">
                  <input class="inp" data-prog-field="time" data-prog-idx="${idx}" value="${esc(item.time)}" placeholder="18:00" />
                  <input class="inp"${dirAttr} data-prog-field="title" data-prog-idx="${idx}" value="${esc(item.title)}" placeholder="Milestone" />
                  <button type="button" class="icon-btn" data-lux-del-prog="${idx}" title="Remove">${icon('x', 13)}</button>
                </div>
                <input class="inp"${dirAttr} data-prog-field="note" data-prog-idx="${idx}" value="${esc(item.note)}" placeholder="Description..." />
              </div>
            `).join('')}
          </div>
          <button type="button" class="btn-soft" id="btnLuxAddProg" style="width:100%;justify-content:center;">${icon('plus', 14)} Add programme moment</button>
        `,
      });
    }

    if (mech.hasVenue) {
      scenes.push({
        num: nextNum(),
        key: 'venue',
        icon: 'mapPin',
        scroll: '#venue,#location,#spot,[data-block="venue"]',
        title: 'Venue & Route Map',
        sub: lux.venue.name || 'Estate / Palace',
        html: `
          <div class="field"><label for="luxVenueName">Venue / Palace Name</label><input id="luxVenueName" class="inp"${dirAttr} data-lux-bind="venue.name" data-lux-dirty="venue" value="${esc(lux.venue.name)}" /></div>
          <div class="field"><label for="luxVenueAddr">Street Address &amp; City</label><textarea id="luxVenueAddr" class="txt" rows="2"${dirAttr} data-lux-bind="venue.address" data-lux-dirty="venue">${esc(lux.venue.address)}</textarea></div>
          <div class="field"><label for="luxMaps">Google Maps URL</label><input id="luxMaps" type="url" class="inp" data-lux-bind="venue.mapsLink" data-lux-dirty="venue" value="${esc(lux.venue.mapsLink)}" placeholder="https://maps.google.com/..." /></div>
          <div class="photo-box" style="margin-top:8px;">
            <div class="cover-thumb">${lux.photos.venueSrc ? `<img src="${esc(lux.photos.venueSrc)}" alt="Venue" />` : '<div style="display:grid;place-items:center;height:100%;font-size:11px;color:var(--muted);">Default</div>'}</div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
              <label class="btn-outline btn-sm" style="cursor:pointer;"><span>${lux.photos.venueSrc ? 'Replace' : 'Upload venue photo'}</span><input type="file" accept="image/*" id="inpLuxVenue" hidden /></label>
              ${lux.photos.venueSrc ? '<button type="button" class="btn-outline btn-sm" id="btnClrLuxVenue">Reset</button>' : ''}
            </div>
          </div>
        `,
      });
    }

    if (mech.hasDress) {
      scenes.push({
        num: nextNum(),
        key: 'dress',
        icon: 'palette',
        scroll: '#dress,#shades,#attire,#dress-code,[data-block="dress"]',
        title: 'Dress Code & Swatches',
        sub: `${lux.dress.swatches.length} live colour swatches`,
        html: `
          <div class="field"><label for="luxDressHead">Dress Code Title</label><input id="luxDressHead" class="inp"${dirAttr} data-lux-bind="dress.heading" data-lux-dirty="dress" value="${esc(lux.dress.heading)}" /></div>
          <div class="field"><label for="luxDressNote">Attire Guidance</label><textarea id="luxDressNote" class="txt" rows="2"${dirAttr} data-lux-bind="dress.note" data-lux-dirty="dress">${esc(lux.dress.note)}</textarea></div>
          <div class="field">
            <label>Silk / Outfit Colour Swatches</label>
            <div class="grid2" style="gap:8px;">
              ${lux.dress.swatches.map((sw, idx) => `
                <div style="display:flex;align-items:center;gap:6px;background:var(--panel2);border:1px solid var(--line);border-radius:10px;padding:4px 6px;">
                  <input type="color" data-lux-sw-color="${idx}" value="${esc(sw.hex)}" style="width:28px;height:28px;border:0;background:none;cursor:pointer;" />
                  <input type="text" class="inp" data-lux-sw-label="${idx}" value="${esc(sw.label)}" style="padding:4px 6px;border:0;background:transparent;" />
                </div>
              `).join('')}
            </div>
          </div>
        `,
      });
    }

    scenes.push({
      num: nextNum(),
      key: 'photos',
      icon: 'image',
      scroll: '.portrait,.letter__ph,.couple,[data-photo-slot]',
      title: 'Portrait & Keepsake Photo',
      sub: 'Replace the couple or editorial portrait slot.',
      html: `
        <div class="photo-box">
          <div class="cover-thumb">${lux.photos.portraitSrc ? `<img src="${esc(lux.photos.portraitSrc)}" alt="Portrait" />` : '<div style="display:grid;place-items:center;height:100%;font-size:11px;color:var(--muted);">Default</div>'}</div>
          <div style="display:flex;flex-direction:column;gap:6px;">
            <label class="btn-outline btn-sm" style="cursor:pointer;"><span>${lux.photos.portraitSrc ? 'Replace portrait' : 'Upload portrait'}</span><input type="file" accept="image/*" id="inpLuxPortrait" hidden /></label>
            ${lux.photos.portraitSrc ? '<button type="button" class="btn-outline btn-sm" id="btnClrLuxPortrait">Reset to default</button>' : ''}
          </div>
        </div>
      `,
    });

    if (mech.hasBackstage) {
      scenes.push({
        num: nextNum(),
        key: 'backstage',
        icon: 'ticket',
        scroll: '[data-block="details"],.pass-sec',
        title: 'Backstage Pass Card',
        sub: 'Front pass badge & flip-side rules.',
        html: `
          <div class="grid2">
            <div class="field"><label for="bsBadge">Pass Badge Header</label><input id="bsBadge" class="inp" data-lux-bind="backstage.badge" data-lux-dirty="backstage" value="${esc(lux.backstage.badge)}" /></div>
            <div class="field"><label for="bsPhone">Producer Phone</label><input id="bsPhone" class="inp" data-lux-bind="backstage.producerPhone" data-lux-dirty="backstage" value="${esc(lux.backstage.producerPhone)}" /></div>
          </div>
          <div class="field"><label for="bsGifts">Gifts Policy</label><input id="bsGifts" class="inp" data-lux-bind="backstage.giftsNote" data-lux-dirty="backstage" value="${esc(lux.backstage.giftsNote)}" /></div>
          <div class="field"><label for="bsAdults">Adults-Only Note</label><input id="bsAdults" class="inp" data-lux-bind="backstage.adultsOnly" data-lux-dirty="backstage" value="${esc(lux.backstage.adultsOnly)}" /></div>
          <div class="field"><label for="bsNoPh">Unplugged / Photography</label><input id="bsNoPh" class="inp" data-lux-bind="backstage.noPhones" data-lux-dirty="backstage" value="${esc(lux.backstage.noPhones)}" /></div>
        `,
      });
    }

    if (mech.hasFaq || mech.hasDetails || lux.detailsFaq.length) {
      scenes.push({
        num: nextNum(),
        key: 'faq',
        icon: 'help',
        scroll: '[data-block="faq"],.faq,#guest-notes,[data-block="details"]',
        title: id === 'love-simulator' ? 'Tips & Wishes' : 'Good to Know & FAQ',
        sub: `${lux.detailsFaq.length} Q&A / guest items`,
        html: `
          <div>
            ${lux.detailsFaq.map((f, idx) => `
              <div class="fn-row">
                <div style="display:grid;grid-template-columns:1fr 28px;gap:6px;margin-bottom:6px;align-items:center;">
                  <input class="inp"${dirAttr} data-faq-field="title" data-faq-idx="${idx}" value="${esc(f.title)}" placeholder="Question or detail title" />
                  <button type="button" class="icon-btn" data-lux-del-faq="${idx}" title="Remove">${icon('x', 13)}</button>
                </div>
                <textarea class="txt" rows="2"${dirAttr} data-faq-field="text" data-faq-idx="${idx}" placeholder="Answer...">${esc(f.text)}</textarea>
              </div>
            `).join('')}
          </div>
          <button type="button" class="btn-soft" id="btnLuxAddFaq" style="width:100%;justify-content:center;">${icon('plus', 14)} Add FAQ / detail</button>
        `,
      });
    }

    if (mech.hasRsvp) {
      scenes.push({
        num: nextNum(),
        key: 'rsvp',
        icon: 'check',
        scroll: '#rsvp,[data-block="rsvp"]',
        title: mech.hasAgreement ? 'The Agreement (RSVP)' : 'Guest RSVP Form',
        sub: lux.rsvp.enabled ? 'Enabled on invite' : 'Hidden',
        html: `
          <div class="switch-row"><span>Show RSVP Guest Section</span><input type="checkbox" data-lux-bool="rsvp.enabled" ${lux.rsvp.enabled ? 'checked' : ''} /></div>
          ${lux.rsvp.enabled ? `
            <div class="field" style="margin-top:8px;"><label for="luxRsvpHead">RSVP Section Heading</label><input id="luxRsvpHead" class="inp"${dirAttr} data-lux-bind="rsvp.heading" data-lux-dirty="rsvp" value="${esc(lux.rsvp.heading)}" /></div>
            <div class="grid2">
              <div class="field"><label for="luxRsvpYes">Accept Button</label><input id="luxRsvpYes" class="inp"${dirAttr} data-lux-bind="rsvp.acceptCta" data-lux-dirty="rsvp" value="${esc(lux.rsvp.acceptCta || "Yes, I'm in")}" /></div>
              <div class="field"><label for="luxRsvpNo">Decline Button (Step 5)</label><input id="luxRsvpNo" class="inp"${dirAttr} data-lux-bind="rsvp.declineCta" data-lux-dirty="rsvp" value="${esc(lux.rsvp.declineCta || "No, I'm out")}" /></div>
            </div>
            <div class="hint-box" style="margin-bottom:8px;">ON THE LIST Step 5 rule: selecting <strong>${esc(lux.rsvp.declineCta || "No, I'm out")}</strong> submits cleanly without extra questions.</div>
            <div class="field"><label for="luxRsvpThanks">Confirmation Message</label><input id="luxRsvpThanks" class="inp"${dirAttr} data-lux-bind="rsvp.thanksMessage" data-lux-dirty="rsvp" value="${esc(lux.rsvp.thanksMessage)}" /></div>
            <div class="switch-row"><span>Plus-one option</span><input type="checkbox" data-lux-bool="rsvp.allowPlusOne" ${lux.rsvp.allowPlusOne ? 'checked' : ''} /></div>
            <div class="switch-row"><span>Menu &amp; dietary choices</span><input type="checkbox" data-lux-bool="rsvp.allowDietary" ${lux.rsvp.allowDietary ? 'checked' : ''} /></div>
            <div class="switch-row"><span>Song request field</span><input type="checkbox" data-lux-bool="rsvp.allowSong" ${lux.rsvp.allowSong ? 'checked' : ''} /></div>
          ` : ''}
        `,
      });
    }
  }

  if (!mech.isCardNoel && !mech.isCardFrost) {
    scenes.push({
      num: nextNum(),
      key: 'music',
      icon: 'music',
      scroll: 'audio,#sound,#musicDock',
      title: 'Soundtrack & Audio',
      sub: lux.music.useOriginal ? 'Design Original Score' : lux.music.title,
      html: `
        <div class="switch-row">
          <div><strong style="font-size:12.5px;">Use template’s original score</strong><div style="font-size:11px;color:var(--muted);">Or switch off to pick from 30 Studio/Luxury tracks.</div></div>
          <input type="checkbox" data-lux-bool="music.useOriginal" ${lux.music.useOriginal ? 'checked' : ''} />
        </div>
        ${!lux.music.useOriginal ? `
          <div class="insp-card" style="margin-top:10px;padding:12px;">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
              <div>
                <div style="font-weight:700;font-size:13px;">${esc(lux.music.title)}</div>
                <div style="font-size:11.5px;color:var(--muted);">${esc(lux.music.artist || 'Custom track')}</div>
              </div>
              <button type="button" class="btn-soft btn-sm" id="btnLuxPickMusic">${icon('music', 13)} Choose track</button>
            </div>
          </div>
        ` : ''}
      `,
    });
  }

  ensureLuxuryExtras(lux);

  const paletteSwatches = Array.from(new Set([
    ...(theme.colors || []),
    '#4a0915',
    '#0a0a0b',
    '#f6efe4',
  ].filter(Boolean))).slice(0, 6);

  scenes.push({
    num: nextNum(),
    key: 'design',
    icon: 'wand',
    scroll: '#letter,.letter-section,main,header',
    title: 'Design, Decor & 9:16 Video',
    sub: `${lux.designEdits.letterCardStyle} · Step 4 & Step 7 styling`,
    html: `
      <div class="field">
        <label>Step 7 · Letter Card Surface</label>
        <div class="seg seg-compact">
          ${[
            ['default', 'Default'],
            ['envelope', 'Envelope'],
            ['vellum', 'Vellum'],
            ['glass', 'Glass'],
          ].map(([k, lbl]) => `
            <button type="button" class="seg-btn ${lux.designEdits.letterCardStyle === k ? 'active' : ''}" data-lux-cardstyle="${k}">${lbl}</button>
          `).join('')}
        </div>
      </div>

      <div class="field">
        <label for="inpLuxBackdropHex">Step 7 · Final-Frame Backdrop Hex</label>
        <div style="display:flex;align-items:center;gap:8px;">
          <input type="color" id="inpLuxBackdropHex" value="${esc(lux.designEdits.backdropColor || theme.bg || '#f6efe4')}" style="width:36px;height:32px;border:1px solid var(--line);border-radius:8px;padding:2px;background:var(--panel2);cursor:pointer;" />
          <input type="text" class="inp" data-lux-bind="designEdits.backdropColor" data-lux-dirty="designEdits" value="${esc(lux.designEdits.backdropColor)}" placeholder="Auto (match video end frame)" />
          ${lux.designEdits.backdropColor ? '<button type="button" class="btn-outline btn-sm" id="btnClrLuxBackdrop">Auto</button>' : ''}
        </div>
        <div class="lux-swatch-strip">
          ${paletteSwatches.map((hex) => `
            <button type="button" class="lux-hex-pill ${lux.designEdits.backdropColor === hex ? 'active' : ''}" data-lux-backdrop="${esc(hex)}" style="background:${esc(hex)};" title="Match ${esc(hex)}"></button>
          `).join('')}
        </div>
      </div>

      <div class="field">
        <label>Step 7 · Transparent Decor Overlay (PNG / Motif)</label>
        <div class="lux-decor-presets">
          ${LUXURY_DECOR_PRESETS.map((p) => `
            <button type="button" class="lux-decor-btn ${lux.designEdits.decorPreset === p.id ? 'active' : ''}" data-lux-decor-preset="${p.id}">
              <span>${p.emo}</span>
              <span>${esc(p.label)}</span>
            </button>
          `).join('')}
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-top:6px;">
          <label class="btn-outline btn-sm" style="cursor:pointer;"><span>⬆ Upload PNG Decor</span><input type="file" accept="image/png,image/webp,image/svg+xml,image/*" id="inpLuxDecor" hidden /></label>
          ${lux.designEdits.decorSrc ? '<button type="button" class="btn-outline btn-sm" id="btnClrLuxDecor">Remove</button>' : ''}
        </div>
        ${lux.designEdits.decorSrc ? `
          <div class="grid2" style="margin-top:8px;">
            <div class="field" style="margin-bottom:0;">
              <label for="selLuxDecorPos">Placement</label>
              <select id="selLuxDecorPos" class="sel" data-lux-select="designEdits.decorPosition">
                <option value="top-corners" ${lux.designEdits.decorPosition === 'top-corners' ? 'selected' : ''}>Top Corners</option>
                <option value="behind-letter" ${lux.designEdits.decorPosition === 'behind-letter' ? 'selected' : ''}>Behind Letter</option>
                <option value="hero-halo" ${lux.designEdits.decorPosition === 'hero-halo' ? 'selected' : ''}>Hero Halo</option>
              </select>
            </div>
            <div class="field" style="margin-bottom:0;">
              <label for="rngLuxDecorOp">Opacity (${Math.round((lux.designEdits.decorOpacity ?? 0.85) * 100)}%)</label>
              <input type="range" id="rngLuxDecorOp" min="0.2" max="1" step="0.05" value="${esc(lux.designEdits.decorOpacity ?? 0.85)}" />
            </div>
          </div>
        ` : ''}
      </div>

      <div class="field" style="margin-bottom:0;">
        <label>Step 4 · Custom 9:16 Grok Opening Video</label>
        <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
          <label class="btn-outline btn-sm" style="cursor:pointer;"><span>${lux.designEdits.openingVideoSrc ? 'Replace 9:16 MP4' : '⬆ Upload 9:16 MP4'}</span><input type="file" accept="video/mp4,video/webm" id="inpLuxVideo" hidden /></label>
          <label class="btn-outline btn-sm" style="cursor:pointer;"><span>${lux.designEdits.openingPosterSrc ? 'Replace Poster' : 'Upload Frame 1 Poster'}</span><input type="file" accept="image/*" id="inpLuxPoster" hidden /></label>
          ${(lux.designEdits.openingVideoSrc || lux.designEdits.openingPosterSrc) ? '<button type="button" class="btn-outline btn-sm" id="btnClrLuxVideo">Reset Original</button>' : ''}
        </div>
      </div>
    `,
  });

  scenes.push({
    num: nextNum(),
    key: 'og',
    icon: 'globe',
    scroll: '',
    title: 'WhatsApp & Social Share Card',
    sub: 'OpenGraph preview title, description & thumbnail.',
    html: `
      <div class="field"><label for="luxOgTitle">Share Title</label><input id="luxOgTitle" class="inp"${dirAttr} data-lux-bind="og.title" value="${esc(lux.og.title)}" placeholder="${esc(schema.name)}" /></div>
      <div class="field"><label for="luxOgDesc">Share Description</label><input id="luxOgDesc" class="inp"${dirAttr} data-lux-bind="og.description" value="${esc(lux.og.description)}" placeholder="${esc(schema.tagline || theme.mood?.en || '')}" /></div>
      <div class="photo-box">
        <div class="cover-thumb"><img src="${esc(lux.og.dataUrl || lux.og.defaultSrc)}" alt="Share thumbnail" /></div>
        <label class="btn-outline btn-sm" style="cursor:pointer;"><span>Upload share image</span><input type="file" accept="image/*" id="inpLuxOg" hidden /></label>
      </div>
    `,
  });

  const orderedScenes = applyLuxurySceneOrder(lux, scenes);
  return { scenes: orderedScenes, theme, schema };
}

const FIXED_LUX_SCENE_KEYS = new Set([
  'intro', 'names', 'noelCard', 'noelBody', 'frostGlass', 'frostPoem',
  'momCover', 'momLocket', 'momGifts', 'albumCover', 'albumStamps', 'albumTree',
  'albumLast', 'carouselIntro', 'carouselLetter', 'carouselWish',
]);

export const LUXURY_DECOR_PRESETS = [
  {
    id: 'wax-seal',
    emo: '💮',
    label: 'Wax Seal',
    dataUrl: `data:image/svg+xml;utf8,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><defs><radialGradient id="g" cx="35%" cy="35%"><stop offset="0%" stop-color="#b91c1c"/><stop offset="100%" stop-color="#5c0b16"/></radialGradient></defs><path fill="url(#g)" d="M60 8c9 0 15 6 23 5s14 7 18 14 2 15 6 22-3 15-3 23-8 14-14 19-16 4-23 7-15-4-23-4-14-7-19-13-4-15-7-23 4-15 4-23 8-14 15-18 15-4 23-9z"/><circle cx="60" cy="60" r="34" fill="none" stroke="#f3d78a" stroke-opacity=".65" stroke-width="2"/><text x="60" y="67" text-anchor="middle" fill="#f9ecc8" font-family="Georgia,serif" font-size="22" font-style="italic">OTL</text></svg>')}`,
  },
  {
    id: 'botanical',
    emo: '🌿',
    label: 'Botanicals',
    dataUrl: `data:image/svg+xml;utf8,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 120" fill="none" stroke="#c89b54" stroke-width="2"><path d="M18 106C52 84 96 48 142 16" stroke-linecap="round"/><ellipse cx="52" cy="70" rx="14" ry="7" transform="rotate(-35 52 70)" fill="#c89b54" fill-opacity=".22"/><ellipse cx="88" cy="48" rx="15" ry="7" transform="rotate(-30 88 48)" fill="#c89b54" fill-opacity=".22"/><ellipse cx="70" cy="84" rx="14" ry="7" transform="rotate(15 70 84)" fill="#c89b54" fill-opacity=".18"/><ellipse cx="110" cy="58" rx="14" ry="7" transform="rotate(18 110 58)" fill="#c89b54" fill-opacity=".18"/><circle cx="136" cy="22" r="5" fill="#f3d78a"/></svg>')}`,
  },
  {
    id: 'starburst',
    emo: '✦',
    label: 'Starburst',
    dataUrl: `data:image/svg+xml;utf8,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" fill="#d4af5f"><path d="M60 10L66 50L106 56L66 62L60 102L54 62L14 56L54 50Z" fill-opacity=".75"/><path d="M94 18L97 30L109 33L97 36L94 48L91 36L79 33L91 30Z" fill-opacity=".6"/><circle cx="28" cy="26" r="3" fill-opacity=".65"/></svg>')}`,
  },
];

export function ensureLuxuryExtras(lux) {
  if (!lux || typeof lux !== 'object') return lux;
  lux.dirty = lux.dirty || {};
  if (lux.dirty.designEdits === undefined) lux.dirty.designEdits = false;
  if (lux.dirty.sceneOrder === undefined) lux.dirty.sceneOrder = false;
  if (lux.dirty.enabledScenes === undefined) lux.dirty.enabledScenes = false;

  lux.enabledScenes = lux.enabledScenes && typeof lux.enabledScenes === 'object' ? { ...lux.enabledScenes } : {};
  if (!Array.isArray(lux.sceneOrder)) lux.sceneOrder = [];

  lux.designEdits = {
    backdropColor: '',
    letterCardStyle: 'default',
    decorSrc: '',
    decorPreset: '',
    decorPosition: 'top-corners',
    decorOpacity: 0.85,
    openingVideoSrc: '',
    openingPosterSrc: '',
    ...(lux.designEdits || {}),
  };

  if (lux.rsvp && typeof lux.rsvp === 'object') {
    if (!lux.rsvp.acceptCta) lux.rsvp.acceptCta = "Yes, I'm in";
    if (!lux.rsvp.declineCta) lux.rsvp.declineCta = "No, I'm out";
  }

  if (!Array.isArray(lux.guideDone)) lux.guideDone = [];
  lux.lastCheckQa = {
    openedIntro: false,
    checkedDetails: false,
    testedRsvpYes: false,
    testedRsvpNo: false,
    checkedIncognito: false,
    ...(lux.lastCheckQa || {}),
  };

  if (!lux.aiWorkflow || typeof lux.aiWorkflow !== 'object') {
    lux.aiWorkflow = getDefaultLuxuryWorkflow(lux);
  }
  return lux;
}

export function getDefaultLuxuryWorkflow(lux) {
  const theme = getTheme(lux?.themeSlug || 'otl:ruby-hour');
  const names = lux?.category === 'card'
    ? (lux?.cardExtras?.recipient || 'Dearest Guest')
    : ([lux?.hero?.primaryName, lux?.hero?.secondaryName].filter(Boolean).join(' & ') || 'Our Celebration');
  const dateStr = lux?.scheduleDate?.dateLabel || lux?.scheduleDate?.mainDate || '2027-06-12';
  const venueStr = [lux?.venue?.name, lux?.venue?.address].filter(Boolean).join(', ') || 'Destination Estate';
  const paletteStr = (theme.colors || ['#4a0915', '#d9b47c', '#f7eee6']).slice(0, 4).join(', ');
  return {
    brief: [
      `Occasion: ${lux?.category || 'wedding'} (${theme.name})`,
      `Names: ${names}`,
      `Date & Time: ${dateStr} · ${lux?.scheduleDate?.mainTime || '18:00'}`,
      `Place: ${venueStr}`,
      `Mood: ${theme.mood?.en || 'Tactile luxury editorial reveal'}`,
      `Goal: Confirm attendance cleanly ("Yes, I'm in" / "No, I'm out") + Add to Calendar.`,
    ].join('\n'),
    scriptScenes: [
      `Scene 1: Vertical 9:16 frame filled with ${theme.name} hero material in quiet light.`,
      'Scene 2: Subtle light sweeps across the central clasp/seal as anticipation builds.',
      'Scene 3: The focal seal opens cleanly without hard cuts.',
      'Scene 4: Delicate atmosphere separates smoothly in depth.',
      `Scene 5: Calm uncluttered final surface reserved cleanly for "${names}" & "${dateStr}".`,
    ],
    storyboardPrompts: [
      `Frame 1: Macro vertical 9:16 studio photograph of ${theme.name} centerpiece. Palette: ${paletteStr}. Zero text, no borders.`,
      `Frame 2: Mid-opening 9:16 vertical frame with matching light & angle as clasp unlocks. Palette: ${paletteStr}. Zero text.`,
      `Frame 3: Calm clean 9:16 final resting surface from the same angle with generous negative space for HTML typography.`,
    ],
    grokPrompt: [
      'Create a vertical 9:16 video as one continuous shot, a single take. No camera cuts.',
      '1. Start filled with @image 1 in stillness.',
      '2. After ~2 seconds, transition smoothly through @image 2 with soft motion.',
      '3. Settle cleanly onto @image 3, keeping light, camera angle, and palette identical so HTML text sits over an uncluttered frame.',
    ].join('\n'),
  };
}

export function validateLuxuryState(lux) {
  if (!lux) return [];
  ensureLuxuryExtras(lux);
  const missing = [];
  if (lux.category === 'card') {
    const headline = String(lux.cardExtras?.headline || lux.noelCard?.title || lux.frostPoem?.greeting || lux.hero?.primaryName || '').trim();
    if (!headline) missing.push({ sec: 'intro', label: 'Card greeting headline', selector: '#luxCardHead' });
  } else {
    if (!String(lux.hero?.primaryName || '').trim()) {
      missing.push({ sec: 'names', label: 'Primary name', selector: '#luxPrimary' });
    }
    if (!String(lux.scheduleDate?.mainDate || '').trim()) {
      missing.push({ sec: 'date', label: 'Main event date', selector: '#luxDate' });
    }
    if (lux.enabledScenes?.venue !== false && !String(lux.venue?.name || '').trim()) {
      missing.push({ sec: 'venue', label: 'Venue name', selector: '#luxVenueName' });
    }
  }
  return missing;
}

function applyLuxurySceneOrder(lux, scenes) {
  const fixed = [];
  const movable = [];
  for (const sc of scenes) {
    sc.fixed = FIXED_LUX_SCENE_KEYS.has(sc.key);
    sc.toggleable = !sc.fixed && sc.key !== 'og';
    if (sc.fixed) fixed.push(sc);
    else movable.push(sc);
  }
  const byKey = new Map(movable.map((s) => [s.key, s]));
  const nextOrder = [];
  for (const k of lux.sceneOrder || []) {
    if (byKey.has(k) && !nextOrder.includes(k)) nextOrder.push(k);
  }
  for (const s of movable) {
    if (!nextOrder.includes(s.key)) nextOrder.push(s.key);
  }
  lux.sceneOrder = nextOrder;
  const ordered = [...fixed, ...nextOrder.map((k) => byKey.get(k)).filter(Boolean)];
  const missingKeys = new Set(validateLuxuryState(lux).map((m) => m.sec));
  return ordered.map((sc, idx) => ({
    ...sc,
    num: String(idx + 1).padStart(2, '0'),
    warn: missingKeys.has(sc.key),
  }));
}

export function renderLuxuryLeftPanel({
  root,
  lux,
  selectedScene,
  onSwitchCategory,
  onSelectScene,
  onScrollScene,
  onSwitchMaker,
  onMoveScene,
  onToggleScene,
  onOpenQuickPrompt,
  onOpenGuide,
}) {
  ensureLuxuryExtras(lux);
  const { scenes, theme, schema } = buildLuxuryScenes(lux);
  const catCount = {
    wedding: getLuxuryTemplatesByCategory('wedding').length,
    birthday: getLuxuryTemplatesByCategory('birthday').length,
    card: getLuxuryTemplatesByCategory('card').length,
  };
  const activeKey = scenes.some((s) => s.key === selectedScene) ? selectedScene : scenes[0]?.key;
  const enabled = lux.enabledScenes || {};
  const movableKeys = scenes.filter((s) => !s.fixed).map((s) => s.key);
  const toggleableScenes = scenes.filter((s) => s.toggleable);
  const missing = validateLuxuryState(lux);
  const totalReq = lux.category === 'card' ? 1 : 3;
  const doneReq = Math.max(0, totalReq - missing.length);

  const rowsHtml = scenes.map((sc) => {
    const isOn = sc.fixed || sc.key === 'og' || enabled[sc.key] !== false;
    const mvIdx = movableKeys.indexOf(sc.key);
    const actionsHtml = !sc.fixed ? `
      <div class="w-acts">
        <button type="button" class="icon-btn" data-lux-move="${sc.key}:-1" title="Move up" ${mvIdx <= 0 ? 'disabled' : ''}>${icon('arrowUp', 12)}</button>
        <button type="button" class="icon-btn" data-lux-move="${sc.key}:1" title="Move down" ${mvIdx < 0 || mvIdx >= movableKeys.length - 1 ? 'disabled' : ''}>${icon('arrowDown', 12)}</button>
        ${sc.toggleable ? `<button type="button" class="icon-btn" data-lux-toggle="${sc.key}" title="${isOn ? 'Hide scene' : 'Show scene'}">${isOn ? icon('eye', 12) : icon('eyeOff', 12)}</button>` : ''}
      </div>
    ` : (sc.scroll ? `<div class="w-acts"><button type="button" class="icon-btn" data-lux-jump="${esc(sc.scroll)}" title="Scroll live canvas">${icon('arrowUpRight', 12)}</button></div>` : '');

    return `
      <div class="w-row ${activeKey === sc.key ? 'active' : ''} ${!isOn ? 'disabled' : ''} ${sc.warn ? 'is-warn' : ''}" data-lux-scene="${esc(sc.key)}" data-lux-scroll="${esc(sc.scroll)}">
        <div class="w-row-l">
          <span class="w-idx">${esc(sc.num)}</span>
          <div style="min-width:0;">
            <div class="w-name">${icon(sc.icon, 13)} <span>${esc(sc.title)}</span>${sc.warn ? '<span class="bq-warn-dot" title="Needs attention"></span>' : ''}</div>
            <div class="w-sub">${esc(sc.sub)}</div>
          </div>
        </div>
        ${actionsHtml}
      </div>
    `;
  }).join('');

  const paletteHtml = toggleableScenes.map((sc) => {
    const isOn = enabled[sc.key] !== false;
    return `
      <button type="button" class="pal-chip ${isOn ? 'on' : ''}" data-lux-toggle="${sc.key}">
        <span style="display:inline-flex;align-items:center;gap:5px;">${icon(sc.icon, 12)} ${esc(sc.title.split(/[&,]/)[0].trim())}</span>
        <span>${isOn ? icon('check', 11) : icon('plus', 11)}</span>
      </button>
    `;
  }).join('');

  root.innerHTML = `
    <div class="maker-dock">
      <div class="pane-kicker" style="margin-bottom:6px;">MAKER CATEGORIES</div>
      <div class="maker-btn-grid" role="group" aria-label="Maker categories">
        <button type="button" class="maker-cat-btn" id="sbMakerMinBtn" data-sb-maker="minimalism">
          <span class="mc-ico">${icon('sparkles', 13)}</span>
          <span class="mc-txt">
            <strong>Minimalism</strong>
            <small>Editorial stages</small>
          </span>
        </button>
        <button type="button" class="maker-cat-btn" id="sbMakerBqBtn" data-sb-maker="baroque">
          <span class="mc-ico">${icon('layers', 13)}</span>
          <span class="mc-txt">
            <strong>Baroque</strong>
            <small>50 Studio</small>
          </span>
        </button>
        <button type="button" class="maker-cat-btn active" id="sbMakerLuxBtn" data-sb-maker="luxury">
          <span class="mc-ico">${icon('crown', 13)}</span>
          <span class="mc-txt">
            <strong>Luxury</strong>
            <small>31 Bespoke</small>
          </span>
        </button>
      </div>
    </div>

    <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin-bottom:10px;" role="tablist" aria-label="Luxury category">
      <button type="button" class="bq-occ-btn ${lux.category === 'wedding' ? 'active' : ''}" data-lux-cat="wedding" style="justify-content:center;padding:6px 4px;font-size:11px;">Wed (${catCount.wedding})</button>
      <button type="button" class="bq-occ-btn ${lux.category === 'birthday' ? 'active' : ''}" data-lux-cat="birthday" style="justify-content:center;padding:6px 4px;font-size:11px;">Bday (${catCount.birthday})</button>
      <button type="button" class="bq-occ-btn ${lux.category === 'card' ? 'active' : ''}" data-lux-cat="card" style="justify-content:center;padding:6px 4px;font-size:11px;">Cards (${catCount.card})</button>
    </div>

    <div class="insp-card" style="padding:10px;display:flex;gap:10px;align-items:center;margin-bottom:10px;">
      <img src="${esc(schema.coverLocal || theme.coverLocal)}" alt="${esc(schema.name)}" style="width:46px;height:62px;object-fit:cover;border-radius:10px;flex-shrink:0;" />
      <div style="min-width:0;">
        <div style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:.08em;color:var(--acc-deep);">LUXURY · ${esc(schema.name)}${lux.lang !== 'en' ? ` (${lux.lang.toUpperCase()})` : ''}</div>
        <div style="font-size:11.5px;color:var(--muted);line-height:1.35;margin-top:2px;">${esc(schema.tagline || theme.mood?.en || '')}</div>
      </div>
    </div>

    <div class="pane-kicker" style="margin:8px 0 6px;display:flex;justify-content:space-between;align-items:center;">
      <span>LUXURY SCENES (${scenes.length})</span>
      <span class="pill-count">${doneReq}/${totalReq} req</span>
    </div>

    <div class="widget-list">${rowsHtml}</div>

    <div class="widget-palette">
      <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.08em;color:var(--muted);">
        Scenes Palette (Toggle On / Off)
      </div>
      <div class="palette-grid">${paletteHtml}</div>
    </div>

    <div class="bq-side-card">
      <button type="button" class="btn-outline" id="luxAiBriefBtn" style="width:100%;justify-content:center;gap:6px;">
        ${icon('sparkles', 14)}
        <span>Generate Luxury Invite with AI</span>
      </button>
      <button type="button" class="bq-yt-tip" id="luxOpenGuideBtn" style="width:100%;cursor:pointer;">
        <span>📖</span>
        <span>ON THE LIST · 8-Step Scratch Guide</span>
        <span class="t-pill">Open →</span>
      </button>
    </div>
  `;

  root.querySelectorAll('[data-sb-maker]').forEach((btn) => {
    btn.addEventListener('click', () => onSwitchMaker?.(btn.getAttribute('data-sb-maker')));
  });
  root.querySelectorAll('[data-lux-cat]').forEach((btn) => {
    btn.addEventListener('click', () => onSwitchCategory?.(btn.getAttribute('data-lux-cat')));
  });
  root.querySelectorAll('[data-lux-scene]').forEach((row) => {
    row.addEventListener('click', (e) => {
      if (e.target.closest('[data-lux-move], [data-lux-toggle], [data-lux-jump]')) return;
      const k = row.getAttribute('data-lux-scene');
      const sel = row.getAttribute('data-lux-scroll') || '';
      onSelectScene?.(k, sel);
    });
  });
  root.querySelectorAll('[data-lux-move]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const [key, dir] = btn.getAttribute('data-lux-move').split(':');
      onMoveScene?.(key, Number(dir));
    });
  });
  root.querySelectorAll('[data-lux-toggle]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      onToggleScene?.(btn.getAttribute('data-lux-toggle'));
    });
  });
  root.querySelectorAll('[data-lux-jump]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      onScrollScene?.(btn.getAttribute('data-lux-jump') || '');
    });
  });
  root.querySelector('#luxAiBriefBtn')?.addEventListener('click', () => onOpenQuickPrompt?.());
  root.querySelector('#luxOpenGuideBtn')?.addEventListener('click', () => onOpenGuide?.());

  return activeKey;
}

export function renderLuxuryInspector({ root, lux, selectedScene, callbacks }) {
  ensureLuxuryExtras(lux);
  const { scenes, schema } = buildLuxuryScenes(lux);
  const activeIdx = Math.max(0, scenes.findIndex((s) => s.key === selectedScene));
  const activeScene = scenes[activeIdx] || scenes[0];
  if (!activeScene) return;
  const prevSec = scenes[activeIdx - 1];
  const nextSec = scenes[activeIdx + 1];

  root.innerHTML = `
    <div class="insp-head" style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">
      <div>
        <div class="card-kicker" style="margin-bottom:4px;">SCENE ${esc(activeScene.num)} OF ${String(scenes.length).padStart(2, '0')}</div>
        <h3>${esc(activeScene.title)}</h3>
        <p>${esc(activeScene.sub)}</p>
      </div>
      <div class="bq-nav-pair">
        <button type="button" class="btn-outline btn-xs" id="btnLuxPrevSec" ${prevSec ? '' : 'disabled'}>‹ Prev</button>
        <button type="button" class="btn-outline btn-xs" id="btnLuxNextSec" ${nextSec ? '' : 'disabled'}>Next ›</button>
      </div>
    </div>
    <div class="insp-card">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px;">
        <h3 class="insp-title" style="margin:0;"><span class="ico-circle">${icon(activeScene.icon, 14)}</span> ${esc(activeScene.title)}</h3>
        ${activeScene.scroll ? `<button type="button" class="btn-outline btn-sm" id="btnLuxJumpActive">View ${icon('arrowUpRight', 11)}</button>` : ''}
      </div>
      ${activeScene.html}
    </div>
    <div class="insp-card" style="padding:12px;">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
        <span style="font-size:11.5px;color:var(--muted);">Editing <strong>${esc(schema.name)}</strong> (${scenes.length} bespoke scenes)</span>
        <button type="button" class="btn-outline btn-sm" id="btnLuxResetTemplate">Reset Defaults</button>
      </div>
    </div>
  `;

  root.querySelector('#btnLuxPrevSec')?.addEventListener('click', () => {
    if (prevSec) callbacks.onSelectScene?.(prevSec.key, prevSec.scroll);
  });
  root.querySelector('#btnLuxNextSec')?.addEventListener('click', () => {
    if (nextSec) callbacks.onSelectScene?.(nextSec.key, nextSec.scroll);
  });
  root.querySelector('#btnLuxJumpActive')?.addEventListener('click', () => {
    callbacks.onScrollScene(activeScene.scroll);
  });
  root.querySelector('#btnLuxResetTemplate')?.addEventListener('click', () => {
    callbacks.onResetTemplate?.();
  });

  bindLuxuryInspectorEvents(root, lux, callbacks);
}

export function bindLuxuryInspectorEvents(root, lux, callbacks) {
  const setNested = (pathStr, val) => {
    const parts = pathStr.split('.');
    let obj = lux;
    for (let i = 0; i < parts.length - 1; i += 1) obj = obj[parts[i]];
    obj[parts[parts.length - 1]] = val;
  };

  root.querySelectorAll('[data-lux-order]').forEach((btn) => {
    btn.addEventListener('click', () => {
      lux.hero.displayOrder = btn.getAttribute('data-lux-order');
      lux.dirty.names = true;
      callbacks.onRerender();
      callbacks.onLiveChange('names');
    });
  });

  root.querySelectorAll('[data-lux-bind]').forEach((el) => {
    el.addEventListener('input', (e) => {
      const bindPath = el.getAttribute('data-lux-bind');
      const dirtyKey = el.getAttribute('data-lux-dirty');
      setNested(bindPath, e.target.value);
      if (dirtyKey) lux.dirty[dirtyKey] = true;
      callbacks.onLiveChange(dirtyKey || 'names');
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
    lux.programme.push({ id: `prog_${Date.now()}`, time: '21:00', title: 'Celebration', note: 'Dancing & music' });
    lux.dirty.programme = true;
    callbacks.onRerender();
    callbacks.onLiveChange('programme');
  });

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
    lux.detailsFaq.push({ id: `faq_${Date.now()}`, title: 'New question', text: 'Helpful detail for guests.' });
    lux.dirty.detailsFaq = true;
    callbacks.onRerender();
    callbacks.onLiveChange('faq');
  });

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

  // Step 4 & Step 7 Design, Decor & 9:16 Video bindings
  root.querySelectorAll('[data-lux-cardstyle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      lux.designEdits.letterCardStyle = btn.getAttribute('data-lux-cardstyle');
      lux.dirty.designEdits = true;
      callbacks.onRerender();
      callbacks.onLiveChange('designEdits', '#letter,.letter-section');
    });
  });

  root.querySelector('#inpLuxBackdropHex')?.addEventListener('input', (e) => {
    lux.designEdits.backdropColor = e.target.value;
    lux.dirty.designEdits = true;
    const textInp = root.querySelector('[data-lux-bind="designEdits.backdropColor"]');
    if (textInp) textInp.value = e.target.value;
    callbacks.onLiveChange('designEdits');
  });
  root.querySelectorAll('[data-lux-backdrop]').forEach((btn) => {
    btn.addEventListener('click', () => {
      lux.designEdits.backdropColor = btn.getAttribute('data-lux-backdrop') || '';
      lux.dirty.designEdits = true;
      callbacks.onRerender();
      callbacks.onLiveChange('designEdits');
    });
  });
  root.querySelector('#btnClrLuxBackdrop')?.addEventListener('click', () => {
    lux.designEdits.backdropColor = '';
    lux.dirty.designEdits = true;
    callbacks.onRerender();
    callbacks.onLiveChange('designEdits');
  });

  root.querySelectorAll('[data-lux-decor-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-lux-decor-preset');
      const preset = LUXURY_DECOR_PRESETS.find((p) => p.id === id);
      if (lux.designEdits.decorPreset === id) {
        lux.designEdits.decorPreset = '';
        lux.designEdits.decorSrc = '';
      } else if (preset) {
        lux.designEdits.decorPreset = preset.id;
        lux.designEdits.decorSrc = preset.dataUrl;
      }
      lux.dirty.designEdits = true;
      callbacks.onRerender();
      callbacks.onLiveChange('designEdits');
    });
  });

  root.querySelector('#inpLuxDecor')?.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      lux.designEdits.decorPreset = 'custom';
      lux.designEdits.decorSrc = String(reader.result || '');
      lux.dirty.designEdits = true;
      callbacks.onRerender();
      callbacks.onLiveChange('designEdits');
    };
    reader.readAsDataURL(file);
  });
  root.querySelector('#btnClrLuxDecor')?.addEventListener('click', () => {
    lux.designEdits.decorPreset = '';
    lux.designEdits.decorSrc = '';
    lux.dirty.designEdits = true;
    callbacks.onRerender();
    callbacks.onLiveChange('designEdits');
  });
  root.querySelector('[data-lux-select="designEdits.decorPosition"]')?.addEventListener('change', (e) => {
    lux.designEdits.decorPosition = e.target.value;
    lux.dirty.designEdits = true;
    callbacks.onLiveChange('designEdits');
  });
  root.querySelector('#rngLuxDecorOp')?.addEventListener('input', (e) => {
    lux.designEdits.decorOpacity = Number(e.target.value);
    lux.dirty.designEdits = true;
    callbacks.onLiveChange('designEdits');
  });

  root.querySelector('#inpLuxVideo')?.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      lux.designEdits.openingVideoSrc = String(reader.result || '');
      lux.dirty.designEdits = true;
      callbacks.onRerender();
      callbacks.onLiveChange('designEdits');
    };
    reader.readAsDataURL(file);
  });
  root.querySelector('#inpLuxPoster')?.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      lux.designEdits.openingPosterSrc = String(reader.result || '');
      lux.dirty.designEdits = true;
      callbacks.onRerender();
      callbacks.onLiveChange('designEdits');
    };
    reader.readAsDataURL(file);
  });
  root.querySelector('#btnClrLuxVideo')?.addEventListener('click', () => {
    lux.designEdits.openingVideoSrc = '';
    lux.designEdits.openingPosterSrc = '';
    lux.dirty.designEdits = true;
    callbacks.onRerender();
    callbacks.onLiveChange('designEdits');
  });
}

export function mergeAiPatchIntoLuxury(lux, patch) {
  if (!patch || typeof patch !== 'object') return lux;
  const src = patch.luxuryPatch || patch;

  if (src.theme && typeof src.theme === 'string' && src.theme.startsWith('otl:') && src.theme !== lux.themeSlug) {
    lux.themeSlug = src.theme;
  }
  if (src.names) {
    if (src.names.name1) lux.hero.primaryName = src.names.name1;
    if (src.names.name2 !== undefined) lux.hero.secondaryName = src.names.name2;
    if (lux.hero.primaryName && lux.hero.secondaryName && lux.category === 'wedding') {
      lux.hero.monogram = `${lux.hero.primaryName[0]} & ${lux.hero.secondaryName[0]}`;
    }
    if (src.names.forGuestPrefix && lux.forGuest) lux.forGuest = src.names.forGuestPrefix;
    lux.dirty.names = true;
  }
  if (src.intro) {
    if (src.intro.cue) lux.intro.cueText = src.intro.cue;
    lux.dirty.intro = true;
  }
  if (src.date) {
    if (src.date.iso) lux.scheduleDate.mainDate = src.date.iso;
    if (src.date.display) lux.scheduleDate.dateLabel = src.date.display;
    lux.dirty.date = true;
  }
  if (src.letter) {
    if (src.letter.heading) lux.letter.heading = src.letter.heading;
    if (src.letter.body) lux.letter.body = src.letter.body;
    if (src.letter.signoff) lux.letter.signature = src.letter.signoff;
    lux.dirty.letter = true;
  }
  if (src.venue) {
    if (src.venue.name) lux.venue.name = src.venue.name;
    if (src.venue.address) lux.venue.address = src.venue.address;
    lux.dirty.venue = true;
  }
  if (Array.isArray(src.programme)) {
    lux.programme = src.programme.map((p, i) => ({
      id: p.id || `prog_ai_${i + 1}`,
      time: p.time || '19:00',
      title: p.title || p.name || `Moment ${i + 1}`,
      note: p.note || p.desc || '',
    }));
    lux.dirty.programme = true;
  }
  if (src.dress) {
    if (src.dress.intro) lux.dress.note = src.dress.intro;
    if (src.dress.heading) lux.dress.heading = src.dress.heading;
    if (Array.isArray(src.dress.swatches)) {
      lux.dress.swatches = src.dress.swatches.map((s, idx) => (
        typeof s === 'string'
          ? { hex: s, label: lux.dress.swatches[idx]?.label || `Shade ${idx + 1}` }
          : { hex: s.hex || '#771d34', label: s.label || `Shade ${idx + 1}` }
      ));
      lux.dirty.swatches = true;
    }
    lux.dirty.dress = true;
  }
  if (Array.isArray(src.faq)) {
    lux.detailsFaq = src.faq.map((f, i) => ({
      id: f.id || `faq_ai_${i + 1}`,
      title: f.q || f.title || 'Question',
      text: f.a || f.text || '',
    }));
    lux.dirty.detailsFaq = true;
  }
  if (src.hud && lux.hudMeters?.length) {
    if (src.hud.questTitle) lux.hero.subtitle = src.hud.questTitle;
    lux.dirty.hud = true;
  }
  if (src.og) {
    if (src.og.title) lux.og.title = src.og.title;
    if (src.og.desc) lux.og.description = src.og.desc;
  }
  if (src.rsvp) {
    ensureLuxuryExtras(lux);
    if (src.rsvp.declineCta) lux.rsvp.declineCta = src.rsvp.declineCta;
    if (src.rsvp.acceptCta) lux.rsvp.acceptCta = src.rsvp.acceptCta;
    if (src.rsvp.heading) lux.rsvp.heading = src.rsvp.heading;
    lux.dirty.rsvp = true;
  }
  if (src.designEdits) {
    ensureLuxuryExtras(lux);
    Object.assign(lux.designEdits, src.designEdits);
    lux.dirty.designEdits = true;
  }
  if (patch.aiWorkflow) {
    ensureLuxuryExtras(lux);
    lux.aiWorkflow = { ...(lux.aiWorkflow || {}), ...patch.aiWorkflow };
  }
  return lux;
}

export function compileLuxuryDocument(baseHtml, lux, { editMode = false, originUrl = '', bridgeScriptText = '', selectedScene = '' } = {}) {
  ensureLuxuryExtras(lux);
  const safeJson = (v) => JSON.stringify(v).replace(/<\/script/gi, '<\\/script>');
  const siteBase = `${originUrl}/assets/luxury/sites/${lux.templateId}/`;

  const track = !lux.music.useOriginal ? getMusicTrack(lux.music.trackId) : null;
  const audioExt = track && track.file.endsWith('.m4a') ? 'm4a' : 'mp3';
  const audioSrc = lux.music.useOriginal
    ? ''
    : (lux.music.customSrc || (editMode && track ? `${originUrl}/${track.file}` : track ? `./custom-song.${audioExt}` : ''));

  const luxPayload = {
    ...lux,
    _edit: Boolean(editMode),
    _selectedScene: selectedScene || '',
    music: {
      ...lux.music,
      audioSrc,
    },
  };

  let html = String(baseHtml || '');
  if (editMode && originUrl) {
    const baseTag = `<base href="${siteBase}">`;
    const fontLinks = [
      `<link rel="stylesheet" href="${originUrl}/assets/fonts/studio-fonts.css">`,
      `<link rel="stylesheet" href="${originUrl}/assets/fonts/baroque-fonts.css">`,
      `<link rel="stylesheet" href="${originUrl}/assets/fonts/ui-fonts.css">`,
    ].join('\n  ');
    html = /<head[^>]*>/i.test(html)
      ? html.replace(/<head([^>]*)>/i, (_, attrs) => `<head${attrs}>\n  ${baseTag}\n  ${fontLinks}`)
      : `${baseTag}\n${fontLinks}\n${html}`;
  }

  const headInject = `<script>window.LUX=${safeJson(luxPayload)};<\/script>`;
  html = html.includes('</head>') ? html.replace('</head>', () => `${headInject}\n</head>`) : `${headInject}\n${html}`;

  const bridgeTag = bridgeScriptText
    ? `<script>${bridgeScriptText.replace(/<\/script/gi, '<\\/script>')}<\/script>`
    : (editMode && originUrl
        ? `<script src="${originUrl}/js/otlBridge.js"><\/script>`
        : `<script src="./otlBridge.js"><\/script>`);

  html = html.includes('</body>') ? html.replace('</body>', () => `${bridgeTag}\n</body>`) : `${html}\n${bridgeTag}`;
  return html;
}
