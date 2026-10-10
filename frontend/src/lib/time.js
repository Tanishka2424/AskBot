// Time-of-day theme + daily thought. No network, no backend.
export const getPeriod = (d = new Date()) => {
  const h = d.getHours();
  return h >= 5 && h < 12 ? 'morning' : h < 17 ? 'afternoon' : h < 21 ? 'evening' : 'night';
};

// Change 'Good night' to 'Good evening' here if you prefer.
export const GREETINGS = {
  morning: 'Good morning',
  afternoon: 'Good afternoon',
  evening: 'Good evening',
  night: 'Good night',
};

// Every thought is five words or fewer.
const THOUGHTS = [
  'Small steps count.', 'Stay curious.', 'Progress beats perfection.', 'Learn something new.',
  'Consistency creates confidence.', 'Begin before you’re ready.', 'Ask better questions.',
  'Keep it simple.', 'One thing at a time.', 'Done beats perfect.', 'Be kind. Stay curious.',
  'Think, then build.', 'Make it clear.', 'Curiosity compounds daily.', 'Trust the process.',
];

// Same thought all day: picked from the calendar date, not randomly.
export const thoughtOfTheDay = (d = new Date()) =>
  THOUGHTS[Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5) % THOUGHTS.length];

export const dateLabel = (d = new Date()) =>
  new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }).format(d);

// Sidebar grouping: Today / Previous 7 days / Older
export function groupByDate(items, now = Date.now()) {
  const day = 864e5, start = new Date(now).setHours(0, 0, 0, 0);
  const g = { Today: [], 'Previous 7 days': [], Older: [] };
  items.forEach((c) => (c.updatedAt >= start ? g.Today : c.updatedAt >= start - 6 * day ? g['Previous 7 days'] : g.Older).push(c));
  return Object.entries(g).filter(([, v]) => v.length);
}
