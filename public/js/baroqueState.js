import { getTheme, STUDIO_50_THEMES } from './themes.js';
import { MUSIC_TRACKS } from './musicList.js';

export const BAROQUE_EVENT_TYPES = {
  wedding: {
    label: 'Wedding',
    emo: '💍',
    icon: 'heart',
    openingTitle: 'Shubh Vivaah',
    lineAbove: 'Together with their families',
    invitationLine: 'request the pleasure of your company at their wedding',
    timeLabelPh: 'e.g. Pheras',
  },
  engagement: {
    label: 'Engagement',
    emo: '💞',
    icon: 'sparkles',
    openingTitle: 'Shubh Sagai',
    lineAbove: 'Together with their families',
    invitationLine: 'request the pleasure of your company at their engagement ceremony',
    timeLabelPh: 'e.g. Ring ceremony',
  },
  birthday: {
    label: 'Birthday',
    emo: '🎂',
    icon: 'cake',
    openingTitle: 'Happy Birthday',
    lineAbove: 'Come celebrate with us',
    invitationLine: 'invite you to celebrate the birthday',
    timeLabelPh: 'e.g. Cake cutting',
  },
  griha: {
    label: 'Griha Pravesh',
    emo: '🏡',
    icon: 'home',
    openingTitle: 'Griha Pravesh',
    lineAbove: 'With the blessings of the Almighty',
    invitationLine: 'request the pleasure of your company at the Griha Pravesh of our new home',
    timeLabelPh: 'e.g. Griha Pravesh Puja',
  },
};

export const MIN_TO_BAROQUE_MAP = {
  'emerald-jharokha': 'royal-emerald',
  'maharani-scroll': 'marigold-mehendi',
  'peacock-fan': 'peacock-royale',
  'ruby-hour': 'burgundy-opulence',
  'starlight-vellum': 'twilight-lanterns',
};

export function resolveBaroqueThemeSlug(slug) {
  const mapped = MIN_TO_BAROQUE_MAP[slug] || slug;
  const found = STUDIO_50_THEMES.find((t) => t.slug === mapped);
  return found ? found.slug : 'rose-garden';
}

export function getBaroqueFaithDefaults(themeSlug, eventType = 'wedding') {
  const theme = getTheme(themeSlug);
  const faith = theme.faith || 'hindu';

  if (eventType === 'birthday') {
    return {
      openingTitle: 'Happy Birthday',
      lineAbove: 'Come celebrate with us',
      invitationLine: 'invite you to celebrate the birthday',
      defaultFn: { id: 'haldi', emo: '💛', name: 'Haldi', date: '', time: '', venue: '', dressCode: null },
    };
  }
  if (eventType === 'griha') {
    return {
      openingTitle: 'Griha Pravesh',
      lineAbove: 'With the blessings of the Almighty',
      invitationLine: 'request the pleasure of your company at the Griha Pravesh of our new home',
      defaultFn: { id: 'haldi', emo: '💛', name: 'Haldi', date: '', time: '', venue: '', dressCode: null },
    };
  }
  if (eventType === 'engagement') {
    return {
      openingTitle: faith === 'muslim' ? 'Mangni Mubarak' : faith === 'christian' ? 'Engaged!' : 'Shubh Sagai',
      lineAbove: 'Together with their families',
      invitationLine: 'request the pleasure of your company at their engagement ceremony',
      defaultFn: { id: 'haldi', emo: '💛', name: 'Haldi', date: '', time: '', venue: '', dressCode: null },
    };
  }

  if (faith === 'christian') {
    return {
      openingTitle: 'Holy Matrimony',
      lineAbove: 'Together with their families',
      invitationLine: 'request the honour of your presence at their marriage',
      defaultFn: { id: 'holy-matrimony', emo: '⛪', name: 'Holy Matrimony', date: '', time: '', venue: '', dressCode: null },
    };
  }
  if (faith === 'muslim') {
    return {
      openingTitle: 'Nikah Mubarak',
      lineAbove: 'With the blessings of Allah',
      invitationLine: 'request the honour of your presence at the Nikah ceremony',
      defaultFn: { id: 'nikah', emo: '🌙', name: 'Nikah', date: '', time: '', venue: '', dressCode: null },
    };
  }
  if (faith === 'any') {
    return {
      openingTitle: 'Save The Date',
      lineAbove: 'Together with their families',
      invitationLine: 'request the pleasure of your company at their wedding',
      defaultFn: { id: 'cocktail', emo: '🥂', name: 'Cocktail Night', date: '', time: '', venue: '', dressCode: null },
    };
  }
  return {
    openingTitle: 'Shubh Vivaah',
    lineAbove: 'Together with their families',
    invitationLine: 'request the pleasure of your company at their wedding',
    defaultFn: { id: 'haldi', emo: '💛', name: 'Haldi', date: '', time: '', venue: '', dressCode: null },
  };
}

