const TIME_ZONE = "Asia/Ulaanbaatar";

export function getCurrentWeekStart() {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const number = (type: string) =>
    Number(parts.find((part) => part.type === type)?.value);

  const date = new Date(
    Date.UTC(number("year"), number("month") - 1, number("day")),
  );

  const day = date.getUTCDay();
  date.setUTCDate(date.getUTCDate() - ((day + 6) % 7));

  return date.toISOString().slice(0, 10);
}

export function moveWeek(weekStart: string, amount: number) {
  const date = new Date(`${weekStart}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + amount * 7);

  return date.toISOString().slice(0, 10);
}

export function weekLabel(weekStart: string) {
  const end = moveWeek(weekStart, 1);
  const endDate = new Date(`${end}T00:00:00Z`);
  endDate.setUTCDate(endDate.getUTCDate() - 1);

  return `${weekStart} – ${endDate.toISOString().slice(0, 10)}`;
}
