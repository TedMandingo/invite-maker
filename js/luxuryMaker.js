import { OTL_THEMES, MUSIC_TRACKS, getTheme } from './themes.js';
import { formatTime } from './audioEngine.js';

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
  'ruby-hour': { p1: 'Aurelia', p2: 'Sebastian', venue: 'The Hartwell Ballroom', addr: 'Chicago', dress: 'Ruby, Wine or Black Tie', letterHead: 'Dear family and friends' },
  'lilac-veil': { p1: 'Isabelle', p2: 'Alexandre', venue: 'Château de Tourreau', addr: 'Provence', dress: 'Garden Formal', letterHead: 'Written in our hearts', hasProg: true },
  'petal-epoque': { p1: 'Émilie', p2: 'James', venue: 'Château de Villette', addr: 'Condécourt, France', dress: 'Pastel Black Tie', letterHead: 'Some moments are made to be shared', hasProg: true },
  'swan-reverie': { p1: 'Charlotte', p2: 'Oliver', venue: 'Villa Balbiano', addr: 'Lake Como, Italy', dress: 'A Touch of Elegance', letterHead: 'Some things are meant to be.', hasProg: true },
  'lulwa': { p1: 'Noor', p2: 'Adam', venue: 'Jumeirah Al Qasr', addr: 'Dubai, UAE', dress: 'Pearl Ivory & Formal', letterHead: 'Save the Date', hasProg: true },
  'zahra-royale': { p1: 'Maryam', p2: 'Khalid', venue: 'Qasr Al Sarab', addr: 'Abu Dhabi, UAE', dress: 'Evening Formal', letterHead: 'You are part of our story', quote: 'Two hearts written for a lifetime.', hasProg: true },
  'carmin': { p1: 'Maria', p2: 'Victor', venue: 'Palazzo Rosso', addr: 'Genoa, Italy', dress: 'In Every Shade of Red', letterHead: 'An evening in red', hasProg: true },
  'laylat-al-omr': { p1: 'Layla', p2: 'Omar', venue: 'Emirates Palace Mandarin Oriental', addr: 'Abu Dhabi, UAE', dress: 'Gold & Midnight Formal', letterHead: 'Written with love', quote: 'With love and gratitude under the stars.', hasProg: true },
  'lotus-palace': { p1: 'Anaya Mehra', p2: 'Kabir Kapoor', venue: 'Rambagh Palace', addr: 'Jaipur, India', dress: 'Traditional Festive Attire', letterHead: 'Save the date' },
  'royal-palace': { p1: 'Ananya', p2: 'Rohan', venue: 'Taj Lake Palace', addr: 'Udaipur, India', dress: 'Royal Silk & Jewel Tones', letterHead: 'With blessings of our elders', hasProg: true },
  'arabian-veil': { p1: 'نورة', p2: 'سلطان', venue: 'Al Faisaliah', addr: 'Riyadh', dress: 'Evening Modest Formal', letterHead: 'ليلة العمر' },
  'bordeaux-lace': { p1: 'Charlotte', p2: 'James', venue: 'Villa Médicis', addr: 'Bordeaux', dress: 'Bordeaux & Cream', letterHead: 'Together with our families', hasProg: true },
  'opaline': { p1: 'Maria', p2: 'Victor', venue: 'Grand Pavilion', addr: 'Paris', dress: 'Opal & Pearl Formal', letterHead: 'Save the Date' },
  'starlight-vows': { p1: 'Vivienne', p2: 'Julian', venue: 'Observatory Conservatory', addr: 'New York', dress: 'Midnight & Metallic', letterHead: 'Under the New Year stars', hasProg: true },
  'scarlet-soiree': { p1: 'Meredith', p2: 'Vaughn', venue: 'Hartwell Hall', addr: 'Charleston', dress: 'Scarlet & Velvet', letterHead: 'Join us by candlelight' },
  'velvet-vows': { p1: 'Emily', p2: 'Jack', venue: 'The Conservatory', addr: 'London', dress: 'Deep Velvet & Ivory', letterHead: 'Dear guests' },
  'behind-the-curtain': { p1: 'Evelyn', p2: 'Grayson', venue: 'Hollowell House', addr: 'Savannah', dress: 'Red, Wine or Black', letterHead: 'Behind the curtain' },
  'love-simulator': { p1: 'Madison', p2: 'Tyler', venue: 'Magnolia Hill Estate', addr: 'Austin, TX', dress: 'Garden Pastel', letterHead: 'Level up together', hasProg: true },
  'the-show': { p1: 'Mila', p2: 'Leon', venue: 'The Glass Atelier', addr: 'Milan', dress: 'Black Tie Monochrome', letterHead: 'The show begins' },
  'vows': { p1: 'Maria', p2: 'Victor', venue: 'The Araaki Bet Place', addr: 'Florence', dress: 'Classic Ivory', letterHead: 'With all our love' },
  'lilac-waltz': { p1: 'Savannah', p2: 'Austin', venue: 'The Winter Garden', addr: 'Boston', dress: 'Silk & Lilac Formal', letterHead: 'To our dearest family and friends,', hasProg: true },
  // Birthdays (5)
  'candlelight': { p1: 'Evelyn Rose Hartley', p2: 'Turns Thirty', milestone: 'Evelyn Rose Hartley turns thirty', venue: 'Candlelight Dining Room', addr: 'London', dress: 'Red, Wine or Black', letterHead: 'Dinner by candlelight', hasProg: true },
  'the-mirror': { p1: 'Isabella', p2: "Isabella's Birthday", milestone: "Isabella's Birthday Celebration", venue: 'Atelier Mirror Room', addr: 'Paris', dress: 'Silver & Satin', letterHead: 'Reflections & champagne', hasProg: true },
  'azure-birthday': { p1: 'Margot Elise Vale', p2: 'Turns Thirty', milestone: 'Margot Elise Vale is turning Thirty', venue: 'Villa Azure', addr: 'Nice, France', dress: 'Coastal Linen & Sky Blue', letterHead: 'Celebrate with us by the sea' },
  'mis-xv': { p1: 'Lucía Valentina', p2: 'Mis XV Años', milestone: 'Lucía Valentina · Mis XV Años', venue: 'Hacienda Los Rosales', addr: 'Sevilla, España', dress: 'Formal · Rosa & Perla', letterHead: 'Una carta para ti', hasProg: true },
  'soiree': { p1: 'Sofia', p2: "Sofia's Soirée", milestone: "Sofia's Birthday Celebration", venue: 'Palazzo Velluto', addr: 'Rome, Italy', dress: 'Black Tie & Feather Accents', letterHead: 'Let us celebrate', hasProg: true },
  // Greeting cards (5)
  'christmas-carousel': { to: 'Charlotte', from: 'Emily', headline: 'My dear Charlotte,', letterHead: 'Dearest Charlotte,', body: 'Merry Christmas! May the year ahead bring you laughter, love, and a little wonder.', wish: 'Close your eyes, make a wish, then light the star.' },
  'noel': { to: 'Charlotte', from: 'Emily', headline: 'Merry Christmas', letterHead: 'With warm winter wishes', body: 'Shake the snow globe and feel the magic of Christmas.', wish: 'Wishing you warmth and joy this holiday season.' },
  'through-the-frost': { to: 'Charlotte', from: 'With love', headline: 'My dear Charlotte,', letterHead: 'A Christmas letter for you', body: 'Wipe the frost from the windowpane to reveal a warm holiday memory.', wish: 'May every winter evening glow with love.' },
  'christmas-letter-for-mom': { to: 'Mom', from: 'With love', headline: 'Merry Christmas, Mom!', letterHead: 'Merry Christmas, Mom!', body: 'Christmas always brings me back to the little things you do, like saving my favorite ornament for me to hang.', wish: 'Espresso Machine · Coffee on the balcony', voucher: 'XMAS-MOM-2027' },
  'christmas-family-album': { to: 'For our family', from: 'Mom & Dad', headline: 'The Christmas Album', letterHead: 'A letter to Mom', body: 'I found the little girl in these photographs long before I knew her as my mom. I’d know that laugh anywhere.', wish: 'One last letter tucked under the tree' },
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

