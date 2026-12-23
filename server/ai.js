/**
 * AI Prompt & Granular Widget Copilot Engine.
 * Uses optional Gemini / OpenAI API keys when configured, with an instant
 * zero-key structured NLP synthesizer so Scrollytelling flows work offline.
 */

const THEME_KEYWORDS = [
  { slug: 'emerald-jharokha', words: ['emerald', 'jharokha', 'green', 'royal arch', 'palace', 'jaipur', 'udaipur'] },
  { slug: 'ruby-hour', words: ['ruby', 'velvet', 'wine', 'burgundy', 'crimson editorial'] },
  { slug: 'starlight-vellum', words: ['starlight', 'midnight', 'stars', 'vellum', 'galaxy', 'nocturne'] },
  { slug: 'maharani-scroll', words: ['maharani', 'scroll', 'wax seal', 'parchment', 'heritage'] },
  { slug: 'peacock-fan', words: ['peacock', 'fan', 'teal', 'turquoise'] },
  { slug: 'cathedral-noir', words: ['cathedral', 'noir', 'glass', 'crystal', 'silver', 'obsidian'] },
  { slug: 'nikah-emerald-arch', words: ['nikah', 'walima', 'islamic', 'noor', 'arabic'] },
  { slug: 'crescent-midnight', words: ['crescent', 'moon', 'ramadan', 'eid'] },
  { slug: 'mughal-ivory', words: ['mughal', 'ivory', 'alabaster'] },
  { slug: 'holy-ivory-lace', words: ['lace', 'church', 'matrimony', 'ivory lace', 'christian'] },
  { slug: 'royal-navy-vows', words: ['navy', 'vows', 'blue'] },
  { slug: 'marigold-mehendi', words: ['marigold', 'haldi', 'saffron', 'yellow', 'mehendi'] },
  { slug: 'rose-garden', words: ['rose', 'blush', 'pink', 'floral', 'garden'] },
  { slug: 'jade-palace', words: ['jade', 'celadon', 'sage'] },
  { slug: 'minimal-white', words: ['minimal', 'editorial', 'modern', 'clean', 'white', 'monochrome'] },
  { slug: 'kumkum-red', words: ['kumkum', 'red', 'traditional', 'vivah'] },
];

const SPONSALIA_KEYWORDS = [
  { slug: 'sponsalia:acquerello-italia', words: ['acquerello', 'amalfi', 'positano', 'lemon', 'watercolour italia'] },
  { slug: 'sponsalia:batticuore', words: ['batticuore', 'heart', 'playful'] },
  { slug: 'sponsalia:strawberry-matcha', words: ['strawberry', 'matcha'] },
  { slug: 'sponsalia:winter-matcha', words: ['winter matcha', 'winter green'] },
  { slug: 'sponsalia:lago-dei-cigni', words: ['lago', 'como', 'swan lake', 'lakeside'] },
  { slug: 'sponsalia:tuscany-chic', words: ['tuscany', 'chianti', 'terracotta', 'vineyard'] },
  { slug: 'sponsalia:carrara', words: ['carrara', 'marble'] },
  { slug: 'sponsalia:velluto', words: ['velluto', 'velvet stationery'] },
  { slug: 'sponsalia:dentelle', words: ['dentelle', 'lace'] },
  { slug: 'sponsalia:riviera-70', words: ['riviera', '70s', 'coastline'] },
  { slug: 'sponsalia:toile-bleu', words: ['toile', 'jouy', 'toile bleu'] },
  { slug: 'sponsalia:botanico-romantico', words: ['botanico', 'botanical italian'] },
  { slug: 'sponsalia:eucalyptus', words: ['eucalyptus', 'sage leaf'] },
  { slug: 'sponsalia:roseraie', words: ['roseraie', 'rose garden'] },
  { slug: 'sponsalia:villa-aurora', words: ['villa aurora', 'curtain reveal'] },
  { slug: 'sponsalia:villa-cortina', words: ['villa cortina', 'cortina'] },
  { slug: 'sponsalia:volta-celeste', words: ['volta celeste', 'celestial sky'] },
  { slug: 'sponsalia:sponsalia-n1', words: ['sponsalia', 'vogue', 'editorial magazine', 'minimalism'] },
];

function pickSponsaliaTheme(text, fallbackSlug = 'sponsalia:sponsalia-n1') {
  const lower = String(text || '').toLowerCase();
  for (const entry of SPONSALIA_KEYWORDS) {
    if (entry.words.some((w) => lower.includes(w))) return entry.slug;
  }
  return fallbackSlug;
}

const LUXURY_KEYWORDS = [
  { slug: 'otl:love-simulator', words: ['simulator', 'pixel', 'rpg', 'hud', 'game', '8-bit'] },
  { slug: 'otl:arabian-veil', words: ['arabian', 'abu dhabi', 'dubai', 'zarf', 'nikah'] },
  { slug: 'otl:lotus-palace', words: ['lotus', 'jaipur', 'rambagh', 'udaipur', 'palace', 'mehndi', 'indian wedding'] },
  { slug: 'otl:royal-palace', words: ['royal palace', 'versailles', 'chateau', 'gold crest'] },
  { slug: 'otl:ruby-hour', words: ['ruby', 'velvet wine', 'jazz', 'cocktail birthday', 'soiree'] },
  { slug: 'otl:christmas-family-album', words: ['family album', 'stamps', 'christmas album', 'tree gifts'] },
  { slug: 'otl:christmas-carousel', words: ['carousel', 'merry christmas', 'snowy carousel'] },
  { slug: 'otl:noel', words: ['noel', 'snow globe', 'winter wishes'] },
  { slug: 'otl:through-the-frost', words: ['frost', 'icy glass', 'wipe frost', 'winter poem'] },
  { slug: 'otl:mom-8-march', words: ['mom', 'mother', 'locket', '8 march'] },
  { slug: 'otl:starlight-vows', words: ['starlight', 'midnight', 'celestial', 'stars'] },
  { slug: 'otl:peacock-courtyard', words: ['peacock', 'courtyard'] },
  { slug: 'otl:velvet-vows', words: ['velvet vows', 'candlelit', 'editorial'] },
  { slug: 'otl:lilac-waltz', words: ['lilac', 'waltz', 'lavender'] },
];

