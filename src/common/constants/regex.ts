export const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
export const ARABIC_REGEX = /[\u0600-\u06FF]/;
export const STRONG_PASSWORD_REGEX =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[A-Za-z\d@$!%*?&#^()_\-+=]{6,}$/;

// Accepts Egyptian mobile (010/011/012/015 + 8 digits) or E.164 international (+countryCode + subscriber)
export const PHONE_REGEX = /^(?:01[0125]\d{8}|\+[1-9]\d{7,14})$/;

export const normalizePhone = (phone: string) =>
  phone.replace(/[\s()-]/g, "").trim();

export const isValidPhone = (phone: string) =>
  PHONE_REGEX.test(normalizePhone(phone));

export const VALIDATION_PATTERNS = {
  EMAIL: EMAIL_REGEX,
  ARABIC: ARABIC_REGEX,
  STRONG_PASSWORD: STRONG_PASSWORD_REGEX,
  FULL_NAME: /^[a-zA-Z\u0600-\u06FF\s'-]{2,80}$/,
  PHONE: PHONE_REGEX,
  POSITIVE_INT: /^\d+$/,
  BUDGET_AMOUNT: /^[1-9]\d*(\.\d{1,2})?$/,
  SAFE_TEXT: /^[a-zA-Z0-9\u0600-\u06FF\s.,!?()\-_:/'"\n\r]+$/,
} as const;

export const VALIDATION_LIMITS = {
  NAME_MIN: 2,
  NAME_MAX: 80,
  BUDGET_MIN: 1_000,
  BUDGET_MAX: 1_000_000_000,
  BEDROOMS_MAX: 20,
  NOTES_MAX: 1000,
} as const;

export const CURRENCY_OPTIONS = [
  { code: "EGP", symbol: "EGP", label: "EGP (ج.م)" },
  { code: "USD", symbol: "$", label: "USD ($)" },
] as const;

export type CurrencyCode = (typeof CURRENCY_OPTIONS)[number]["code"];
