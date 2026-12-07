import type {Competition} from './App';

// RFC 5545: https://www.rfc-editor.org/rfc/rfc5545.html
const utc = (date: Date) => date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
const text = (value: string) => value.replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/g, '').replace(/\\/g, '\\\\').replace(/\r\n|\r|\n/g, '\\n').replace(/[,;]/g, '\\$&');
function validDate(value: string) {
  const date = new Date(`${value}T00:00:00Z`);
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}
function moment(value: Competition['start']) {
  if (!value?.value) return null;
  if (value.precision === 'date') return validDate(value.value) ? {allDay: true, date: new Date(`${value.value}T00:00:00Z`)} : null;
  if (value.precision !== 'datetime' || !value.timezone || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:?\d{2})$/i.test(value.value) || !validDate(value.value.slice(0, 10))) return null;
  if (Number(value.value.slice(11, 13)) > 23 || Number(value.value.slice(14, 16)) > 59 || Number(value.value.slice(17, 19).replace(/\D.*/, '') || 0) > 59) return null;
  const date = new Date(value.value);
  return Number.isFinite(date.getTime()) ? {allDay: false, date} : null;
}
function fold(line: string) {
  const encoder = new TextEncoder();
  let result = '', bytes = 0;
  for (const char of line) {
    const size = encoder.encode(char).length;
    if (bytes + size > 75) { result += '\r\n '; bytes = 1; }
    result += char;
    bytes += size;
  }
  return result;
}
export function eventCalendar(event: Competition, permalink: string, location?: string | null, now = new Date()): string | null {
  if (event.date_conflicts?.length || ['date_conflict', 'cancelled', 'postponed'].includes(event.status) || ['cancelled', 'postponed'].includes(event.lifecycle || '')) return null;
  const start = moment(event.start || event.competition_date || null), end = moment(event.end);
  if (!start || event.end && (!end || end.allDay !== start.allDay || end.date < start.date || !start.allDay && end.date.getTime() === start.date.getTime())) return null;
  if (!/^https?:\/\//.test(permalink) || /[\r\n]/.test(permalink)) return null;
  const endpoint = (date: Date) => start.allDay ? `;VALUE=DATE:${date.toISOString().slice(0, 10).replace(/-/g, '')}` : `:${utc(date)}`;
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//CommunIT//Event Calendar//EN', 'CALSCALE:GREGORIAN', 'BEGIN:VEVENT',
    `UID:${encodeURIComponent(event.id)}@communit`, `DTSTAMP:${utc(now)}`, `DTSTART${endpoint(start.date)}`];
  // The board displays a date-only end as the last event day; iCalendar ends are exclusive.
  if (end) lines.push(`DTEND${endpoint(start.allDay ? new Date(end.date.getTime() + 86400000) : end.date)}`);
  lines.push(`SUMMARY:${text(event.name)}`, `URL:${permalink}`);
  const description = event.description?.trim() || event.summary?.trim();
  if (description) lines.push(`DESCRIPTION:${text(description)}`);
  if (location) lines.push(`LOCATION:${text(location)}`);
  return [...lines, 'END:VEVENT', 'END:VCALENDAR'].map(fold).join('\r\n') + '\r\n';
}
export function downloadCalendar(content: string, id: string) {
  const url = URL.createObjectURL(new Blob([content], {type: 'text/calendar;charset=utf-8'}));
  const link = document.createElement('a');
  link.href = url;
  link.download = `communit-${id.replace(/[^a-z0-9_-]/gi, '-').slice(0, 80)}.ics`;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