export function createInitialLuxuryState(themeSlug = 'otl:ruby-hour') {
  const theme = getTheme(themeSlug);
  const id = theme.id || themeSlug.replace(/^otl:/, '');
  const category = getLuxuryCategory(theme);
  const prof = LUXURY_PROFILES[id] || LUXURY_PROFILES['ruby-hour'];
  const defaultTrack = MUSIC_TRACKS[3] || MUSIC_TRACKS[0];

  return {
    mode: 'luxury',
    themeSlug: theme.slug || `otl:${id}`,
    templateId: id,
    category,
    collapsed: {},
    dirty: {
      names: false,
      forGuest: false,
      letter: false,
      date: false,
      programme: false,
      venue: false,
      dress: false,
      swatches: false,
      detailsFaq: false,
      rsvp: false,
      photos: false,
      cardExtras: false,
      music: false,
    },

    // Personalized envelope salutation & hero
    forGuest: '',
    hero: {
      primaryName: prof.p1 || prof.to || '',
      secondaryName: prof.p2 || prof.from || '',
      displayOrder: 'a', // 'a' | 'b'
      monogram: (prof.p1 && prof.p2 && category === 'wedding')
        ? `${prof.p1[0]} & ${prof.p2[0]}`
        : '',
      eyebrow: category === 'card' ? 'Personal Holiday Keepsake' : (category === 'birthday' ? 'Save the Date' : 'Together with their families'),
      subtitle: category === 'card'
        ? (prof.body || 'Season greetings filled with warmth and magic.')
        : (category === 'birthday' ? 'join us for an unforgettable evening' : 'request the honour of your company at their wedding'),
      milestoneHeadline: prof.milestone || '',
      namesStyle: { font: '', bold: false, italic: false, color: '' },
    },

    // Personal envelope letter & quote
    letter: {
      heading: prof.letterHead || 'Dear family and friends',
      body: prof.body || 'We cannot wait to celebrate this unforgettable moment surrounded by the people we love most.',
      signature: category === 'card' ? (prof.from || 'With love') : (prof.p2 && category === 'wedding' ? `${prof.p1} & ${prof.p2}` : prof.p1 || ''),
      promiseQuote: prof.quote || 'Forever begins with you.',
    },

    // Date, unfold card & live countdown
    scheduleDate: {
      mainDate: '',
      mainTime: '18:00',
      dateLabel: '',
      showCountdown: true,
      showCalendar: category !== 'card',
    },

    // Evening programme / schedule milestones
    programme: (category === 'birthday' ? DEFAULT_PROGRAMME_BIRTHDAY : DEFAULT_PROGRAMME_WEDDING).map((x) => ({ ...x })),

    // Venue & route
    venue: {
      name: prof.venue || '',
      address: prof.addr || '',
      mapsLink: '',
      arrivalNote: 'Valet parking and shuttle service available from the main entrance.',
    },

    // Dress code & swatches
    dress: {
      heading: prof.dress || 'Black Tie',
      note: 'We invite our guests to celebrate in evening silhouettes matching our palette.',
      swatches: DEFAULT_SWATCHES.map((s) => ({ ...s })),
    },

    // Photos (hero/portrait, venue, album)
    photos: {
      portraitSrc: '',
      venueSrc: '',
      album: [],
    },

    // Good to know / Wishes & FAQ
    detailsFaq: [
      { id: 'faq_1', title: 'Gifts & Wishing Well', text: 'Your presence is the greatest gift. Should you wish to honour us, a wishing well will be available.' },
      { id: 'faq_2', title: 'Carriages & Timing', text: 'Doors open thirty minutes prior to the ceremony. Carriages at midnight.' },
    ],

    // RSVP configuration
    rsvp: {
      enabled: category !== 'card',
      heading: 'Will you join us?',
      deadlineText: 'Kindly reply before your RSVP cut-off date',
      allowPlusOne: true,
      allowDietary: true,
      allowSong: true,
      thanksMessage: 'Thank you! We are thrilled to celebrate with you.',
    },

    // Greeting card extras
    cardExtras: {
      headline: prof.headline || prof.p1 || 'Merry Christmas',
      recipient: prof.to || 'Charlotte',
      sender: prof.from || 'Emily',
      wishPrompt: prof.wish || 'Close your eyes, make a wish, then light the star.',
      voucherCode: prof.voucher || 'GIFT-2027',
      giftTitle: 'Surprise Under the Tree',
      giftNote: 'Wrapped with warmest wishes just for you.',
    },

    // Audio
    music: {
      useOriginal: true,
      trackId: defaultTrack.id,
      title: 'Design Original Score',
      artist: 'Curated Studio Audio',
      customSrc: '',
      enabled: true,
    },

    // Social Share Preview
    og: {
      title: '',
      description: '',
      source: 'cover',
      dataUrl: '',
      defaultSrc: theme.coverLocal || '/invite/otl/covers/ruby-hour.jpg',
    },
  };
}