export function getBaroqueEmblemLabel(themeSlug) {
  const theme = getTheme(themeSlug);
  const emb = theme.emblem || (theme.faith === 'christian' ? 'cross' : theme.faith === 'muslim' ? 'crescent' : 'ganesha');
  if (emb === 'cross') return 'Cross';
  if (emb === 'crescent') return 'Crescent';
  return 'Ganesha';
}

export const DEFAULT_BAROQUE_ORDER = ['date', 'functions', 'venue', 'photos', 'welcome'];

export function getBaroqueSections(bqOrType = 'wedding') {
  const bqObj = typeof bqOrType === 'object' && bqOrType ? bqOrType : null;
  const eventType = bqObj ? bqObj.eventType : (bqOrType || 'wedding');
  const isWedding = eventType === 'wedding';
  const order = Array.isArray(bqObj?.sectionOrder) && bqObj.sectionOrder.length
    ? bqObj.sectionOrder
    : DEFAULT_BAROQUE_ORDER;

  const metaByKey = {
    date: {
      key: 'date',
      title: 'Main date',
      sub: 'Revealed by the design’s reveal effect. The countdown uses it too.',
      icon: 'calendar',
      movable: true,
      toggleable: true,
    },
    functions: {
      key: 'functions',
      title: 'Functions',
      sub: 'Swipeable cards for Haldi, Mehendi, Sangeet & more.',
      icon: 'layers',
      movable: true,
      toggleable: true,
    },
    venue: {
      key: 'venue',
      title: 'Venue & location',
      sub: 'Shows an address card and a direct Google Maps button.',
      icon: 'mapPin',
      movable: true,
      toggleable: true,
    },
    photos: {
      key: 'photos',
      title: 'Photos',
      sub: 'Shown in a 3:4 swipeable gallery.',
      icon: 'image',
      movable: true,
      toggleable: true,
    },
    welcome: {
      key: 'welcome',
      title: 'Welcome message',
      sub: 'Shown at the end of the invite.',
      icon: 'mail',
      movable: true,
      toggleable: true,
    },
  };

  const orderedBodyKeys = [
    ...order.filter((k) => metaByKey[k] && (isWedding || k !== 'functions')),
    ...DEFAULT_BAROQUE_ORDER.filter((k) => !order.includes(k) && (isWedding || k !== 'functions')),
  ];

  const secs = [
    {
      key: 'opening',
      title: 'Opening & logo',
      sub: 'The first screen your guests tap to open.',
      icon: 'sparkles',
      fixed: true,
    },
    {
      key: 'couple',
      title: eventType === 'birthday' ? 'Birthday child & parents' : eventType === 'griha' ? 'Family' : 'Couple & families',
      sub: eventType === 'wedding' || eventType === 'engagement'
        ? 'Long names shrink to stay on one line.'
        : 'Shown prominently at the front of the invite.',
      icon: 'type',
      fixed: true,
    },
    {
      key: 'cover',
      title: 'Photo behind the names',
      sub: 'Vertical 9:19 frame — blends softly behind the opening names.',
      icon: 'image',
      toggleable: true,
    },
    ...orderedBodyKeys.map((k) => metaByKey[k]),
    {
      key: 'music',
      title: 'Music',
      sub: 'Plays when guests open the invitation.',
      icon: 'music',
      toggleable: true,
    },
    {
      key: 'og',
      title: 'WhatsApp link preview',
      sub: 'How your link looks when you send it.',
      icon: 'share',
      fixed: true,
    },
  ];
  return secs.map((s, idx) => ({ ...s, num: idx + 1 }));
}

