// Works out what to say about an exchange at a moment, from marketbell-data's UTC intervals.

// Runtimes disagree on short zone names (Node says GMT, Workers says GMT+0), so they are set here.
const ZONES = {
  'America/New_York': () => 'ET',
  'Asia/Tokyo': () => 'JST',
  'Asia/Hong_Kong': () => 'HKT',
  'Asia/Singapore': () => 'SGT',
  'Europe/London': (offset) => (offset === 'GMT+1' ? 'BST' : 'GMT'),
  'Europe/Berlin': (offset) => (offset === 'GMT+2' ? 'CEST' : 'CET'),
};
const EXTENDED = { pre: 'pre-market', post: 'after hours', overnight: 'overnight' };
const DAY = 86400;

function local(seconds, timeZone) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone, weekday: 'short', day: 'numeric', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZoneName: 'shortOffset',
  }).formatToParts(new Date(seconds * 1000));
  const p = Object.fromEntries(parts.map((x) => [x.type, x.value]));
  return {
    time: `${p.hour}:${p.minute}`,
    day: `${p.day} ${p.month} ${p.year}`,
    weekday: p.weekday,
    date: `${p.weekday} ${p.day} ${p.month}`,
    zone: ZONES[timeZone]?.(p.timeZoneName) ?? p.timeZoneName,
  };
}

const isoDate = (seconds, timeZone) =>
  new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(seconds * 1000));

/**
 * Returns { state, detail, until }. `state` is open, lunch break, pre-market, after hours,
 * overnight, holiday, closed or unknown. `until` is when the answer next changes (Unix seconds).
 */
export function status(exchange, now, validFrom = 0) {
  const unknown = { state: 'unknown', detail: '', until: null };
  if (now < validFrom || now >= exchange.valid_until) return unknown;

  const tz = exchange.timezone;
  const { intervals } = exchange;
  const i = intervals.findIndex(([start, end]) => start <= now && now < end);
  const kind = i < 0 ? null : intervals[i][2];

  if (kind === 'regular') {
    // Morning and afternoon sessions are one trading day: report the final close, not lunch.
    let last = i;
    while (['regular', 'break'].includes(intervals[last + 1]?.[2]) && intervals[last + 1][0] === intervals[last][1]) last++;
    const close = local(intervals[last][1], tz);
    return { state: 'open', detail: `closes ${close.time} ${close.zone}`, until: intervals[i][1] };
  }

  const next = intervals.find(([start, , k]) => k === 'regular' && start > now);
  if (!next) return unknown;
  const open = local(next[0], tz);
  const today = local(now, tz);

  if (kind === 'break') {
    return { state: 'lunch break', detail: `reopens ${open.time} ${open.zone}`, until: intervals[i][1] };
  }

  const when = open.day === today.day ? '' : next[0] - now < 6 * DAY ? `${open.weekday} ` : `${open.date} `;
  const detail = `opens ${when}${open.time} ${open.zone}`;
  if (kind) return { state: EXTENDED[kind] ?? 'closed', detail, until: intervals[i][1] };

  const date = isoDate(now, tz);
  const holiday = exchange.events.some((e) => e.date === date && e.kind === 'holiday');
  // The day itself can change the wording (holiday, weekday), so never hold it past the next interval.
  const upcoming = intervals.find(([start]) => start > now);
  return { state: holiday ? 'holiday' : 'closed', detail, until: upcoming[0] };
}
