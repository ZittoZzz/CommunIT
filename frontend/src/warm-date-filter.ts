import {calendarDay, eventDay, type Competition} from './App';
import {shortDateFormat} from './date-formats';

export const dateChoices = {today: 'Today', week: 'This week', weeks: 'In a few weeks'};
export type DateChoice = keyof typeof dateChoices | '';
export type DateWindow = {from: string; through: string};
const shiftDay = (day: string, days: number) => new Date(Date.parse(`${day}T00:00:00Z`) + days * 86400000).toISOString().slice(0, 10);

export function dateWindow(choice: DateChoice, today: string): DateWindow | null {
  if (!choice) return null;
  if (choice === 'today') return {from: today, through: today};
  const weekday = new Date(`${today}T00:00:00Z`).getUTCDay();
  const monday = shiftDay(today, -(weekday + 6) % 7);
  return choice === 'week' ? {from: monday, through: shiftDay(monday, 6)}
    : {from: shiftDay(monday, 7), through: shiftDay(monday, 27)};
}

export function withinDateWindow(event: Competition, window: DateWindow): boolean {
  const start = eventDay(event);
  if (!start) return false;
  const end = calendarDay(event.end);
  const reversedTime = event.start?.precision === 'datetime' && event.end?.precision === 'datetime'
    && !!event.end.value && !!event.start.value && Date.parse(event.end.value) < Date.parse(event.start.value);
  // A verified multi-day event belongs to every day it spans. Missing/reversed
  // ends fall back to its own start; deadlines never supply a date boundary.
  const through = end && end >= start && !reversedTime ? end : start;
  return start <= window.through && through >= window.from;
}

export function dateWindowLabel(window: DateWindow | null): string {
  if (!window) return 'Tap a selected date again to clear it.';
  const label = (day: string) => shortDateFormat.format(new Date(`${day}T00:00:00Z`));
  return `${label(window.from)}${window.from === window.through ? '' : ` – ${label(window.through)}`} · Philippine Time`;
}
