import { getTheme, MUSIC_TRACKS } from './themes.js';
import { SAMPLE_COVER_IMAGE, SAMPLE_GALLERY_PHOTOS, SAMPLE_OG_IMAGE } from './sampleAssets.js';

export const EVENT_TYPE_META = {
  wedding: {
    label: 'Wedding',
    emo: '💍',
    openingTitle: 'Shubh Vivaah',
    lineAbove: 'Together with their families',
    invitationLine: 'request the pleasure of your company at their wedding',
    datePlaceholder: 'e.g. Pheras',
  },
  engagement: {
    label: 'Engagement',
    emo: '💞',
    openingTitle: 'Shubh Sagai',
    lineAbove: 'Together with their families',
    invitationLine: 'request the pleasure of your company at their engagement ceremony',
    datePlaceholder: 'e.g. Ring ceremony',
  },
  birthday: {
    label: 'Birthday',
    emo: '🎂',
    openingTitle: 'Happy Birthday',
    lineAbove: 'Come celebrate with us',
    invitationLine: 'invite you to celebrate the birthday',
    datePlaceholder: 'e.g. Cake cutting',
  },
  griha: {
    label: 'Griha Pravesh',
    emo: '🏡',
    openingTitle: 'Griha Pravesh',
    lineAbove: 'With the blessings of the Almighty',
    invitationLine: 'request the pleasure of your company at the Griha Pravesh of our new home',
    datePlaceholder: 'e.g. Griha Pravesh Puja',
  },
};

export function getFaithDefaults(themeSlug, eventType) {
  const theme = getTheme(themeSlug);
  const base = EVENT_TYPE_META[eventType] || EVENT_TYPE_META.wedding;

  if (eventType === 'wedding') {
    if (theme.faith === 'christian') {
      return {
        openingTitle: 'Holy Matrimony',
        lineAbove: 'Together with their families',
        invitationLine: 'request the honour of your presence as they say “I do”',
        defaultFn: { id: 'holy-matrimony', emo: '⛪', name: 'Holy Matrimony', date: '', time: '', venue: '', dressCode: null },
        emblemLabel: 'Cross',
      };
    }
    if (theme.faith === 'muslim') {
      return {
        openingTitle: 'Nikah Mubarak',
        lineAbove: 'With the blessings of Allah',
        invitationLine: 'request the honour of your presence at the Nikah ceremony',
        defaultFn: { id: 'nikah', emo: '🌙', name: 'Nikah', date: '', time: '', venue: '', dressCode: null },
        emblemLabel: 'Crescent',
      };
    }
    return {
      openingTitle: base.openingTitle,
      lineAbove: base.lineAbove,
      invitationLine: base.invitationLine,
      defaultFn: { id: 'haldi', emo: '💛', name: 'Haldi', date: '', time: '', venue: '', dressCode: null },
      emblemLabel: 'Ganesha',
    };
  }

  return {
    openingTitle: base.openingTitle,
    lineAbove: base.lineAbove,
    invitationLine: base.invitationLine,
    defaultFn: { id: 'haldi', emo: '💛', name: 'Haldi', date: '', time: '', venue: '', dressCode: null },
    emblemLabel: theme.faith === 'christian' ? 'Cross' : theme.faith === 'muslim' ? 'Crescent' : 'Ganesha',
  };
}

export function createInitialState(themeSlug = 'rose-garden', eventType = 'wedding') {
  const faithDefs = getFaithDefaults(themeSlug, eventType);
  const defaultTrack = MUSIC_TRACKS[3] || MUSIC_TRACKS[0]; // A Thousand Years as rich initial default or Design's own

  return {
    themeSlug,
    eventType,
    collapsed: {},

    // 1. Opening & logo
    openingTitle: faithDefs.openingTitle,
    openingSub: 'You are invited',
    logoMode: 'default', // 'default' | 'custom' | 'none'
    customLogoSrc: '',

    // 2. Couple / Birthday / Griha
    displayOrder: 'groom', // 'groom' | 'bride'
    groomName: '',
    brideName: '',
    groomParents: '',
    brideParents: '',
    childName: '',
    childParents: '',
    childRelation: 'Son of', // 'Son of' | 'Daughter of'
    familyName: '',
    familyHosts: '',
    lineAbove: faithDefs.lineAbove,
    invitationLine: faithDefs.invitationLine,

    namesStyle: { font: '', bold: false, italic: false, color: '' },
    parentsStyle: { font: '', bold: false, italic: false, color: '' },

    // 3. Cover photo
    cover: {
      src: SAMPLE_COVER_IMAGE,
      x: 0,
      y: 0,
      scale: 1,
      adjusting: false,
    },

    // 4. Main date
    mainDate: '',
    mainTime: '',
    mainTimeLabel: '',
    showAddToCalendar: true,

    // 5. Functions (wedding only)
    functions: [faithDefs.defaultFn],

    // 6. Venue
    venueName: '',
    venueAddress: '',
    mapsLink: '',
    cityWord: '',

    // 7. Gallery photos
    photos: SAMPLE_GALLERY_PHOTOS.map((p) => ({ ...p })),
    galleryHeading: 'Our Story',

    // 8. Music
    music: {
      trackId: defaultTrack.id,
      title: defaultTrack.title,
      artist: defaultTrack.artist,
      duration: defaultTrack.duration,
      customSrc: '',
      startSec: 27,
      loopLen: 0, // 0 = Full (to the end), or 15, 30, 45, 60
      enabled: true,
    },

    // 9. Welcome message
    welcomeMsg: 'We look forward to welcoming you',
    signOff: '',
    extraLine: '',

    // 10. WhatsApp OG link preview
    og: {
      source: 'p6', // 'p6' | 'cover' | photo id
      x: 0,
      y: 0,
      scale: 1,
      showNames: true,
      dataUrl: '',
      defaultSrc: SAMPLE_OG_IMAGE,
    },
  };
}