function makeLuxuryCard(num, key, title, sub, bodyHtml, isCollapsed) {
  return `
    <article class="card ${isCollapsed ? 'collapsed' : ''}" data-sec-key="${key}">
      <button type="button" class="card-head" data-toggle-sec="${key}" aria-expanded="${!isCollapsed}">
        <span class="card-head-left">
          <span class="sec-num lux-num">${num}</span>
          <span>
            <div class="sec-title">${esc(title)}</div>
            ${sub ? `<div class="sec-sub">${esc(sub)}</div>` : ''}
          </span>
        </span>
        <svg class="chev" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>
      <div class="card-body">${bodyHtml}</div>
    </article>
  `;
}

export function renderLuxuryFormSections(root, lux, callbacks) {
  const theme = getTheme(lux.themeSlug);
  const id = lux.templateId;
  const prof = LUXURY_PROFILES[id] || {};
  const isCard = lux.category === 'card';
  const isBirthday = lux.category === 'birthday';
  const isWedding = lux.category === 'wedding';
  let n = 1;
  const cards = [];

  // Category switcher pill bar inside Luxury Maker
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
      <img class="luxury-banner-thumb" src="${esc(theme.coverLocal || '')}" alt="${esc(theme.name || id)}" loading="lazy" />
      <div class="luxury-banner-meta">
        <div class="luxury-banner-kicker">LUXURY COLLECTION · ${isCard ? 'KEEPSAKE CARD' : (isBirthday ? 'CELEBRATION' : 'BESPOKE INVITATION')}</div>
        <div class="luxury-banner-title">${esc(theme.name || id)}</div>
        <div class="luxury-banner-mood">${esc(theme.mood?.en || '')}</div>
      </div>
    </div>
  `;

  // 1. Names / Recipients & Personalized Header
  let s1Body = '';
  if (isWedding) {
    const aFirst = lux.hero.displayOrder !== 'b';
    const firstVal = aFirst ? lux.hero.primaryName : lux.hero.secondaryName;
    const secondVal = aFirst ? lux.hero.secondaryName : lux.hero.primaryName;
    s1Body = `
      <div class="field">
        <span class="lbl">Names order</span>
        <div class="seg full">
          <button type="button" class="seg-btn ${aFirst ? 'active' : ''}" data-lux-order="a">First partner left</button>
          <button type="button" class="seg-btn ${!aFirst ? 'active' : ''}" data-lux-order="b">Second partner left</button>
        </div>
      </div>
      <div class="field-row">
        <div class="field">
          <label class="lbl" for="luxP1">${aFirst ? 'Partner 1 / Groom' : 'Partner 2 / Bride'}</label>
          <input id="luxP1" class="inp" data-lux-bind="${aFirst ? 'hero.primaryName' : 'hero.secondaryName'}" data-lux-dirty="names" value="${esc(firstVal)}" placeholder="${esc(prof.p1 || 'e.g. Liam')}" />
        </div>
        <div class="field">
          <label class="lbl" for="luxP2">${aFirst ? 'Partner 2 / Bride' : 'Partner 1 / Groom'}</label>
          <input id="luxP2" class="inp" data-lux-bind="${aFirst ? 'hero.secondaryName' : 'hero.primaryName'}" data-lux-dirty="names" value="${esc(secondVal)}" placeholder="${esc(prof.p2 || 'e.g. Sophia')}" />
        </div>
      </div>
      <div class="field-row">
        <div class="field">
          <label class="lbl" for="luxMono">Seal Monogram <span class="opt">optional</span></label>
          <input id="luxMono" class="inp" data-lux-bind="hero.monogram" data-lux-dirty="names" value="${esc(lux.hero.monogram)}" placeholder="e.g. I &amp; A" />
        </div>
        <div class="field">
          <label class="lbl" for="luxGuest">Addressed to Guest <span class="opt">envelope</span></label>
          <input id="luxGuest" class="inp" data-lux-bind="forGuest" data-lux-dirty="forGuest" value="${esc(lux.forGuest)}" placeholder="e.g. For Elena" />
        </div>
      </div>
      <div class="font-bar">
        <button type="button" class="btn-soft" data-lux-font><span class="aa">Aa</span> Names font &amp; colour</button>
        <button type="button" class="btn-fmt bold ${lux.hero.namesStyle.bold ? 'active' : ''}" data-lux-fmt="bold" aria-label="Bold names">B</button>
        <button type="button" class="btn-fmt italic ${lux.hero.namesStyle.italic ? 'active' : ''}" data-lux-fmt="italic" aria-label="Italic names">I</button>
      </div>
      <div class="field">
        <label class="lbl" for="luxEyebrow">Hero line above names</label>
        <input id="luxEyebrow" class="inp" data-lux-bind="hero.eyebrow" data-lux-dirty="names" value="${esc(lux.hero.eyebrow)}" />
      </div>
      <div class="field">
        <label class="lbl" for="luxSub">Invitation subtitle</label>
        <input id="luxSub" class="inp" data-lux-bind="hero.subtitle" data-lux-dirty="names" value="${esc(lux.hero.subtitle)}" />
      </div>
    `;
  } else if (isBirthday) {
    s1Body = `
      <div class="field-row">
        <div class="field">
          <label class="lbl" for="luxP1">Honoree / Birthday Star</label>
          <input id="luxP1" class="inp" data-lux-bind="hero.primaryName" data-lux-dirty="names" value="${esc(lux.hero.primaryName)}" placeholder="${esc(prof.p1 || 'Name')}" />
        </div>
        <div class="field">
          <label class="lbl" for="luxGuest">Addressed to Guest <span class="opt">envelope</span></label>
          <input id="luxGuest" class="inp" data-lux-bind="forGuest" data-lux-dirty="forGuest" value="${esc(lux.forGuest)}" placeholder="e.g. Dear Sofia" />
        </div>
      </div>
      <div class="field">
        <label class="lbl" for="luxMile">Celebration Headline</label>
        <input id="luxMile" class="inp" data-lux-bind="hero.milestoneHeadline" data-lux-dirty="names" value="${esc(lux.hero.milestoneHeadline)}" placeholder="e.g. Turns Thirty / Mis XV Años" />
      </div>
      <div class="font-bar">
        <button type="button" class="btn-soft" data-lux-font><span class="aa">Aa</span> Display font &amp; colour</button>
        <button type="button" class="btn-fmt bold ${lux.hero.namesStyle.bold ? 'active' : ''}" data-lux-fmt="bold">B</button>
        <button type="button" class="btn-fmt italic ${lux.hero.namesStyle.italic ? 'active' : ''}" data-lux-fmt="italic">I</button>
      </div>
    `;
  } else {
    s1Body = `
      <div class="field">
        <label class="lbl" for="luxCardHead">Card Headline</label>
        <input id="luxCardHead" class="inp" data-lux-bind="cardExtras.headline" data-lux-dirty="cardExtras" value="${esc(lux.cardExtras.headline)}" />
      </div>
      <div class="field-row">
        <div class="field">
          <label class="lbl" for="luxTo">Recipient ("To")</label>
          <input id="luxTo" class="inp" data-lux-bind="cardExtras.recipient" data-lux-dirty="cardExtras" value="${esc(lux.cardExtras.recipient)}" />
        </div>
        <div class="field">
          <label class="lbl" for="luxFrom">Signed By ("From")</label>
          <input id="luxFrom" class="inp" data-lux-bind="cardExtras.sender" data-lux-dirty="cardExtras" value="${esc(lux.cardExtras.sender)}" />
        </div>
      </div>
    `;
  }
  cards.push(makeLuxuryCard(n++, 'names', isCard ? 'Recipient, sender & card title' : (isBirthday ? 'Celebrant & envelope greeting' : 'Couple, monogram & envelope greeting'), 'Binds directly into hero, seal, and letter signature.', s1Body, !!lux.collapsed.names));

  // 2. Personal Envelope Letter & Quote
  const s2Body = `
    <div class="field">
      <label class="lbl" for="luxLetHead">Letter Salutation / Heading</label>
      <input id="luxLetHead" class="inp" data-lux-bind="letter.heading" data-lux-dirty="letter" value="${esc(lux.letter.heading)}" />
    </div>
    <div class="field">
      <label class="lbl" for="luxLetBody">Personal Message Inside the Envelope</label>
      <textarea id="luxLetBody" class="ta" rows="4" data-lux-bind="letter.body" data-lux-dirty="letter">${esc(lux.letter.body)}</textarea>
    </div>
    <div class="field-row">
      <div class="field">
        <label class="lbl" for="luxLetSig">Letter Signature</label>
        <input id="luxLetSig" class="inp" data-lux-bind="letter.signature" data-lux-dirty="letter" value="${esc(lux.letter.signature)}" />
      </div>
      ${prof.quote ? `
        <div class="field">
          <label class="lbl" for="luxQuote">Blessing / Promise Quote</label>
          <input id="luxQuote" class="inp" data-lux-bind="letter.promiseQuote" data-lux-dirty="letter" value="${esc(lux.letter.promiseQuote)}" />
        </div>
      ` : ''}
    </div>
  `;
  cards.push(makeLuxuryCard(n++, 'letter', 'Personal letter & note', 'Appears on the unfolded card or embroidered page.', s2Body, !!lux.collapsed.letter));

  // 3. Date, Unfold Card & Countdown (for invitations / celebrations / holiday album)
  if (!isCard || id === 'christmas-family-album') {
    const s3Body = `
      <div class="field-row">
        <div class="field">
          <label class="lbl" for="luxDate">Event Date <span class="req">*</span></label>
          <input id="luxDate" type="date" class="inp" data-lux-bind="scheduleDate.mainDate" data-lux-dirty="date" value="${esc(lux.scheduleDate.mainDate)}" />
        </div>
        <div class="field">
          <label class="lbl" for="luxTime">Start Time</label>
          <input id="luxTime" type="time" class="inp" data-lux-bind="scheduleDate.mainTime" data-lux-dirty="date" value="${esc(lux.scheduleDate.mainTime)}" />
        </div>
      </div>
      <div class="field">
        <label class="lbl" for="luxDateLbl">Custom Date Text <span class="opt">optional override</span></label>
        <input id="luxDateLbl" class="inp" data-lux-bind="scheduleDate.dateLabel" data-lux-dirty="date" value="${esc(lux.scheduleDate.dateLabel)}" placeholder="e.g. Saturday, 12 June 2027 · 18:00" />
      </div>
      <div class="tog-row">
        <div>
          <div class="tog-title">Live countdown timer</div>
          <div class="tog-sub">Updates template countdown days/hours/mins to your event date.</div>
        </div>
        <label class="switch">
          <input type="checkbox" data-lux-bool="scheduleDate.showCountdown" ${lux.scheduleDate.showCountdown ? 'checked' : ''} />
          <span class="slider"></span>
        </label>
      </div>
      ${!isCard ? `
        <div class="tog-row">
          <div>
            <div class="tog-title">Show “Save to Calendar” button</div>
            <div class="tog-sub">Generates an interactive Google Calendar link for guests.</div>
          </div>
          <label class="switch">
            <input type="checkbox" data-lux-bool="scheduleDate.showCalendar" ${lux.scheduleDate.showCalendar ? 'checked' : ''} />
            <span class="slider"></span>
          </label>
        </div>
      ` : ''}
    `;
    cards.push(makeLuxuryCard(n++, 'date', 'Date, unfold reveal & countdown', 'Powers the calendar grid, ribbon/scratch reveal, and live timer.', s3Body, !!lux.collapsed.date));
  }

  // 4. Evening Programme / Timeline (Weddings & Birthdays with programme)
  if (!isCard) {
    const progHtml = lux.programme.map((item, idx) => `
      <div class="fn-row" data-lux-prog-idx="${idx}">
        <div class="lux-prog-grid">
          <input class="inp" data-prog-field="time" data-prog-idx="${idx}" value="${esc(item.time)}" placeholder="18:00" />
          <input class="inp" data-prog-field="title" data-prog-idx="${idx}" value="${esc(item.title)}" placeholder="Ceremony / Dinner" />
          <button type="button" class="btn-icon danger" data-lux-del-prog="${idx}" aria-label="Remove milestone">✕</button>
        </div>
        <input class="inp lux-prog-note" data-prog-field="note" data-prog-idx="${idx}" value="${esc(item.note)}" placeholder="Short note or detail..." />
      </div>
    `).join('');
    const s4Body = `
      <div class="fn-list">${progHtml}</div>
      <button type="button" class="btn-soft full" id="btnLuxAddProg">+ Add programme milestone</button>
    `;
    cards.push(makeLuxuryCard(n++, 'programme', 'Evening programme & timeline', 'Customize hours, fan cards, dance card or celebration moments.', s4Body, !!lux.collapsed.programme));
  }

  // 5. Venue & Google Maps Route
  if (!isCard) {
    const s5Body = `
      <div class="field">
        <label class="lbl" for="luxVenueName">Venue / Palace / Estate Name</label>
        <input id="luxVenueName" class="inp" data-lux-bind="venue.name" data-lux-dirty="venue" value="${esc(lux.venue.name)}" placeholder="${esc(prof.venue || 'Venue name')}" />
      </div>
      <div class="field">
        <label class="lbl" for="luxVenueAddr">City &amp; Address</label>
        <textarea id="luxVenueAddr" class="ta" rows="2" data-lux-bind="venue.address" data-lux-dirty="venue">${esc(lux.venue.address)}</textarea>
      </div>
      <div class="field">
        <label class="lbl" for="luxMaps">Google Maps link <span class="opt">used for Route button</span></label>
        <input id="luxMaps" type="url" class="inp" data-lux-bind="venue.mapsLink" data-lux-dirty="venue" value="${esc(lux.venue.mapsLink)}" placeholder="https://maps.google.com/..." />
      </div>
    `;
    cards.push(makeLuxuryCard(n++, 'venue', 'Venue & interactive map route', 'Updates the venue showcase and Directions button.', s5Body, !!lux.collapsed.venue));
  }

  // 6. Dress Code & Interactive Palette Swatches
  if (!isCard) {
    const swHtml = lux.dress.swatches.map((sw, idx) => `
      <div class="lux-sw-chip">
        <input type="color" class="lux-sw-color" data-lux-sw-color="${idx}" value="${esc(sw.hex)}" title="Swatch colour" />
        <input type="text" class="inp lux-sw-label" data-lux-sw-label="${idx}" value="${esc(sw.label)}" placeholder="Shade" />
      </div>
    `).join('');
    const s6Body = `
      <div class="field">
        <label class="lbl" for="luxDressHead">Dress Code Title</label>
        <input id="luxDressHead" class="inp" data-lux-bind="dress.heading" data-lux-dirty="dress" value="${esc(lux.dress.heading)}" />
      </div>
      <div class="field">
        <label class="lbl" for="luxDressNote">Attire Guidance</label>
        <textarea id="luxDressNote" class="ta" rows="2" data-lux-bind="dress.note" data-lux-dirty="dress">${esc(lux.dress.note)}</textarea>
      </div>
      <div class="field">
        <span class="lbl">Palette Colour Swatches</span>
        <div class="lux-sw-grid">${swHtml}</div>
      </div>
    `;
    cards.push(makeLuxuryCard(n++, 'dress', 'Dress code & colour palette', 'Edit attire title, note, and silk colour swatches.', s6Body, !!lux.collapsed.dress));
  }

  // 7. Portrait, Venue & Album Photos
  const s7Body = `
    <div class="lux-photo-uploads">
      <div class="lux-photo-slot">
        <div class="lux-photo-lbl">Portrait / Keepsake Photo</div>
        <div class="lux-photo-row">
          ${lux.photos.portraitSrc ? `<img src="${lux.photos.portraitSrc}" alt="Portrait" class="lux-thumb" />` : '<div class="lux-thumb empty">Default</div>'}
          <label class="btn-soft" style="cursor:pointer;">
            <span>${lux.photos.portraitSrc ? 'Replace' : 'Upload photo'}</span>
            <input type="file" accept="image/*" id="inpLuxPortrait" hidden />
          </label>
          ${lux.photos.portraitSrc ? `<button type="button" class="btn-link danger" id="btnClrLuxPortrait">Reset</button>` : ''}
        </div>
      </div>
      ${!isCard ? `
        <div class="lux-photo-slot">
          <div class="lux-photo-lbl">Venue / Editorial Frame</div>
          <div class="lux-photo-row">
            ${lux.photos.venueSrc ? `<img src="${lux.photos.venueSrc}" alt="Venue" class="lux-thumb" />` : '<div class="lux-thumb empty">Default</div>'}
            <label class="btn-soft" style="cursor:pointer;">
              <span>${lux.photos.venueSrc ? 'Replace' : 'Upload venue'}</span>
              <input type="file" accept="image/*" id="inpLuxVenue" hidden />
            </label>
            ${lux.photos.venueSrc ? `<button type="button" class="btn-link danger" id="btnClrLuxVenue">Reset</button>` : ''}
          </div>
        </div>
      ` : ''}
    </div>
  `;
  cards.push(makeLuxuryCard(n++, 'photos', 'Custom photography slots', 'Replace the template portrait or venue image with your own.', s7Body, !!lux.collapsed.photos));

  // 8. Good to Know / Wishes & FAQ (non-card) OR Greeting Card Wishes & Gifts (card)
  if (!isCard) {
    const faqHtml = lux.detailsFaq.map((f, idx) => `
      <div class="fn-row" data-lux-faq-idx="${idx}">
        <div class="lux-faq-top">
          <input class="inp" data-faq-field="title" data-faq-idx="${idx}" value="${esc(f.title)}" placeholder="Question or Wish title" />
          <button type="button" class="btn-icon danger" data-lux-del-faq="${idx}" aria-label="Remove item">✕</button>
        </div>
        <textarea class="ta" rows="2" data-faq-field="text" data-faq-idx="${idx}" placeholder="Helpful answer or wish...">${esc(f.text)}</textarea>
      </div>
    `).join('');
    const s8Body = `
      <div class="fn-list">${faqHtml}</div>
      <button type="button" class="btn-soft full" id="btnLuxAddFaq">+ Add note / FAQ item</button>
    `;
    cards.push(makeLuxuryCard(n++, 'faq', 'Good to know, wishes & FAQ', 'Edit wishing well, adults-only notes, and guest Q&A.', s8Body, !!lux.collapsed.faq));
  } else {
    const s8CardBody = `
      <div class="field">
        <label class="lbl" for="luxWishPrompt">Wishing Star / Interactive Prompt</label>
        <input id="luxWishPrompt" class="inp" data-lux-bind="cardExtras.wishPrompt" data-lux-dirty="cardExtras" value="${esc(lux.cardExtras.wishPrompt)}" />
      </div>
      ${(id === 'christmas-letter-for-mom' || id === 'christmas-family-album') ? `
        <div class="field-row">
          <div class="field">
            <label class="lbl" for="luxGiftTitle">Surprise / Gift Headline</label>
            <input id="luxGiftTitle" class="inp" data-lux-bind="cardExtras.giftTitle" data-lux-dirty="cardExtras" value="${esc(lux.cardExtras.giftTitle)}" />
          </div>
          <div class="field">
            <label class="lbl" for="luxVoucher">Voucher / Gift Code</label>
            <input id="luxVoucher" class="inp" data-lux-bind="cardExtras.voucherCode" data-lux-dirty="cardExtras" value="${esc(lux.cardExtras.voucherCode)}" />
          </div>
        </div>
        <div class="field">
          <label class="lbl" for="luxGiftNote">Gift Box Message</label>
          <textarea id="luxGiftNote" class="ta" rows="2" data-lux-bind="cardExtras.giftNote" data-lux-dirty="cardExtras">${esc(lux.cardExtras.giftNote)}</textarea>
        </div>
      ` : ''}
    `;
    cards.push(makeLuxuryCard(n++, 'cardExtras', 'Wishing star & unwrapped gifts', 'Customize the star wish or surprise reveal under the tree.', s8CardBody, !!lux.collapsed.cardExtras));
  }

  // 9. Interactive RSVP Form Configurator (for templates with RSVP)
  if (!isCard) {
    const s9Body = `
      <div class="tog-row">
        <div>
          <div class="tog-title">Show RSVP Guest Section</div>
          <div class="tog-sub">Allow guests to reply and confirm attendance inside the invitation.</div>
        </div>
        <label class="switch">
          <input type="checkbox" data-lux-bool="rsvp.enabled" ${lux.rsvp.enabled ? 'checked' : ''} />
          <span class="slider"></span>
        </label>
      </div>
      ${lux.rsvp.enabled ? `
        <div class="field">
          <label class="lbl" for="luxRsvpHead">RSVP Section Heading</label>
          <input id="luxRsvpHead" class="inp" data-lux-bind="rsvp.heading" data-lux-dirty="rsvp" value="${esc(lux.rsvp.heading)}" />
        </div>
        <div class="field">
          <label class="lbl" for="luxRsvpThanks">Thank You Confirmation Note</label>
          <input id="luxRsvpThanks" class="inp" data-lux-bind="rsvp.thanksMessage" data-lux-dirty="rsvp" value="${esc(lux.rsvp.thanksMessage)}" />
        </div>
        <div class="tog-row">
          <div><div class="tog-title">Plus-one guest option</div></div>
          <label class="switch"><input type="checkbox" data-lux-bool="rsvp.allowPlusOne" ${lux.rsvp.allowPlusOne ? 'checked' : ''} /><span class="slider"></span></label>
        </div>
        <div class="tog-row">
          <div><div class="tog-title">Menu &amp; dietary choices</div></div>
          <label class="switch"><input type="checkbox" data-lux-bool="rsvp.allowDietary" ${lux.rsvp.allowDietary ? 'checked' : ''} /><span class="slider"></span></label>
        </div>
        <div class="tog-row">
          <div><div class="tog-title">Song request field</div></div>
          <label class="switch"><input type="checkbox" data-lux-bool="rsvp.allowSong" ${lux.rsvp.allowSong ? 'checked' : ''} /><span class="slider"></span></label>
        </div>
      ` : ''}
    `;
    cards.push(makeLuxuryCard(n++, 'rsvp', 'Interactive guest RSVP form', 'Customize fields, menu choices, and confirmation text.', s9Body, !!lux.collapsed.rsvp));
  }

  // 10. Soundtrack & Audio
  const s10Body = `
    <div class="tog-row">
      <div>
        <div class="tog-title">Use template’s original score</div>
        <div class="tog-sub">Or switch off to pick a custom studio track or upload your own MP3.</div>
      </div>
      <label class="switch">
        <input type="checkbox" data-lux-bool="music.useOriginal" ${lux.music.useOriginal ? 'checked' : ''} />
        <span class="slider"></span>
      </label>
    </div>
    ${!lux.music.useOriginal ? `
      <div class="music-row">
        <div>
          <div class="music-title">${esc(lux.music.title)}</div>
          <div class="music-sub">${esc(lux.music.artist || 'Custom audio')}</div>
        </div>
        <button type="button" class="btn-soft" id="btnLuxPickMusic">Choose track</button>
      </div>
    ` : ''}
  `;
  cards.push(makeLuxuryCard(n++, 'music', 'Music & sound atmosphere', 'Keep bespoke score or pick your own background track.', s10Body, !!lux.collapsed.music));

  // 11. WhatsApp / Social Link Preview
  const s11Body = `
    <div class="field">
      <label class="lbl" for="luxOgTitle">Share Card Title</label>
      <input id="luxOgTitle" class="inp" data-lux-bind="og.title" value="${esc(lux.og.title)}" placeholder="${esc(theme.name || 'Luxury Invitation')}" />
    </div>
    <div class="field">
      <label class="lbl" for="luxOgDesc">Share Description</label>
      <input id="luxOgDesc" class="inp" data-lux-bind="og.description" value="${esc(lux.og.description)}" placeholder="Open your invitation to reveal all details." />
    </div>
    <div class="og-row">
      <img src="${esc(lux.og.dataUrl || lux.og.defaultSrc)}" alt="Share thumbnail" class="og-thumb" />
      <label class="btn-soft" style="cursor:pointer;">
        <span>Upload share photo</span>
        <input type="file" accept="image/*" id="inpLuxOg" hidden />
      </label>
    </div>
  `;
  cards.push(makeLuxuryCard(n++, 'og', 'WhatsApp & social link preview', 'Control how your Luxury link looks when shared.', s11Body, !!lux.collapsed.og));

  root.innerHTML = categoryBarHtml + cards.join('');

  // Bind events cleanly
  root.querySelectorAll('[data-toggle-sec]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-toggle-sec');
      lux.collapsed[key] = !lux.collapsed[key];
      callbacks.onRerender();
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
      callbacks.onLiveChange('programme');
    });
  });
  root.querySelectorAll('[data-lux-del-prog]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.getAttribute('data-lux-del-prog'));
      lux.programme.splice(idx, 1);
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

  // Swatches
  root.querySelectorAll('[data-lux-sw-color]').forEach((el) => {
    el.addEventListener('input', (e) => {
      const idx = Number(el.getAttribute('data-lux-sw-color'));
      if (lux.dress.swatches[idx]) lux.dress.swatches[idx].hex = e.target.value;
      lux.dirty.swatches = true;
      callbacks.onLiveChange('dress');
    });
  });
  root.querySelectorAll('[data-lux-sw-label]').forEach((el) => {
    el.addEventListener('input', (e) => {
      const idx = Number(el.getAttribute('data-lux-sw-label'));
      if (lux.dress.swatches[idx]) lux.dress.swatches[idx].label = e.target.value;
      lux.dirty.swatches = true;
      callbacks.onLiveChange('dress');
    });
  });

  // FAQ items
  root.querySelectorAll('[data-faq-field]').forEach((el) => {
    el.addEventListener('input', (e) => {
      const idx = Number(el.getAttribute('data-faq-idx'));
      const fld = el.getAttribute('data-faq-field');
      if (lux.detailsFaq[idx]) lux.detailsFaq[idx][fld] = e.target.value;
      lux.dirty.detailsFaq = true;
      callbacks.onLiveChange('faq');
    });
  });
  root.querySelectorAll('[data-lux-del-faq]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.getAttribute('data-lux-del-faq'));
      lux.detailsFaq.splice(idx, 1);
      lux.dirty.detailsFaq = true;
      callbacks.onRerender();
      callbacks.onLiveChange('faq');
    });
  });
  root.querySelector('#btnLuxAddFaq')?.addEventListener('click', () => {
    lux.detailsFaq.push({ id: 'faq_' + Date.now(), title: 'New detail', text: 'Helpful detail for guests.' });
    lux.dirty.detailsFaq = true;
    callbacks.onRerender();
    callbacks.onLiveChange('faq');
  });

  // Photo uploads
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