function defaultMainDate() {
  const d = new Date(Date.now() + 75 * 86400000);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function createBaroqueState(themeSlug = 'rose-garden', eventType = 'wedding') {
  const resolvedSlug = resolveBaroqueThemeSlug(themeSlug);
  const defs = getBaroqueFaithDefaults(resolvedSlug, eventType);
  const track = MUSIC_TRACKS.find((t) => t.id === 'a-thousand-years') || MUSIC_TRACKS[0];

  return {
    v: 1,
    mode: 'baroque',
    inviteId: `bq-${Math.random().toString(36).slice(2, 10)}`,
    themeSlug: resolvedSlug,
    eventType,
    sectionOrder: [...DEFAULT_BAROQUE_ORDER],
    enabledSections: {
      cover: true,
      date: true,
      functions: true,
      venue: true,
      photos: true,
      music: true,
      welcome: true,
    },
    openingTitle: defs.openingTitle,
    openingSub: 'You are invited',
    logoMode: 'default', // 'default' | 'custom' | 'none'
    customLogoSrc: '',
    customLogoBlob: null,

    displayOrder: 'groom',
    groomName: 'Aarav',
    brideName: 'Ananya',
    groomParents: 'Mr. & Mrs. Sharma',
    brideParents: 'Mr. & Mrs. Verma',
    childName: 'Kiaan',
    childParents: 'Mr. Rohit & Mrs. Neha Verma',
    childRelation: 'Son of',
    familyName: 'The Sharma Family',
    familyHosts: 'Mr. Rajesh & Mrs. Sunita Sharma',
    lineAbove: defs.lineAbove,
    invitationLine: defs.invitationLine,

    namesStyle: { font: '', bold: false, italic: false, color: '' },
    parentsStyle: { font: '', bold: false, italic: false, color: '' },

    cover: {
      src: './assets/images/photos/p3.jpg',
      blob: null,
      x: 0,
      y: 0,
      scale: 1,
      adjusting: false,
    },

    mainDate: defaultMainDate(),
    mainTime: '19:00',
    mainTimeLabel: '',
    showAddToCalendar: true,

    functions: [defs.defaultFn],

    venueName: 'The Heritage Palace Gardens',
    venueAddress: '14 Royal Courtyard Road, Civil Lines\nJaipur, Rajasthan 302006',
    mapsLink: '',
    cityWord: 'JAIPUR',

    photos: [
      { id: 'p1', src: './assets/images/photos/p1.jpg', blob: null, caption: '', x: 0, y: 0, scale: 1 },
      { id: 'p2', src: './assets/images/photos/p2.jpg', blob: null, caption: '', x: 0, y: 0, scale: 1 },
      { id: 'p3', src: './assets/images/photos/p3.jpg', blob: null, caption: '', x: 0, y: 0, scale: 1 },
      { id: 'p5', src: './assets/images/photos/p5.jpg', blob: null, caption: '', x: 0, y: 0, scale: 1 },
    ],
    galleryHeading: 'Our Story',

    music: {
      trackId: track.id,
      title: track.title,
      artist: track.artist,
      duration: track.dur || track.duration || 310,
      customSrc: '',
      songBlob: null,
      startSec: track.hook ?? 27,
      loopLen: 0,
      enabled: true,
    },

    welcomeMsg: 'We look forward to welcoming you',
    signOff: '',
    extraLine: '',

    og: {
      source: 'p6',
      defaultSrc: './assets/images/photos/p6.jpg',
      x: 0,
      y: 0,
      scale: 1,
      showNames: true,
      dataUrl: '',
    },
  };
}

export function normalizeBaroqueState(raw) {
  const base = createBaroqueState(raw?.themeSlug || 'rose-garden', raw?.eventType || 'wedding');
  const merged = {
    ...base,
    ...raw,
    v: 1,
    mode: 'baroque',
    themeSlug: resolveBaroqueThemeSlug(raw?.themeSlug || base.themeSlug),
    namesStyle: { ...base.namesStyle, ...(raw?.namesStyle || {}) },
    parentsStyle: { ...base.parentsStyle, ...(raw?.parentsStyle || {}) },
    cover: { ...base.cover, ...(raw?.cover || {}), adjusting: false },
    music: { ...base.music, ...(raw?.music || {}) },
    og: { ...base.og, ...(raw?.og || {}) },
    enabledSections: { ...base.enabledSections, ...(raw?.enabledSections || {}) },
  };
  if (!Array.isArray(merged.sectionOrder) || !merged.sectionOrder.length) {
    merged.sectionOrder = [...DEFAULT_BAROQUE_ORDER];
  }
  if (!Array.isArray(merged.functions)) merged.functions = [...base.functions];
  if (!Array.isArray(merged.photos)) merged.photos = [...base.photos];
  return merged;
}

export function switchBaroqueEventType(bq, nextType) {
  const prevMeta = BAROQUE_EVENT_TYPES[bq.eventType] || BAROQUE_EVENT_TYPES.wedding;
  const prevFaith = getBaroqueFaithDefaults(bq.themeSlug, bq.eventType);
  bq.eventType = nextType;

  const nextMeta = BAROQUE_EVENT_TYPES[nextType] || BAROQUE_EVENT_TYPES.wedding;
  const nextFaith = getBaroqueFaithDefaults(bq.themeSlug, nextType);

  if (!bq.openingTitle || bq.openingTitle === prevFaith.openingTitle || bq.openingTitle === prevMeta.openingTitle) {
    bq.openingTitle = nextFaith.openingTitle;
  }
  if (!bq.lineAbove || bq.lineAbove === prevFaith.lineAbove || bq.lineAbove === prevMeta.lineAbove) {
    bq.lineAbove = nextFaith.lineAbove;
  }
  if (!bq.invitationLine || bq.invitationLine === prevFaith.invitationLine || bq.invitationLine === prevMeta.invitationLine) {
    bq.invitationLine = nextFaith.invitationLine;
  }
}

export function computeBaroqueIdentity(bq, useFallbacks = true) {
  if (bq.eventType === 'birthday') {
    const n1 = (bq.childName || '').trim() || (useFallbacks ? 'Kiaan' : '');
    return {
      name1: n1,
      name2: '',
      lab1: bq.childRelation || 'Son of',
      par1: (bq.childParents || '').trim(),
      lab2: '',
      par2: '',
      headline: n1,
      eyebrow: bq.openingTitle || 'Happy Birthday',
      title: `${n1 || 'Birthday'} · ${bq.openingTitle || 'Happy Birthday'}`,
    };
  }
  if (bq.eventType === 'griha') {
    const n1 = (bq.familyName || '').trim() || (useFallbacks ? 'The Sharma Family' : '');
    return {
      name1: n1,
      name2: '',
      lab1: (bq.familyHosts || '').trim() ? 'Hosted by' : '',
      par1: (bq.familyHosts || '').trim(),
      lab2: '',
      par2: '',
      headline: n1,
      eyebrow: bq.openingTitle || 'Griha Pravesh',
      title: `${n1 || 'Griha Pravesh'} · ${bq.openingTitle || 'Griha Pravesh'}`,
    };
  }

  const brideFirst = bq.displayOrder === 'bride';
  const g = (bq.groomName || '').trim() || (useFallbacks ? 'Aarav' : '');
  const b = (bq.brideName || '').trim() || (useFallbacks ? 'Ananya' : '');
  const name1 = brideFirst ? b : g;
  const name2 = brideFirst ? g : b;
  return {
    name1,
    name2,
    lab1: brideFirst ? 'Daughter of' : 'Son of',
    par1: (brideFirst ? bq.brideParents : bq.groomParents).trim(),
    lab2: brideFirst ? 'Son of' : 'Daughter of',
    par2: (brideFirst ? bq.groomParents : bq.brideParents).trim(),
    headline: `${name1} & ${name2}`,
    eyebrow: bq.openingTitle || 'Shubh Vivaah',
    title: `${name1} & ${name2} · ${bq.openingTitle || 'Invitation'}`,
  };
}

export function validateBaroqueState(bq) {
  const missing = [];
  if (bq.eventType === 'wedding' || bq.eventType === 'engagement') {
    const groomFirst = bq.displayOrder !== 'bride';
    if (!String(bq.groomName || '').trim()) {
      missing.push({ label: 'Groom’s name', sec: 'couple', selector: groomFirst ? '#bqNameA' : '#bqNameB' });
    }
    if (!String(bq.brideName || '').trim()) {
      missing.push({ label: 'Bride’s name', sec: 'couple', selector: groomFirst ? '#bqNameB' : '#bqNameA' });
    }
    if (!String(bq.groomParents || '').trim()) {
      missing.push({ label: 'Groom’s parents (Son of)', sec: 'couple', selector: groomFirst ? '#bqParA' : '#bqParB' });
    }
    if (!String(bq.brideParents || '').trim()) {
      missing.push({ label: 'Bride’s parents (Daughter of)', sec: 'couple', selector: groomFirst ? '#bqParB' : '#bqParA' });
    }
  } else if (bq.eventType === 'birthday') {
    if (!String(bq.childName || '').trim()) {
      missing.push({ label: 'Birthday child’s name', sec: 'couple', selector: '#bqChildName' });
    }
    if (!String(bq.childParents || '').trim()) {
      missing.push({ label: 'Parents’ names', sec: 'couple', selector: '#bqChildParents' });
    }
  } else {
    if (!String(bq.familyName || '').trim()) {
      missing.push({ label: 'Family name', sec: 'couple', selector: '#bqFamilyName' });
    }
    if (!String(bq.familyHosts || '').trim()) {
      missing.push({ label: 'Hosts', sec: 'couple', selector: '#bqFamilyHosts' });
    }
  }

  if (!bq.mainDate) {
    missing.push({ label: 'Main date', sec: 'date', selector: '#bqMainDate' });
  }
  return missing;
}

export function formatBaroqueTime(sec) {
  const s = Math.max(0, Math.floor(sec || 0));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${String(r).padStart(2, '0')}`;
}
