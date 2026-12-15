// Turns one object from src/data/events.json into the lines the Events page shows.
// Returns null when the object is missing a required field, so the build can stop
// with a clear message instead of guessing.

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

function dateParts(iso) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return null;
  return { weekday: WEEKDAYS[date.getUTCDay()], month: MONTHS[month - 1], day, year };
}

/** A real YYYY-MM-DD date, or null when the value is missing or a placeholder. */
export function formatIsoDate(iso) {
  const parts = dateParts(typeof iso === 'string' ? iso.trim() : '');
  if (!parts) return null;
  return {
    ...parts,
    long: `${parts.weekday}, ${parts.month} ${parts.day}, ${parts.year}`,
    headline: `${parts.month} ${parts.day}, ${parts.year}`,
  };
}

/**
 * @param {object} event
 * @returns {{ title: string, time: string, when: string, kicker: string, headline: string, weekly: boolean, place: string } | null}
 */
export function describeEvent(event) {
  if (!event || typeof event.title !== 'string' || !event.title.trim()) return null;
  if (typeof event.time !== 'string' || !event.time.trim()) return null;
  if (event.place != null && (typeof event.place !== 'string' || !event.place.trim())) return null;
  const hasWeekly = event.weekly != null && event.weekly !== '';
  const hasDate = event.date != null && event.date !== '';
  if (hasWeekly === hasDate) return null;

  const place = typeof event.place === 'string' ? event.place.trim() : '';
  const title = event.title.trim();
  const time = event.time.trim();

  if (hasWeekly) {
    if (typeof event.weekly !== 'string' || !WEEKDAYS.includes(event.weekly)) return null;
    const when = `Every ${event.weekly}`;
    return { title, time, when, kicker: 'Every week', headline: when, weekly: true, place };
  }

  const parts = dateParts(event.date);
  if (!parts) return null;
  return {
    title,
    time,
    when: `${parts.weekday}, ${parts.month} ${parts.day}, ${parts.year}`,
    kicker: parts.weekday,
    headline: `${parts.month} ${parts.day}, ${parts.year}`,
    weekly: false,
    place,
  };
}
