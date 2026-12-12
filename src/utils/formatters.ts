export function formatCompactPrice(amount?: number | string | null): string {
  if (amount === undefined || amount === null || amount === "") return "N/A";
  const num = Number(amount);
  if (Number.isNaN(num)) return "N/A";

  if (num >= 1_000_000) {
    return `${(num / 1_000_000).toFixed(2).replace(/\.?0+$/, "")}M EGP`;
  }
  if (num >= 1_000) {
    return `${Math.round(num / 1_000).toLocaleString()}K EGP`;
  }
  return `${num.toLocaleString()} EGP`;
}

export function formatBudgetRange(
  min?: number | string | null,
  max?: number | string | null,
): string {
  if (!min && !max) return "Not specified";
  if (min && max)
    return `${formatCompactPrice(min)} – ${formatCompactPrice(max)}`;
  if (min) return `From ${formatCompactPrice(min)}`;
  return `Up to ${formatCompactPrice(max)}`;
}

export function formatDateTime(dateStr?: string | null): string {
  if (!dateStr) return "—";
  return new Date(dateStr).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function extractArray<T>(response: unknown): T[] {
  if (Array.isArray(response)) return response as T[];
  if (response && typeof response === "object") {
    const obj = response as Record<string, unknown>;
    if (Array.isArray(obj.data)) return obj.data as T[];
    if (Array.isArray(obj.matches)) return obj.matches as T[];
    if (Array.isArray(obj.results)) return obj.results as T[];
  }
  return [];
}

export function getPropertyImageUrl(url?: string | null): string | null {
  if (!url) return null;
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  const baseUrl = (
    import.meta.env.VITE_API_URL || "http://localhost:3000"
  ).replace(/\/api\/?$/, "");
  return `${baseUrl}${url.startsWith("/") ? "" : "/"}${url}`;
}