function pickLuxuryTheme(text, fallbackSlug = 'otl:ruby-hour') {
  const lower = String(text || '').toLowerCase();
  for (const entry of LUXURY_KEYWORDS) {
    if (entry.words.some((w) => lower.includes(w))) return entry.slug;
  }
  return fallbackSlug;
}

const EVENT_PATTERNS = [
  { key: 'haldi', emo: '💛', name: 'Haldi', scene: 'haldi', dress: 'Shades of Sunshine Yellow', c1: '#f5b82e', c2: '#fde68a', offsetDays: -1, time: '10:30' },
  { key: 'mehendi', emo: '🌿', name: 'Mehendi', scene: 'mehendi', dress: 'Emerald & Botanical Green', c1: '#166534', c2: '#86efac', offsetDays: -1, time: '16:00' },
  { key: 'sangeet', emo: '🎶', name: 'Sangeet', scene: 'sangeet', dress: 'Midnight Shimmer & Glam', c1: '#6b21a8', c2: '#f3d78a', offsetDays: -1, time: '20:00' },
  { key: 'cocktail', emo: '🥂', name: 'Cocktail Night', scene: 'sangeet', dress: 'Black Tie / Velvet Chic', c1: '#18181b', c2: '#b8893d', offsetDays: -1, time: '20:30' },
  { key: 'engagement', emo: '💍', name: 'Ring Ceremony', scene: 'sangeet', dress: 'Cocktail Pastel', c1: '#db4b80', c2: '#fbcfe8', offsetDays: -1, time: '18:30' },
  { key: 'baraat', emo: '🐎', name: 'Baraat', scene: 'pheras', dress: 'Regal Ivory & Gold', c1: '#b8893d', c2: '#fffdfa', offsetDays: 0, time: '17:30' },
  { key: 'pheras', emo: '🔥', name: 'Pheras / Wedding', scene: 'pheras', dress: 'Traditional Festive Attire', c1: '#6e1628', c2: '#d9b47c', offsetDays: 0, time: '19:30' },
  { key: 'nikah', emo: '🌙', name: 'Nikah', scene: 'pheras', dress: 'Modest Emerald & Gold', c1: '#166534', c2: '#f3d78a', offsetDays: 0, time: '18:00' },
  { key: 'walima', emo: '🌹', name: 'Walima', scene: 'reception', dress: 'Regal Pastel & Gold', c1: '#e88b76', c2: '#f3d78a', offsetDays: 1, time: '19:30' },
  { key: 'reception', emo: '🥂', name: 'Reception', scene: 'reception', dress: 'Formal Evening Wear', c1: '#1d4ed8', c2: '#f3d78a', offsetDays: 0, time: '20:30' },
];

function detectOccasion(text, fallback = 'wedding') {
  const lower = text.toLowerCase();
  if (/\b(birthday|bday|turning\s+\d+|30th|21st|25th|1st birthday)\b/.test(lower)) return 'birthday';
  if (/\b(griha\s*pravesh|housewarming|new home|new abode)\b/.test(lower)) return 'home';
  if (/\b(engagement|sagai|ring ceremony)\b/.test(lower) && !/\b(wedding|vivah|nikah|shaadi)\b/.test(lower)) return 'engagement';
  if (/\b(wedding|marriage|vivah|vivaah|nikah|shaadi|matrimony)\b/.test(lower)) return 'wedding';
  return fallback;
}

function pickTheme(text, fallbackSlug = 'kumkum-red') {
  const lower = text.toLowerCase();
  for (const entry of THEME_KEYWORDS) {
    if (entry.words.some((w) => lower.includes(w))) return entry.slug;
  }
  return fallbackSlug;
}

function parseCoupleNames(text) {
  const m = text.match(/\b([A-Z][a-zA-Z]{1,18})\s*(?:&|and|\+|weds)\s*([A-Z][a-zA-Z]{1,18})\b/);
  if (m) return [m[1], m[2]];
  const single = text.match(/(?:for|celebrating)\s+([A-Z][a-zA-Z]{1,22}(?:\s+Family)?)/);
  if (single) return [single[1], ''];
  return ['', ''];
}

