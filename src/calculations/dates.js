// Dates are stored as local calendar days (YYYY-MM-DD).
export function toIsoDate(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
export const today = () => toIsoDate(new Date());
export function addDays(date, days) {
  const d = new Date(`${date}T12:00:00`);
  d.setDate(d.getDate() + days);
  return toIsoDate(d);
}
export function daysBetween(start, end) {
  return Math.round((new Date(`${end}T12:00:00`) - new Date(`${start}T12:00:00`)) / 86400000);
}
export function resolveRange(preset, custom, firstDate, now = today()) {
  const first = firstDate && firstDate < now ? firstDate : addDays(now, -30);
  if (preset === 'all') return { from: first, to: now };
  if (preset === 'custom') {
    const a = custom.from || first, b = custom.to || now;
    return a <= b ? { from: a, to: b } : { from: b, to: a };
  }
  return { from: addDays(now, -Number(preset)), to: now };
}
