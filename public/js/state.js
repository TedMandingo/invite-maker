import { getTheme } from './themes.js';
import { MUSIC_TRACKS } from './musicList.js';

export const OCCASION_META = {
  wedding: {
    label: 'Wedding',
    emo: '💍',
    icon: 'heart',
    openTitle: 'Shubh Vivaah',
    openSub: 'You are invited',
    together: 'Together with their families',
    invite: 'request the pleasure of your company at their wedding celebration',
    storyHead: 'Our Story',
    ceremonyLabel: 'Wedding Ceremony',
    welcome: 'With Warmth & Gratitude',
    signoff: 'With love, Sharma & Verma Families',
    hasFunctions: true,
    eyebrow: 'WEDDING INVITATION',
  },
  engagement: {
    label: 'Engagement',
    emo: '💞',
    icon: 'sparkles',
    openTitle: 'Shubh Sagai',
    openSub: 'Celebrate with us',
    together: 'Together with their families',
    invite: 'request the pleasure of your company at their engagement ceremony',
    storyHead: 'Moments Together',
    ceremonyLabel: 'Ring Ceremony',
    welcome: 'Save the Evening',
    signoff: 'With joy, Sharma & Verma Families',
    hasFunctions: false,
    eyebrow: 'ENGAGEMENT INVITATION',
  },
  birthday: {
    label: 'Birthday',
    emo: '🎂',
    icon: 'cake',
    openTitle: 'Happy Birthday',
    openSub: 'Join the celebration',
    together: 'With love and cheers',
    invite: 'invite you to celebrate a magical birthday evening',
    storyHead: 'Favorite Memories',
    ceremonyLabel: 'Cake Cutting & Dinner',
    welcome: 'Come Celebrate With Us',
    signoff: 'Warmly, The Verma Family',
    hasFunctions: false,
    eyebrow: 'BIRTHDAY INVITATION',
  },
  home: {
    label: 'Griha Pravesh',
    emo: '🏡',
    icon: 'home',
    openTitle: 'Griha Pravesh',
    openSub: 'New Beginnings',
    together: 'With the blessings of the Almighty',
    invite: 'request the pleasure of your company at the Griha Pravesh of our new home',
    storyHead: 'Our New Home',
    ceremonyLabel: 'Puja & Lunch',
    welcome: 'Bless Our New Abode',
    signoff: 'Warm regards, The Sharma Family',
    hasFunctions: false,
    eyebrow: 'HOUSEWARMING INVITATION',
  },
};

export const WIDGET_CATALOG = [
  { key: 'opening', title: '3D / Video Opening', sub: 'Entrance stage, crest & audio', fixed: true, icon: 'sparkles' },
  { key: 'hero', title: 'Hero & Names', sub: 'Headline, parents & cover photo', fixed: true, icon: 'type' },
  { key: 'letter', title: 'Personal Letter', sub: 'Envelope / vellum reveal card', fixed: false, icon: 'mail' },
  { key: 'date', title: 'Save-the-Date & .ics', sub: 'Flip card, countdown & calendar', fixed: false, icon: 'calendar' },
  { key: 'events', title: 'Schedule & Festivities', sub: '3D stack or editorial timeline', fixed: false, icon: 'layers' },
  { key: 'gallery', title: 'Photo Gallery', sub: '3D portrait carousel & crops', fixed: false, icon: 'image' },
  { key: 'venue', title: 'Venue & Lazy Map', sub: 'Address, directions & embed', fixed: false, icon: 'mapPin' },
  { key: 'dress', title: 'Dress Code & Details', sub: 'Color swatches, kids & travel', fixed: false, icon: 'palette' },
  { key: 'rsvp', title: 'RSVP Form', sub: 'Primary guest reply widget', fixed: false, icon: 'ticket' },
  { key: 'faq', title: 'FAQ & Closing', sub: 'Expandable Q&A & sign-off', fixed: false, icon: 'help' },
];

export const DEFAULT_WIDGET_ORDER = ['letter', 'date', 'events', 'gallery', 'venue', 'dress', 'rsvp', 'faq'];