function parseDateFromPrompt(text) {
  const iso = text.match(/\b(202\d-\d{2}-\d{2})\b/);
  if (iso) return iso[1];

  const months = {
    jan: '01', january: '01', feb: '02', february: '02', mar: '03', march: '03',
    apr: '04', april: '04', may: '05', jun: '06', june: '06', jul: '07', july: '07',
    aug: '08', august: '08', sep: '09', sept: '09', september: '09',
    oct: '10', october: '10', nov: '11', november: '11', dec: '12', december: '12',
  };
  const mdy = text.match(/\b(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sep(?:t|tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\s+(\d{1,2})(?:st|nd|rd|th)?(?:,?\s*(202\d))?\b/i);
  if (mdy) {
    const mo = months[mdy[1].toLowerCase()];
    const day = String(mdy[2]).padStart(2, '0');
    const yr = mdy[3] || String(new Date().getFullYear() + 1);
    return `${yr}-${mo}-${day}`;
  }
  const dmy = text.match(/\b(\d{1,2})(?:st|nd|rd|th)?\s+(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sep(?:t|tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)(?:,?\s*(202\d))?\b/i);
  if (dmy) {
    const mo = months[dmy[2].toLowerCase()];
    const day = String(dmy[1]).padStart(2, '0');
    const yr = dmy[3] || String(new Date().getFullYear() + 1);
    return `${yr}-${mo}-${day}`;
  }
  const d = new Date(Date.now() + 75 * 86400000);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function parseTimeFromPrompt(text) {
  const m = text.match(/\b(\d{1,2})(?::(\d{2}))?\s*(am|pm)\b/i);
  if (!m) return '19:00';
  let h = Number(m[1]) % 12;
  if (m[3].toLowerCase() === 'pm') h += 12;
  const min = String(Number(m[2] || 0)).padStart(2, '0');
  return `${String(h).padStart(2, '0')}:${min}`;
}

function parseVenueFromPrompt(text) {
  const atMatch = text.match(/\bat\s+([A-Z][^,\n.!?]{2,42}?)(?:\s+in\s+([A-Z][a-zA-Z]{2,22}(?:\s+[A-Z][a-zA-Z]{2,18})?))?(?:\s+(?:with|featuring|for|on)\b|[,.!?]|$)/);
  const inCity = text.match(/\bin\s+([A-Z][a-zA-Z]{2,22}(?:\s+(?!with\b|on\b|for\b|at\b)[A-Z][a-zA-Z]{2,18})?)\b/);
  return {
    venueName: atMatch ? atMatch[1].trim() : '',
    city: (atMatch && atMatch[2] ? atMatch[2].trim() : inCity ? inCity[1].trim() : ''),
  };
}

function shiftDate(isoDate, deltaDays) {
  const d = new Date(`${isoDate}T12:00:00Z`);
  if (Number.isNaN(d.getTime())) return isoDate;
  d.setUTCDate(d.getUTCDate() + deltaDays);
  return d.toISOString().slice(0, 10);
}

function buildWorkflowArtifacts({ names, occasion, date, venueName, city, mood, themeSlug }) {
  const isStarlight = ['starlight-vellum', 'cathedral-noir', 'crescent-midnight'].includes(themeSlug);
  const keyImage = isStarlight
    ? 'Luminous starry veil with subtle shimmer & silver crest'
    : themeSlug.includes('jharokha')
      ? 'Carved emerald archway doors with marigold toran & warm lantern glow'
      : themeSlug.includes('scroll')
        ? 'Crimson parchment scroll tied with silk ribbon and split gold wax seal'
        : themeSlug.includes('fan')
          ? 'Pleated peacock-teal & antique gold ceremonial hand fan'
          : 'Crimson velvet box & 4-flap envelope with warm gold monogrammed wax seal';

  const palette = isStarlight
    ? 'Midnight obsidian (#0a0a0b), champagne gold (#c9b48a), warm ivory (#ece6da)'
    : 'Deep velvet wine (#4a0915), antique gold (#d9b47c), tactile ivory (#f7eee6)';

  const brief = [
    `Occasion: ${occasion}`,
    `Names: ${names}`,
    `Date: ${date}`,
    `Place: ${[venueName, city].filter(Boolean).join(', ') || 'Destination Venue'}`,
    `Mood: ${mood || 'Intimate, editorial, warm luxury celebration'}`,
    `Guest Action: Tap to open 3D reveal, flip Save-the-Date, add .ics to calendar, and confirm RSVP.`,
  ].join('\n');

  const scriptScenes = [
    `Scene 1 (0.0s): Vertical 9:16 frame filled with ${keyImage}; still camera, soft ambient glow.`,
    `Scene 2 (1.5s): A subtle glint draws across the seal/ribbon as tension builds.`,
    `Scene 3 (3.0s): The central clasp unlocks cleanly and light spills diagonally across the material.`,
    `Scene 4 (4.5s): Petals/sparks drift gently outward as depth layers separate.`,
    `Scene 5 (6.0s): Camera settles onto a calm, uncluttered backdrop reserved cleanly for "${names}" & "${date}".`,
  ];

  const storyboardPrompts = scriptScenes.map((sc, i) => (
    `Frame ${i + 1}: ${sc} Palette: ${palette}. Photorealistic macro depth, studio lighting. No text on the image, vertical 9:16, no borders.`
  ));

  const grokPrompt = [
    'Create a vertical 9:16 video as one continuous shot, a single take. No camera cuts.',
    '1. Start filled with @image 1 in quiet, tactile detail.',
    '2. After ~2 seconds, smoothly unlock and part toward @image 2 with subtle light motion.',
    '3. Transition seamlessly into @image 3, leaving calm uncluttered space in the final frame for HTML names and date.',
    'Keep lighting, palette, and camera angle consistent throughout.',
  ].join('\n');

  return { brief, keyImage, palette, scriptScenes, storyboardPrompts, grokPrompt };
}

function buildLuxuryAiPatch({ detectedOccasion, namesDisplay, name1, name2, date, venueName, city, events, letterHeadline, letterBody, faqs, dressPalette, chosenTheme, workflow, prompt }) {
  const programmes = (events || []).map((e) => ({
    time: e.time || '19:00',
    title: e.name || 'Celebration',
    desc: `${e.dress || 'Evening gathering'} at ${e.venue || venueName}.`,
  }));
  return {
    theme: chosenTheme,
    mode: 'luxury',
    luxuryPatch: {
      names: {
        name1,
        name2,
        headline: namesDisplay,
        forGuestPrefix: 'Personally prepared for',
      },
      intro: {
        cue: detectedOccasion === 'birthday' ? 'Tap to reveal the celebration' : 'Tap to break the seal',
      },
      date: {
        display: date,
        iso: date,
      },
      letter: {
        heading: letterHeadline,
        body: letterBody,
        signoff: `Warmly, ${namesDisplay}`,
      },
      venue: {
        name: venueName,
        address: `${venueName}, ${city}`,
      },
      programme: programmes,
      dress: {
        intro: `Attire curated for ${namesDisplay} in ${city}.`,
        swatches: (dressPalette || []).map((s) => ({ hex: s.c1 || '#8f1426', label: s.label || '' })),
      },
      faq: (faqs || []).map((f) => ({ q: f.q, a: f.a })),
      og: {
        title: namesDisplay,
        desc: `${venueName}, ${city} · ${date}`,
      },
      rsvp: {
        acceptCta: "Yes, I'm in",
        declineCta: "No, I'm out",
      },
      hud: {
        questTitle: `${namesDisplay} — Main Quest`,
        locationTag: `${venueName}, ${city}`,
      },
    },
    aiWorkflow: workflow,
    promptText: prompt,
  };
}

function synthesizeProjectOffline({ prompt = '', brief = {}, themeSlug = '', occasion = '', mode = '' }) {
  const combined = `${prompt}\n${Object.values(brief || {}).filter(Boolean).join('\n')}`.trim();
  const isSp = mode === 'sponsalia' || String(themeSlug).startsWith('sponsalia:') || /\b(sponsalia|acquerello|positano|batticuore|dentelle|carrara|tuscany chic|toile bleu|minimalism)\b/i.test(combined);
  const isLux = !isSp && (mode === 'luxury' || String(themeSlug).startsWith('otl:') || /\b(luxury collection|snow globe|locket|rpg hud|carousel)\b/i.test(combined));
  const detectedOccasion = occasion || detectOccasion(combined, 'wedding');
  const chosenTheme = isSp
    ? (String(themeSlug).startsWith('sponsalia:') ? themeSlug : pickSponsaliaTheme(combined, 'sponsalia:sponsalia-n1'))
    : isLux
      ? (String(themeSlug).startsWith('otl:') ? themeSlug : pickLuxuryTheme(combined, 'otl:ruby-hour'))
      : (themeSlug || pickTheme(combined, 'kumkum-red'));
  const [n1, n2] = parseCoupleNames(combined);
  const date = brief.date || parseDateFromPrompt(combined);
  const time = brief.time || parseTimeFromPrompt(combined);
  const parsedLoc = parseVenueFromPrompt(combined);
  const venueName = brief.venueName || parsedLoc.venueName || 'The Heritage Palace Gardens';
  const city = brief.city || parsedLoc.city || 'Udaipur';
  const mood = brief.mood || (combined.toLowerCase().includes('minimal') ? 'Quiet, understated modern minimalism' : 'Warm, tactile luxury celebration');

  const name1 = brief.name1 || n1 || (detectedOccasion === 'birthday' ? 'Kiaan' : detectedOccasion === 'home' ? 'The Sharma Family' : 'Aarav');
  const name2 = detectedOccasion === 'birthday' || detectedOccasion === 'home' ? '' : (brief.name2 || n2 || 'Ananya');
  const namesDisplay = name2 ? `${name1} & ${name2}` : name1;

  // Match requested sub-events or generate smart defaults
  const lower = combined.toLowerCase();
  let matchedEvents = EVENT_PATTERNS.filter((ep) => lower.includes(ep.key));
  if (detectedOccasion === 'wedding' && matchedEvents.length === 0) {
    matchedEvents = [EVENT_PATTERNS[0], EVENT_PATTERNS[2], EVENT_PATTERNS[6]];
  }
  const events = matchedEvents.map((ep, idx) => ({
    id: `fn-ai-${ep.key}-${idx}`,
    key: ep.key,
    emo: ep.emo,
    name: ep.name,
    scene: ep.scene,
    date: shiftDate(date, ep.offsetDays),
    time: ep.time,
    venue: venueName,
    dress: ep.dress,
    c1: ep.c1,
    c2: ep.c2,
  }));

  const letterHeadline = detectedOccasion === 'birthday'
    ? 'A Toast to Another Year'
    : detectedOccasion === 'home'
      ? 'Welcome to Our New Beginning'
      : 'Dearest Family & Friends,';

  const letterBody = detectedOccasion === 'birthday'
    ? `Every year grows brighter with the people we love around the table. Join us in ${city} at ${venueName} for an unforgettable evening of music, laughter, and celebration. Your presence is the finest gift of all.`
    : detectedOccasion === 'home'
      ? `With immense gratitude, we are opening the doors to our new home in ${city}. Come share blessings, warm conversation, and a celebratory meal with us as we begin this new chapter together.`
      : `With joyful hearts, we invite you to celebrate the union of ${namesDisplay} in ${city}. Over days filled with music, tradition, and warm candlelight at ${venueName}, your presence will turn every moment into a lifelong memory.`;

  const faqs = [
    { q: 'What is the dress code for the celebration?', a: events[0]?.dress ? `We suggest ${events[0].dress} for the festivities, keeping comfort in mind.` : 'Festive formal or traditional celebration attire.' },
    { q: 'Are children invited?', a: 'Yes, families and little ones are warmly welcome to join every ceremony.' },
    { q: 'How do I reach the venue & is parking available?', a: `${venueName}, ${city} offers complimentary valet parking at the main courtyard gate. Tap "Get Directions" below for live navigation.` },
    { q: 'When should I confirm my RSVP?', a: 'Kindly confirm your attendance at least two weeks prior so we can reserve your hospitality arrangements.' },
  ];

  const dressPalette = events.length
    ? events.slice(0, 3).map((e) => ({ label: e.name, note: e.dress, c1: e.c1, c2: e.c2 }))
    : [
        { label: 'Velvet Evening', note: 'Deep wine, antique gold & ivory accents', c1: '#6e1628', c2: '#d9b47c' },
        { label: 'Daytime Festivities', note: 'Warm champagne, sage & sunlit silk', c1: '#d9b47c', c2: '#f7eee6' },
      ];

  const workflow = buildWorkflowArtifacts({
    names: namesDisplay,
    occasion: detectedOccasion,
    date,
    venueName,
    city,
    mood,
    themeSlug: chosenTheme,
  });

  const basePatch = {
      theme: chosenTheme,
      type: detectedOccasion,
      groom: name1,
      bride: name2 || 'Ananya',
      child: name1,
      family: name1,
      date,
      time,
      venue: {
        name: venueName,
        addr: `${venueName}\n${city}`,
        map: '',
        embed: '',
        city,
      },
      events,
      letterTitle: letterHeadline,
      letterBody,
      letterSignoff: `With love, ${namesDisplay}`,
      dressNote: `Curated palette for ${namesDisplay} in ${city}`,
      dressSwatches: dressPalette,
      detailsNote: 'Airport transfers and concierge check-in details will be shared upon RSVP confirmation.',
      faqs,
      aiWorkflow: workflow,
      promptText: prompt,
  };

  if (isSp) {
    return {
      source: 'built-in-synthesizer',
      patch: {
        ...basePatch,
        mode: 'sponsalia',
        couple: { nameA: name1, nameB: name2 || 'James', weddingDate: date, weddingTime: time },
        hero: { eyebrow: letterHeadline, place: `${venueName} · ${city}`, dateLong: date },
        countdown: { eyebrow: 'The countdown', title: 'Until we say I do', sotto: `${city} · ${date}` },
        storia: { text: letterBody },
        program: {
          title: 'The Programme',
          kicker: date,
          steps: events.map((e) => ({ time: e.time, title: e.name, desc: `${e.dress || 'Evening gathering'} at ${e.venue || venueName}` })),
        },
        dresscode: { eyebrow: 'Dress code', title: dressPalette[0]?.label || 'Formal Elegance', note: dressPalette[0]?.note || 'Evening attire warmly encouraged.' },
        faq: { title: 'Frequently Asked Questions', items: faqs },
      },
    };
  }

  if (isLux) {
    return {
      source: 'built-in-synthesizer',
      patch: {
        ...basePatch,
        ...buildLuxuryAiPatch({
          detectedOccasion,
          namesDisplay,
          name1,
          name2,
          date,
          venueName,
          city,
          events,
          letterHeadline,
          letterBody,
          faqs,
          dressPalette,
          chosenTheme,
          workflow,
          prompt,
        }),
      },
    };
  }

  return {
    source: 'built-in-synthesizer',
    patch: basePatch,
  };
}

function applyOfflineLuxuryWidgetEdit({ instruction = '', widgetKey = 'letter', state = {} }) {
  const key = widgetKey.replace(/^lux:/, '');
  const lower = instruction.toLowerCase();
  const names = state.names?.headline || [state.names?.name1, state.names?.name2].filter(Boolean).join(' & ') || 'Our Celebration';
  const city = state.venue?.address || 'the venue';

  if (key === 'letter') {
    if (lower.includes('short') || lower.includes('concise')) {
      return {
        summary: 'Condensed Luxury letter to a crisp editorial note.',
        patch: { letter: { ...(state.letter || {}), body: `Dearest guest, ${names} warmly invite you to share an unforgettable celebration at ${city}. Kindly confirm your attendance below.` } },
      };
    }
    if (lower.includes('poetic') || lower.includes('warm') || lower.includes('romantic')) {
      return {
        summary: 'Rewrote Luxury letter with warm editorial cadence.',
        patch: {
          letter: {
            ...(state.letter || {}),
            heading: 'Written in Candlelight',
            body: `Across seasons and miles, every road led to this evening. ${names} welcome you into a chapter woven with music, heartfelt toasts, and enduring warmth.`,
          },
        },
      };
    }
    return {
      summary: 'Refined Luxury invitation letter.',
      patch: { letter: { ...(state.letter || {}), body: instruction.trim() } },
    };
  }

  if (key === 'dress') {
    const pastel = lower.includes('pastel') || lower.includes('blush') || lower.includes('spring');
    const noir = lower.includes('black') || lower.includes('midnight') || lower.includes('velvet');
    const swatches = pastel
      ? ['#e8b4bc', '#f2dfd3', '#a7b89e', '#d9b47c']
      : noir
        ? ['#111114', '#4a0915', '#c89b54', '#e5e0d8']
        : ['#7b1e2b', '#c89b54', '#166534', '#f6efe4'];
    return {
      summary: `Updated Luxury dress code & palette swatches.`,
      patch: {
        dress: {
          ...(state.dress || {}),
          intro: instruction.trim() || 'Elevated black-tie & heritage celebratory attire.',
          swatches,
        },
      },
    };
  }

  if (key === 'faq') {
    return {
      summary: 'Updated Luxury FAQ accordions.',
      patch: {
        faq: [
          { q: 'When should we arrive?', a: 'Doors open 30 minutes prior to the ceremony for welcome refreshments.' },
          { q: 'What is the dress code?', a: state.dress?.intro || 'Formal celebration attire matching the evening palette.' },
          { q: 'How do I confirm attendance?', a: 'Use the interactive RSVP card at the bottom of the invitation before the deadline.' },
        ],
      },
    };
  }

  if (key === 'programme') {
    const cur = Array.isArray(state.programme) ? [...state.programme] : [];
    cur.push({ time: '22:00', title: instruction.trim().slice(0, 48) || 'Midnight After-Party', desc: 'Music, desserts, and late-night toasts.' });
    return {
      summary: 'Added a new chapter to the Luxury schedule.',
      patch: { programme: cur },
    };
  }

  if (key === 'names') {
    const [n1, n2] = parseCoupleNames(instruction);
    if (n1) {
      return {
        summary: `Updated names to ${n2 ? `${n1} & ${n2}` : n1}.`,
        patch: { names: { ...(state.names || {}), name1: n1, name2: n2 || state.names?.name2 || '', headline: n2 ? `${n1} & ${n2}` : n1 } },
      };
    }
  }

  if (key === 'theme') {
    const nextSlug = pickLuxuryTheme(instruction, state.theme || 'otl:ruby-hour');
    return { summary: `Switched Luxury design to ${nextSlug}.`, patch: { theme: nextSlug } };
  }

  if (key === 'design') {
    const designEdits = { ...(state.designEdits || {}) };
    const hexM = instruction.match(/#[0-9a-fA-F]{3,6}/);
    if (hexM) designEdits.backdropColor = hexM[0];
    else if (lower.includes('burgundy') || lower.includes('ruby') || lower.includes('wine')) designEdits.backdropColor = '#4a0915';
    else if (lower.includes('midnight') || lower.includes('black') || lower.includes('noir')) designEdits.backdropColor = '#0a0a0b';
    else if (lower.includes('ivory') || lower.includes('cream')) designEdits.backdropColor = '#f6efe4';
    if (lower.includes('vellum')) designEdits.letterCardStyle = 'vellum';
    else if (lower.includes('envelope')) designEdits.letterCardStyle = 'envelope';
    else if (lower.includes('glass')) designEdits.letterCardStyle = 'glass';
    return {
      summary: 'Updated Step 7 Luxury surface & letter card styling.',
      patch: { designEdits },
    };
  }

  if (key === 'rsvp') {
    const rsvp = { ...(state.rsvp || {}) };
    if (lower.includes("no, i'm out") || lower.includes('decline')) rsvp.declineCta = "No, I'm out";
    if (lower.includes("yes, i'm in") || lower.includes('accept')) rsvp.acceptCta = "Yes, I'm in";
    if (lower.includes('short') || lower.includes('heading')) rsvp.heading = 'Kindly confirm your reply';
    return { summary: 'Updated Luxury RSVP section.', patch: { rsvp } };
  }

  return {
    summary: `Applied targeted adjustment to Luxury section (${key}).`,
    patch: { [key]: typeof state[key] === 'object' && !Array.isArray(state[key]) ? { ...state[key], note: instruction.trim() } : instruction.trim() },
  };
}

function applyOfflineBaroqueWidgetEdit({ instruction = '', widgetKey = 'couple', state = {} }) {
  const key = String(widgetKey || 'couple').replace(/^baroque:/, '');
  const lower = instruction.toLowerCase();
  const names = state.eventType === 'birthday'
    ? (state.childName || 'Kiaan')
    : state.eventType === 'griha'
      ? (state.familyName || 'The Sharma Family')
      : `${state.groomName || 'Aarav'} & ${state.brideName || 'Ananya'}`;
  const city = state.cityWord || state.venueName || 'the city';

  if (key === 'opening') {
    if (lower.includes('no logo') || lower.includes('hide logo')) {
      return { summary: 'Hid opening logo emblem.', patch: { logoMode: 'none' } };
    }
    return {
      summary: 'Updated Baroque opening card title and subtitle.',
      patch: {
        openingTitle: lower.includes('save') ? 'Save The Date' : lower.includes('nikah') ? 'Nikah Mubarak' : (instruction.trim().slice(0, 42) || state.openingTitle),
        openingSub: lower.includes('formal') ? 'Together in celebration' : state.openingSub,
      },
    };
  }

  if (key === 'couple') {
    const [n1, n2] = parseCoupleNames(instruction);
    if (n1) {
      return {
        summary: `Updated Baroque names to ${n2 ? `${n1} & ${n2}` : n1}.`,
        patch: {
          groomName: n1,
          brideName: n2 || state.brideName || 'Ananya',
          childName: n1,
          familyName: n1,
        },
      };
    }
    const lineAbove = lower.includes('formal') ? 'Request the honour of your presence' : 'With joy in our hearts';
    const invitationLine = lower.includes('short')
      ? 'invite you to celebrate with us'
      : `joyfully invite you to celebrate with ${names} in ${city}`;
    return { summary: 'Refined Baroque couple & invitation copy.', patch: { lineAbove, invitationLine } };
  }

  if (key === 'functions') {
    const picked = EVENT_PATTERNS.find((ep) => lower.includes(ep.key)) || EVENT_PATTERNS[2];
    const nextFns = Array.isArray(state.functions) ? [...state.functions] : [];
    nextFns.push({
      id: picked.key,
      emo: picked.emo,
      name: picked.name,
      date: state.mainDate || '2027-03-14',
      time: picked.time,
      venue: state.venueName || 'Garden Lawns',
      dressCode: { label: picked.dress, color: picked.c1 },
    });
    return { summary: `Added ${picked.name} to Baroque functions.`, patch: { functions: nextFns } };
  }

  if (key === 'venue') {
    const parsed = parseVenueFromPrompt(instruction);
    return {
      summary: 'Updated Baroque venue & city word.',
      patch: {
        venueName: parsed.venueName || state.venueName,
        cityWord: (parsed.city || state.cityWord || 'JAIPUR').toUpperCase(),
        venueAddress: instruction.trim().slice(0, 120) || state.venueAddress,
      },
    };
  }

  if (lower.includes('blessing line') || lower.includes('extra line')) {
    const cleaned = instruction.replace(/^(?:add|set|update)\s+(?:a\s+)?(?:blessing|extra)\s+line\s*(?:to|:)?\s*/i, '').trim();
    return {
      summary: 'Updated Baroque blessing / extra closing line.',
      patch: { extraLine: (cleaned || 'Please bless us with your presence.').slice(0, 140) },
    };
  }

  if (key === 'welcome') {
    return {
      summary: 'Updated Baroque closing welcome & sign-off.',
      patch: {
        welcomeMsg: instruction.trim().slice(0, 140) || `With warm wishes from ${names}`,
        extraLine: lower.includes('bless') ? 'Please bless us with your presence.' : state.extraLine,
      },
    };
  }

  if (key === 'date') {
    const parsedDate = parseDateFromPrompt(instruction);
    const parsedTime = parseTimeFromPrompt(instruction);
    return {
      summary: `Updated main celebration date to ${parsedDate}.`,
      patch: { mainDate: parsedDate, mainTime: parsedTime },
    };
  }

  if (key === 'theme' || lower.includes('emerald') || lower.includes('marigold') || lower.includes('rose') || lower.includes('peacock')) {
    const slug = lower.includes('emerald') ? 'royal-emerald'
      : lower.includes('marigold') ? 'marigold-mehendi'
      : lower.includes('peacock') ? 'peacock-royale'
      : lower.includes('rose') ? 'rose-garden'
      : state.themeSlug || 'rose-garden';
    return { summary: `Switched Baroque template to ${slug}.`, patch: { themeSlug: slug } };
  }

  return {
    summary: `Applied targeted adjustment to Baroque ${key}.`,
    patch: { welcomeMsg: instruction.trim().slice(0, 140) || state.welcomeMsg },
  };
}

function applyOfflineSponsaliaWidgetEdit({ instruction = '', widgetKey = 'hero', state = {} }) {
  const key = widgetKey.replace(/^sp:/, '');
  const lower = instruction.toLowerCase();
  const names = `${state.couple?.nameA || 'Emily'} & ${state.couple?.nameB || 'James'}`;

  if (key === 'hero') {
    const [n1, n2] = parseCoupleNames(instruction);
    if (n1) {
      return {
        summary: `Updated hero names to ${n2 ? `${n1} & ${n2}` : n1}.`,
        patch: { couple: { ...(state.couple || {}), nameA: n1, nameB: n2 || state.couple?.nameB || '' } },
      };
    }
    return {
      summary: 'Refined hero editorial framing.',
      patch: { hero: { ...(state.hero || {}), eyebrow: lower.includes('formal') ? 'Together with their families, request the honour of your presence' : instruction.trim() || state.hero?.eyebrow } },
    };
  }
  if (key === 'storia') {
    return {
      summary: 'Updated story prose.',
      patch: { storia: { ...(state.storia || {}), text: lower.includes('warm') || lower.includes('italian') ? `Somewhere between sunlit courtyards and late-night laughter, ${names} found their forever. We cannot wait to welcome you to our next chapter.` : instruction.trim() } },
    };
  }
  if (key === 'program') {
    const cur = Array.isArray(state.program?.steps) ? [...state.program.steps] : [];
    cur.push({ time: '17:30', title: instruction.trim().slice(0, 48) || 'Welcome Aperitivo', desc: 'Chilled aperitifs & acoustic strings on the terrace.' });
    return { summary: 'Added moment to the Sponsalia programme.', patch: { program: { ...(state.program || {}), steps: cur } } };
  }
  if (key === 'dresscode') {
    const sage = lower.includes('sage') || lower.includes('champagne');
    const palette = sage ? ['#6f7b5c', '#e9dec8', '#fbf7f2', '#2c3323'] : ['#2b1a20', '#8f5d46', '#d9c5bb', '#f7f1e6'];
    return {
      summary: 'Updated dress code swatches and attire note.',
      patch: { dresscode: { ...(state.dresscode || {}), note: instruction.trim() || 'Seasonal eveningwear encouraged.', palette } },
    };
  }
  if (key === 'faq') {
    const items = Array.isArray(state.faq?.items) ? [...state.faq.items] : [];
    items.push({ q: 'Are children invited & is there dress guidance?', a: instruction.trim() || 'Family members are warmly welcomed; evening formal attire requested.' });
    return { summary: 'Added FAQ accordion entry.', patch: { faq: { ...(state.faq || {}), items } } };
  }
  if (key === 'opening') {
    const seal = lower.includes('gold') ? 'gold' : lower.includes('burgundy') ? 'carta-bordeaux-fiocco' : state.seal || 'red';
    return { summary: `Switched envelope intro seal to ${seal}.`, patch: { seal } };
  }
  return {
    summary: `Applied Sponsalia edit to ${key}.`,
    patch: { countdown: { ...(state.countdown || {}), title: instruction.trim().slice(0, 80) || state.countdown?.title } },
  };
}

function applyOfflineWidgetEdit({ instruction = '', widgetKey = 'letter', state = {}, mode = '' }) {
  if (mode === 'sponsalia' || state?.maker === 'sponsalia' || String(widgetKey).startsWith('sp:')) {
    return applyOfflineSponsaliaWidgetEdit({ instruction, widgetKey, state });
  }
  if (mode === 'baroque' || state?.mode === 'baroque' || String(widgetKey).startsWith('baroque:')) {
    return applyOfflineBaroqueWidgetEdit({ instruction, widgetKey, state });
  }
  if (mode === 'luxury' || state?.mode === 'luxury' || String(widgetKey).startsWith('lux:')) {
    return applyOfflineLuxuryWidgetEdit({ instruction, widgetKey, state });
  }
  const lower = instruction.toLowerCase();
  const names = state.type === 'birthday'
    ? (state.child || 'our guest of honor')
    : state.type === 'home'
      ? (state.family || 'our family')
      : `${state.groom || 'Aarav'} & ${state.bride || 'Ananya'}`;
  const city = state.venue?.city || 'the city';

  if (widgetKey === 'letter') {
    if (lower.includes('short') || lower.includes('concise')) {
      return {
        summary: 'Condensed personal letter to 2 crisp sentences.',
        patch: {
          letterBody: `Together with our loved ones, ${names} warmly invite you to celebrate with us in ${city}. Please RSVP below so we can welcome you in style.`,
        },
      };
    }
    if (lower.includes('poetic') || lower.includes('warm') || lower.includes('romantic')) {
      return {
        summary: 'Rewrote personal letter in a warmer, editorial tone.',
        patch: {
          letterTitle: 'A Note From Our Hearts',
          letterBody: `Under soft evening light and the company of everyone we hold dear, ${names} invite you to witness a celebration woven with laughter, music, and timeless tradition. Your presence completes our story.`,
        },
      };
    }
    return {
      summary: 'Refined personal letter copy using your instruction.',
      patch: {
        letterBody: `${state.letterBody || ''}\n\n${instruction.trim()}`.trim().slice(0, 380),
      },
    };
  }

  if (widgetKey === 'hero') {
    const together = lower.includes('formal')
      ? 'Request the honour of your presence'
      : lower.includes('casual') || lower.includes('playful')
        ? 'Save your dancing shoes for'
        : 'Together with their families';
    const invite = lower.includes('short')
      ? 'invite you to celebrate with us'
      : `joyfully invite you to celebrate in ${city}`;
    return {
      summary: 'Updated hero framing copy.',
      patch: { together, invite },
    };
  }

  if (widgetKey === 'dress') {
    const pastel = lower.includes('pastel') || lower.includes('spring') || lower.includes('blush');
    const noir = lower.includes('black') || lower.includes('midnight') || lower.includes('gala');
    const swatches = pastel
      ? [
          { label: 'Blush Rose', note: 'Dusty rose & champagne organza', c1: '#e88b76', c2: '#fbcfe8' },
          { label: 'Sage & Ivory', note: 'Soft pistachio & linen silk', c1: '#65a30d', c2: '#ecfccb' },
        ]
      : noir
        ? [
            { label: 'Midnight Velvet', note: 'Black tie, obsidian & satin', c1: '#18181b', c2: '#52525b' },
            { label: 'Champagne Gold', note: 'Metallic shimmer & pearl accents', c1: '#b8893d', c2: '#f3d78a' },
          ]
        : [
            { label: 'Royal Heritage', note: 'Deep ruby, emerald & antique gold', c1: '#8f1426', c2: '#d9b47c' },
            { label: 'Sunlit Festive', note: 'Marigold saffron & warm cream', c1: '#f5b82e', c2: '#fde68a' },
          ];
    return {
      summary: `Generated ${pastel ? 'pastel' : noir ? 'black-tie' : 'festive'} dress code swatches.`,
      patch: {
        dressNote: instruction.trim() || 'Coordinated celebration attire',
        dressSwatches: swatches,
      },
    };
  }

  if (widgetKey === 'faq') {
    return {
      summary: 'Updated FAQ disclosures with hospitality & logistics answers.',
      patch: {
        faqs: [
          { q: 'What time should guests arrive?', a: 'Doors open 30 minutes before the ceremony for welcome refreshments.' },
          { q: 'Is there a recommended dress code?', a: state.dressNote || 'Festive formal or traditional celebration wear.' },
          { q: 'How do I get to the venue?', a: `Use the "Get Directions" button below for ${state.venue?.name || 'the venue'}. Valet parking is available.` },
          { q: 'Can I update my RSVP later?', a: 'Yes, reopen your invite link or use "Change Reply" on your Admit Ticket.' },
        ],
      },
    };
  }

  if (widgetKey === 'events' && lower.includes('add')) {
    const picked = EVENT_PATTERNS.find((ep) => lower.includes(ep.key)) || EVENT_PATTERNS[2];
    const nextEvents = [...(state.events || [])];
    nextEvents.push({
      id: `fn-ai-${Date.now()}`,
      key: picked.key,
      emo: picked.emo,
      name: picked.name,
      scene: picked.scene,
      date: state.date || '2027-03-14',
      time: picked.time,
      venue: state.venue?.name || 'Main Courtyard',
      dress: picked.dress,
      c1: picked.c1,
      c2: picked.c2,
    });
    return {
      summary: `Added ${picked.name} to the festivities stack.`,
      patch: { events: nextEvents },
    };
  }

  if (widgetKey === 'theme' || lower.includes('ruby') || lower.includes('starlight') || lower.includes('emerald')) {
    const nextSlug = pickTheme(instruction, state.theme || 'kumkum-red');
    return {
      summary: `Switched theme aesthetic to ${nextSlug}.`,
      patch: { theme: nextSlug },
    };
  }

  return {
    summary: `Applied targeted adjustment to ${widgetKey}.`,
    patch: {
      kids: instruction.trim(),
    },
  };
}

async function callLiveLlmJson({ systemPrompt, userPrompt, aiConfig = {} }) {
  const provider = aiConfig.provider || (process.env.GEMINI_API_KEY ? 'gemini' : process.env.OPENAI_API_KEY ? 'openai' : '');
  const apiKey = aiConfig.apiKey || (provider === 'gemini' ? process.env.GEMINI_API_KEY : process.env.OPENAI_API_KEY);
  if (!provider || !apiKey) return null;

  if (provider === 'gemini') {
    const model = aiConfig.model || 'gemini-2.5-flash';
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: `${systemPrompt}\n\nUSER INPUT:\n${userPrompt}` }] }],
        generationConfig: { responseMimeType: 'application/json', temperature: 0.7 },
      }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    const txt = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    return txt ? JSON.parse(txt) : null;
  }

  if (provider === 'openai') {
    const model = aiConfig.model || 'gpt-4o-mini';
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        model,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
      }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    const txt = data?.choices?.[0]?.message?.content;
    return txt ? JSON.parse(txt) : null;
  }

  return null;
}

