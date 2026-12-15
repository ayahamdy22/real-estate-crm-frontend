export function getLocalDatetimeNow(offsetMinutes = 0): string {
  const base = new Date(Date.now() + offsetMinutes * 60 * 1000);
  const tzOffsetMs = base.getTimezoneOffset() * 60 * 1000;
  return new Date(base.getTime() - tzOffsetMs).toISOString().slice(0, 16);
}

export function toLocalDatetimeValue(isoString?: string | null): string {
  if (!isoString) return "";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "";
  const tzOffsetMs = date.getTimezoneOffset() * 60 * 1000;
  return new Date(date.getTime() - tzOffsetMs).toISOString().slice(0, 16);
}

export function isNotPastDatetime(
  datetimeValue: string,
  graceSeconds = 60,
): boolean {
  const targetMs = new Date(datetimeValue).getTime();
  if (Number.isNaN(targetMs)) return false;
  return targetMs >= Date.now() - graceSeconds * 1000;
}

export function formatWhatsAppNumber(phone?: string | null): string {
  if (!phone) return "";
  const digits = phone.replace(/[^\d]/g, "");
  if (!digits) return "";
  if (digits.startsWith("00")) return digits.slice(2);
  if (digits.startsWith("0") && digits.length === 11) {
    return `20${digits.slice(1)}`;
  }
  return digits;
}

export function getApiErrorMessage(
  err: unknown,
  fallback = "Something went wrong. Please try again.",
): string {
  const raw = (err as { data?: { message?: string | string[] } })?.data
    ?.message;
  if (Array.isArray(raw)) return raw[0] || fallback;
  if (typeof raw === "string" && raw.trim()) return raw;
  return fallback;
}