export const COMMON_TIMEZONES = [
  'Asia/Kolkata',
  'Asia/Dubai',
  'Asia/Riyadh',
  'Asia/Singapore',
  'Europe/London',
  'Europe/Paris',
  'America/New_York',
  'America/Chicago',
  'America/Los_Angeles',
  'Australia/Sydney',
  'UTC',
];

export function detectBrowserTimezone() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kolkata';
  } catch {
    return 'Asia/Kolkata';
  }
}

function defaultFutureDate(daysAhead = 75) {
  const d = new Date(Date.now() + daysAhead * 86400000);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function createDefaultState(themeSlug = 'kumkum-red', type = 'wedding') {
  const theme = getTheme(themeSlug);
  const meta = OCCASION_META[type] || OCCASION_META.wedding;
  const track = MUSIC_TRACKS.find((t) => t.id === theme.defaultTrack) || MUSIC_TRACKS[0];
  const mainDate = defaultFutureDate(75);
  const haldiDate = defaultFutureDate(74);

  let openTitle = meta.openTitle;
  if (type === 'wedding') {
    if (theme.faith === 'christian') openTitle = 'Holy Matrimony';
    else if (theme.faith === 'muslim') openTitle = 'Nikah Mubarak';
    else if (theme.faith === 'editorial') openTitle = 'Save The Date';
  }

  return {
    v: 3,
    projectId: '',
    inviteId: `inv-${Math.random().toString(36).slice(2, 10)}`,
    promptText: '',
    theme: theme.slug,
    type,
    rtl: false,
    widgetOrder: [...DEFAULT_WIDGET_ORDER],
    enabledWidgets: {
      letter: true,
      date: true,
      events: true,
      gallery: true,
      venue: true,
      dress: true,
      rsvp: true,
      faq: true,
    },
    openTitle,
    openSub: meta.openSub,
    logoMode: 'default',
    logo: null,
    openingMode: 'css3d',
    openingVideoBlob: null,
    openingPosterBlob: null,
    openingFinalColor: theme.bg,
    order: 'groom',
    groom: 'Aarav',
    bride: 'Ananya',
    groomLab: 'Son of',
    brideLab: 'Daughter of',
    groomPar: 'Mr. & Mrs. Sharma',
    bridePar: 'Mr. & Mrs. Verma',
    child: 'Kiaan',
    childLab: 'Son of',
    childPar: 'Meera & Rohit Verma',
    family: 'The Sharma Family',
    hostPar: 'Raghav & Priya Sharma',
    together: meta.together,
    invite: meta.invite,
    letterStyle: theme.stage === 'glass' ? 'vellum' : 'envelope', // 'envelope' | 'vellum'
    letterTitle: 'Dearest Family & Friends,',
    letterBody: 'With full hearts and immense joy, we invite you to celebrate the beginning of our forever. Join us for warm evenings of music, laughter, and cherished traditions—your presence is the greatest blessing of all.',
    letterSignoff: 'With love, Aarav & Ananya',
    sty: {
      n: { f: '', b: 0, i: 0, c: '' },
      p: { f: '', b: 0, i: 0, c: '' },
    },
    cover: {
      from: 'demo',
      demo: 'assets/demos/cover-arch.jpg',
      blob: null,
      x: 50,
      y: 50,
      zoom: 1,
    },
    decorBlob: null,
    date: mainDate,
    time: '19:00',
    timezone: detectBrowserTimezone(),
    ceremony: meta.ceremonyLabel,
    calendar: true,
    eventsLayout: 'stack', // 'stack' | 'timeline'
    events: [
      {
        id: 'fn-haldi-1',
        key: 'haldi',
        emo: '💛',
        name: 'Haldi',
        scene: 'haldi',
        date: haldiDate,
        time: '10:30',
        venue: 'The Courtyard Lawn',
        dress: 'Shades of Sunshine Yellow',
        c1: '#f5b82e',
        c2: '#fde68a',
      },
    ],
    venue: {
      name: 'The Heritage Palace Gardens',
      addr: '14 Royal Courtyard Road, Civil Lines\nJaipur, Rajasthan 302006',
      map: '',
      embed: '',
      city: 'Jaipur',
    },
    photos: [
      { demo: 'assets/demos/story-1.jpg', blob: null, cap: 'Where our story began', x: 50, y: 50, zoom: 1 },
      { demo: 'assets/demos/story-2.jpg', blob: null, cap: 'Under the courtyard palms', x: 50, y: 50, zoom: 1 },
      { demo: 'assets/demos/story-3.jpg', blob: null, cap: 'Golden hour celebration', x: 50, y: 50, zoom: 1 },
      { demo: 'assets/demos/story-4.jpg', blob: null, cap: 'Dancing beneath the stars', x: 50, y: 50, zoom: 1 },
    ],
    storyHead: meta.storyHead,
    dressNote: 'Festive heritage tones with breathable evening silhouettes.',
    dressSwatches: [
      { label: 'Velvet Wine', note: 'Evening Reception & Pheras', c1: '#6e1628', c2: '#d9b47c' },
      { label: 'Sunlit Marigold', note: 'Morning Haldi & Courtyard', c1: '#f5b82e', c2: '#fde68a' },
      { label: 'Champagne Ivory', note: 'Cocktail & Welcome Dinner', c1: '#d9b47c', c2: '#fffdfa' },
    ],
    detailsNote: 'Valet parking is available at the East Gate. Families & children are warmly welcome.',
    faqs: [
      { q: 'What time should guests arrive?', a: 'Doors open 30 minutes prior to the ceremony for welcome refreshments.' },
      { q: 'Is parking or shuttle service available?', a: 'Complimentary valet parking is provided at the Heritage Palace main courtyard.' },
      { q: 'Are children welcome?', a: 'Yes, little ones are warmly invited to every celebration.' },
    ],
    song: 'default',
    songId: track.id,
    songBlob: null,
    songName: track.title,
    songArtist: track.artist,
    songDur: track.dur,
    songPeaks: track.peaks,
    songA: 0,
    songLen: track.dur,
    welcome: meta.welcome,
    fam: meta.signoff,
    kids: 'Your presence and blessings are all we wish for.',
    rsvpMode: 'webhook',
    rsvpEndpoint: '/api/rsvp',
    og: { from: 'cover', x: 50, y: 50, z: 1, names: true },
    contact: { email: '', phone: '', cc: '+91', code: '' },
    aiWorkflow: {
      brief: '',
      scriptScenes: [],
      storyboardPrompts: [],
      grokPrompt: '',
    },
    guideDone: [],
  };
}

export function normalizeState(raw) {
  const base = createDefaultState(raw?.theme || 'kumkum-red', raw?.type || 'wedding');
  const merged = {
    ...base,
    ...raw,
    v: 3,
    sty: {
      n: { ...base.sty.n, ...(raw?.sty?.n || {}) },
      p: { ...base.sty.p, ...(raw?.sty?.p || {}) },
    },
    cover: { ...base.cover, ...(raw?.cover || {}) },
    venue: { ...base.venue, ...(raw?.venue || {}) },
    og: { ...base.og, ...(raw?.og || {}) },
    contact: { ...base.contact, ...(raw?.contact || {}) },
    enabledWidgets: { ...base.enabledWidgets, ...(raw?.enabledWidgets || {}) },
    aiWorkflow: { ...base.aiWorkflow, ...(raw?.aiWorkflow || {}) },
  };
  if (!Array.isArray(merged.widgetOrder) || !merged.widgetOrder.length) {
    merged.widgetOrder = [...DEFAULT_WIDGET_ORDER];
  }
  return merged;
}

export function switchOccasion(state, nextType) {
  const prevMeta = OCCASION_META[state.type] || OCCASION_META.wedding;
  const nextMeta = OCCASION_META[nextType] || OCCASION_META.wedding;
  state.type = nextType;

  if (!state.openTitle || state.openTitle === prevMeta.openTitle || ['Holy Matrimony', 'Nikah Mubarak', 'Save The Date'].includes(state.openTitle)) {
    state.openTitle = nextMeta.openTitle;
  }
  if (!state.openSub || state.openSub === prevMeta.openSub) state.openSub = nextMeta.openSub;
  if (!state.together || state.together === prevMeta.together) state.together = nextMeta.together;
  if (!state.invite || state.invite === prevMeta.invite) state.invite = nextMeta.invite;
  if (!state.storyHead || state.storyHead === prevMeta.storyHead) state.storyHead = nextMeta.storyHead;
  if (!state.ceremony || state.ceremony === prevMeta.ceremonyLabel) state.ceremony = nextMeta.ceremonyLabel;
  if (!state.welcome || state.welcome === prevMeta.welcome) state.welcome = nextMeta.welcome;
  if (!state.fam || state.fam === prevMeta.signoff) state.fam = nextMeta.signoff;
}

export function computeIdentityParts(state, usePlaceholders = false) {
  if (state.type === 'birthday') {
    const n1 = (state.child || '').trim() || (usePlaceholders ? 'Kiaan' : '');
    return {
      name1: n1,
      name2: '',
      lab1: state.childLab || 'Son of',
      par1: (state.childPar || '').trim(),
      lab2: '',
      par2: '',
      title: `${n1 || 'Birthday'} · ${state.openTitle || 'Happy Birthday'}`,
    };
  }
  if (state.type === 'home') {
    const n1 = (state.family || '').trim() || (usePlaceholders ? 'The Sharma Family' : '');
    return {
      name1: n1,
      name2: '',
      lab1: (state.hostPar || '').trim() ? 'Hosted by' : '',
      par1: (state.hostPar || '').trim(),
      lab2: '',
      par2: '',
      title: `${n1 || 'Griha Pravesh'} · ${state.openTitle || 'Griha Pravesh'}`,
    };
  }

  const brideFirst = state.order === 'bride';
  const g = (state.groom || '').trim() || (usePlaceholders ? 'Aarav' : '');
  const b = (state.bride || '').trim() || (usePlaceholders ? 'Ananya' : '');
  const name1 = brideFirst ? b : g;
  const name2 = brideFirst ? g : b;
  const lab1 = brideFirst ? (state.brideLab || 'Daughter of') : (state.groomLab || 'Son of');
  const lab2 = brideFirst ? (state.groomLab || 'Son of') : (state.brideLab || 'Daughter of');
  const par1 = brideFirst ? (state.bridePar || '').trim() : (state.groomPar || '').trim();
  const par2 = brideFirst ? (state.groomPar || '').trim() : (state.bridePar || '').trim();

  return {
    name1,
    name2,
    lab1,
    par1,
    lab2,
    par2,
    title: `${name1 || 'Groom'} & ${name2 || 'Bride'} · ${state.openTitle || 'Invitation'}`,
  };
}

export function normalizeIdentityKey(name1, name2, date) {
  const norm = (s) => String(s ?? '').trim().toLowerCase().replace(/\s+/g, ' ');
  const pair = [norm(name1), norm(name2)].filter(Boolean).sort();
  return `${pair.join('|')}|${norm(date)}`;
}

export function validateForExport(state) {
  const missing = [];
  if (state.type === 'wedding' || state.type === 'engagement') {
    if (!(state.groom || '').trim()) missing.push({ label: "Groom's name", sec: 'hero', selector: '#inpName1' });
    if (!(state.bride || '').trim()) missing.push({ label: "Bride's name", sec: 'hero', selector: '#inpName2' });
  } else if (state.type === 'birthday') {
    if (!(state.child || '').trim()) missing.push({ label: "Birthday person's name", sec: 'hero', selector: '#inpChildName' });
  } else {
    if (!(state.family || '').trim()) missing.push({ label: 'Family name', sec: 'hero', selector: '#inpFamilyName' });
  }

  if (!state.date) {
    missing.push({ label: 'Main event date', sec: 'date', selector: '#inpMainDate' });
  }
  if (!(state.venue?.name || '').trim() && !(state.venue?.addr || '').trim()) {
    missing.push({ label: 'Venue name or address', sec: 'venue', selector: '#inpVenueName' });
  }
  return missing;
}
