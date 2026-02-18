export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZoneName: "short",
  }).format(date);
}

export function formatDateShort(date: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function categoryLabel(category: string): string {
  const labels: Record<string, string> = {
    markets: "MARKETS",
    intelligence: "INTELLIGENCE",
    culture: "CULTURE",
    breaking: "BREAKING NEWS",
  };
  return labels[category] || category.toUpperCase();
}

export function categoryColor(category: string): string {
  const colors: Record<string, string> = {
    markets: "bg-green-700",
    intelligence: "bg-blue-800",
    culture: "bg-purple-700",
    breaking: "bg-red-700",
  };
  return colors[category] || "bg-gray-700";
}
