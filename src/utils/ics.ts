import type { ItineraryItem } from '../shared/conferenceData.ts';

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,');
}

function foldIcsLine(line: string): string {
  if (line.length <= 75) return line;
  const parts: string[] = [];
  let idx = 0;
  parts.push(line.slice(0, 75));
  idx = 75;
  while (idx < line.length) {
    parts.push(' ' + line.slice(idx, idx + 74));
    idx += 74;
  }
  return parts.join('\r\n');
}

/**
 * Converts a conference date ("YYYY-MM-DD") and time ("HH:MM") in IST (+05:30)
 * to a UTC iCalendar timestamp ("YYYYMMDDTHHMMSSZ").
 */
function istToUtcIcsStamp(dateStr: string, timeStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const [hh, mm] = timeStr.split(':').map(Number);
  // IST is UTC + 5h30m, so UTC = IST - 330 minutes
  const utcMs = Date.UTC(y, m - 1, d, hh, mm, 0) - 330 * 60 * 1000;
  const dt = new Date(utcMs);
  const yyyy = String(dt.getUTCFullYear()).padStart(4, '0');
  const mo = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(dt.getUTCDate()).padStart(2, '0');
  const hours = String(dt.getUTCHours()).padStart(2, '0');
  const mins = String(dt.getUTCMinutes()).padStart(2, '0');
  const secs = String(dt.getUTCSeconds()).padStart(2, '0');
  return `${yyyy}${mo}${dd}T${hours}${mins}${secs}Z`;
}

function formatNowUtcStamp(): string {
  const dt = new Date();
  const yyyy = String(dt.getUTCFullYear()).padStart(4, '0');
  const mo = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(dt.getUTCDate()).padStart(2, '0');
  const hours = String(dt.getUTCHours()).padStart(2, '0');
  const mins = String(dt.getUTCMinutes()).padStart(2, '0');
  const secs = String(dt.getUTCSeconds()).padStart(2, '0');
  return `${yyyy}${mo}${dd}T${hours}${mins}${secs}Z`;
}

export function generateIcsContent(
  itinerary: ItineraryItem[],
  conferenceName = 'FinStack India & Digital Summit 2026'
): string {
  const dtStamp = formatNowUtcStamp();
  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//FinStack India//AI Event Concierge//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${escapeIcsText(conferenceName)}`,
  ];

  for (const item of itinerary) {
    const dtStart = istToUtcIcsStamp(item.date, item.startTime);
    const dtEnd = istToUtcIcsStamp(item.date, item.endTime);
    const description = [
      `Track: ${item.track}`,
      `Speaker: ${item.speaker} (${item.speakerRole})`,
      `IST Time: Day ${item.day} (${item.date}) ${item.startTime}-${item.endTime} IST`,
      `Concierge Match: ${(item.similarityScore * 100).toFixed(1)}%`,
      `Why Attend: ${item.rationale}`,
    ].join('\n');

    lines.push('BEGIN:VEVENT');
    lines.push(`UID:${escapeIcsText(item.sessionId)}-${dtStart}@finstack-concierge`);
    lines.push(`DTSTAMP:${dtStamp}`);
    lines.push(`DTSTART:${dtStart}`);
    lines.push(`DTEND:${dtEnd}`);
    lines.push(foldIcsLine(`SUMMARY:${escapeIcsText(item.title)}`));
    lines.push(foldIcsLine(`LOCATION:${escapeIcsText(item.room)}`));
    lines.push(foldIcsLine(`CATEGORIES:${escapeIcsText(item.track)}`));
    lines.push(foldIcsLine(`DESCRIPTION:${escapeIcsText(description)}`));
    lines.push('STATUS:CONFIRMED');
    lines.push('END:VEVENT');
  }

  lines.push('END:VCALENDAR');
  return lines.join('\r\n') + '\r\n';
}

export function downloadIcsFile(
  itinerary: ItineraryItem[],
  conferenceName?: string
): void {
  const content = generateIcsContent(itinerary, conferenceName);
  const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'finstack-2026-itinerary.ics';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
