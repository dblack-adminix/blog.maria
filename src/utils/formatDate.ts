export function formatDate(date: string) {
  try {
    const parsed = new Date(date);
    return new Intl.DateTimeFormat("ru-RU", {
      year: "numeric",
      month: "long",
      day: "2-digit",
    }).format(parsed);
  } catch {
    return date;
  }
}

