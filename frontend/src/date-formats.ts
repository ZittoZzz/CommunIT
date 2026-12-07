// These formatters have fixed locales/options. Reuse them across keystrokes,
// sorting and cards instead of repeatedly constructing the same Intl objects.
export const calendarPartsFormat = new Intl.DateTimeFormat('en', {timeZone:'Asia/Manila',year:'numeric',month:'2-digit',day:'2-digit'});
export const dayKeyFormat = new Intl.DateTimeFormat('en-CA', {timeZone:'Asia/Manila',year:'numeric',month:'2-digit',day:'2-digit'});
export const recordedDateFormat = new Intl.DateTimeFormat('en-PH', {timeZone:'Asia/Manila',year:'numeric',month:'short',day:'numeric'});
export const recordedTimeFormat = new Intl.DateTimeFormat('en-PH', {timeZone:'Asia/Manila',year:'numeric',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});
export const monthFormat = new Intl.DateTimeFormat('en-PH', {timeZone:'Asia/Manila',month:'short'});
export const shortDateFormat = new Intl.DateTimeFormat('en-PH', {timeZone:'Asia/Manila',month:'short',day:'numeric'});
export const weekdayFormat = new Intl.DateTimeFormat('en-PH', {timeZone:'Asia/Manila',weekday:'long'});
export const narrowWeekdayFormat = new Intl.DateTimeFormat('en-PH', {timeZone:'Asia/Manila',weekday:'narrow'});
export const legacyDayFormat = new Intl.DateTimeFormat('en-US', {timeZone:'Asia/Manila',weekday:'short',month:'short',day:'numeric'});
export const clockFormat = new Intl.DateTimeFormat('en-US', {timeZone:'Asia/Manila',hour:'numeric',minute:'2-digit',hour12:true});
