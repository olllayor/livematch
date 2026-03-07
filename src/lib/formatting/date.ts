const matchDateDateFormatter = new Intl.DateTimeFormat(undefined, {
  weekday: "short",
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

const matchDateTimeFormatter = new Intl.DateTimeFormat(undefined, {
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
  timeZone: "UTC",
});

export function formatMatchDate(value: string | number | Date) {
  const date = new Date(value);

  return `${matchDateDateFormatter.format(date)} \u00b7 ${matchDateTimeFormatter.format(date)}`;
}
