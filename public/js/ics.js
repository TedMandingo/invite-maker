/**
 * Convert a local wall-clock YYYY-MM-DD + HH:MM in an IANA timezone into a UTC Date.
 */
export function zonedDateToUtc(dateStr, timeStr = '18:00', timeZone = 'UTC') {
  if (!dateStr) return null;
  const [y, m, d] = dateStr.split('-').map(Number);
  const [hh, mm] = (timeStr || '18:00').split(':').map(Number);
  if (!y || !m || !d) return null;

  const approxUtc = new Date(Date.UTC(y, m - 1, d, isNaN(hh) ? 18 : hh, isNaN(mm) ? 0 : mm, 0));
  try {
    const dtf = new Intl.DateTimeFormat('en-US', {
      timeZone,
      hour12: false,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    const parts = Object.fromEntries(dtf.formatToParts(approxUtc).map((p) => [p.type, p.value]));
    const asUtc = Date.UTC(
      Number(parts.year),
      Number(parts.month) - 1,
      Number(parts.day),
      Number(parts.hour) % 24,
      Number(parts.minute),
      Number(parts.second)
    );
    const offsetMs = asUtc - approxUtc.getTime();
    return new Date(approxUtc.getTime() - offsetMs);
  } catch {
    return approxUtc;
  }
}

function toIcsUtcStamp(dateObj) {
  const pad = (n) => String(n).padStart(2, '0');
  return (
    dateObj.getUTCFullYear() +
    pad(dateObj.getUTCMonth() + 1) +
    pad(dateObj.getUTCDate()) +
    'T' +
    pad(dateObj.getUTCHours()) +
    pad(dateObj.getUTCMinutes()) +
    pad(dateObj.getUTCSeconds()) +
    'Z'
  );
}

function escapeIcsText(str) {
  return String(str ?? '')
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,');
}

export function buildIcsContent(cfg) {
  const startUtc = zonedDateToUtc(cfg.date, cfg.time || '19:00', cfg.timezone || 'UTC');
  if (!startUtc) return '';
  const endUtc = new Date(startUtc.getTime() + 3 * 3600 * 1000);
  const nowUtc = new Date();
  const uid = `${cfg.inviteId || 'invite'}-${cfg.date}@invite-studio.local`;
  const loc = [cfg.venueName, cfg.venueAddr].filter(Boolean).join(', ');
  const summary = cfg.title || 'Celebration Invitation';
  const desc = [cfg.ceremony, cfg.invite, cfg.venueMap].filter(Boolean).join('\n');

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//InviteStudio//3DInvitation//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${toIcsUtcStamp(nowUtc)}`,
    `DTSTART:${toIcsUtcStamp(startUtc)}`,
    `DTEND:${toIcsUtcStamp(endUtc)}`,
    `SUMMARY:${escapeIcsText(summary)}`,
    loc ? `LOCATION:${escapeIcsText(loc)}` : '',
    desc ? `DESCRIPTION:${escapeIcsText(desc)}` : '',
    'BEGIN:VALARM',
    'TRIGGER:-P1D',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escapeIcsText('Reminder: ' + summary)}`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ].filter(Boolean);

  return lines.join('\r\n') + '\r\n';
}

export function buildGoogleCalendarUrl(cfg) {
  const startUtc = zonedDateToUtc(cfg.date, cfg.time || '19:00', cfg.timezone || 'UTC');
  if (!startUtc) return '';
  const endUtc = new Date(startUtc.getTime() + 3 * 3600 * 1000);
  const loc = [cfg.venueName, cfg.venueAddr].filter(Boolean).join(', ');
  const dates = `${toIcsUtcStamp(startUtc)}/${toIcsUtcStamp(endUtc)}`;
  return (
    `https://calendar.google.com/calendar/render?action=TEMPLATE` +
    `&text=${encodeURIComponent(cfg.title || 'Invitation')}` +
    `&dates=${dates}` +
    `&location=${encodeURIComponent(loc)}` +
    `&details=${encodeURIComponent(cfg.invite || '')}`
  );
}