async function generateWithAi(payload) {
  const base = synthesizeProjectOffline(payload);
  try {
    const llmOut = await callLiveLlmJson({
      aiConfig: payload.aiConfig,
      systemPrompt: 'You are an editorial 3D wedding/event invitation director. Return strict JSON with keys: letterTitle, letterBody, letterSignoff, together, invite, dressNote, detailsNote, faqs (array of {q,a}), aiWorkflow ({brief, scriptScenes, storyboardPrompts, grokPrompt}). Never invent real street addresses not given.',
      userPrompt: `Prompt: ${payload.prompt || ''}\nBrief: ${JSON.stringify(payload.brief || {})}\nBaseline: ${JSON.stringify(base.patch)}`,
    });
    if (llmOut && typeof llmOut === 'object') {
      return {
        source: 'live-llm',
        patch: {
          ...base.patch,
          ...(llmOut.letterTitle ? { letterTitle: String(llmOut.letterTitle) } : {}),
          ...(llmOut.letterBody ? { letterBody: String(llmOut.letterBody) } : {}),
          ...(llmOut.letterSignoff ? { letterSignoff: String(llmOut.letterSignoff) } : {}),
          ...(llmOut.together ? { together: String(llmOut.together) } : {}),
          ...(llmOut.invite ? { invite: String(llmOut.invite) } : {}),
          ...(llmOut.dressNote ? { dressNote: String(llmOut.dressNote) } : {}),
          ...(llmOut.detailsNote ? { detailsNote: String(llmOut.detailsNote) } : {}),
          ...(Array.isArray(llmOut.faqs) && llmOut.faqs.length ? { faqs: llmOut.faqs.slice(0, 6) } : {}),
          ...(llmOut.aiWorkflow ? { aiWorkflow: { ...base.patch.aiWorkflow, ...llmOut.aiWorkflow } } : {}),
        },
      };
    }
  } catch {
    // Gracefully fall back to deterministic synthesizer
  }
  return base;
}

async function editWidgetWithAi(payload) {
  const offline = applyOfflineWidgetEdit(payload);
  try {
    const llmOut = await callLiveLlmJson({
      aiConfig: payload.aiConfig,
      systemPrompt: `You are editing ONLY the "${payload.widgetKey}" widget of a digital invitation without touching unrelated sections. Return strict JSON: { "summary": "short 1-line summary", "patch": { ...only fields relevant to ${payload.widgetKey} } }.`,
      userPrompt: `Instruction: ${payload.instruction}\nCurrent widget state: ${JSON.stringify(payload.state || {})}`,
    });
    if (llmOut && llmOut.patch && typeof llmOut.patch === 'object') {
      return {
        source: 'live-llm',
        summary: String(llmOut.summary || offline.summary),
        patch: llmOut.patch,
      };
    }
  } catch {}
  return { source: 'built-in-synthesizer', ...offline };
}

module.exports = {
  generateWithAi,
  editWidgetWithAi,
  synthesizeProjectOffline,
};
