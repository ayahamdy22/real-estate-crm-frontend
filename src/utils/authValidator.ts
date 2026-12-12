import { EMAIL_REGEX, ARABIC_REGEX, STRONG_PASSWORD_REGEX } from "../constants";

export function validateEnglishEmail(email: string): string | null {
  const trimmed = email.trim();
  if (!trimmed) return "Email is required.";
  if (ARABIC_REGEX.test(trimmed)) {
    return "Email cannot contain Arabic characters. Please use English letters.";
  }
  if (!EMAIL_REGEX.test(trimmed)) {
    return "Please enter a valid English email address.";
  }
  return null;
}

export function validatePassword(
  password: string,
  requireStrong = true,
): string | null {
  if (!password) return "Password is required.";
  if (ARABIC_REGEX.test(password)) {
    return "Password cannot contain Arabic characters. Please switch to English keyboard.";
  }
  if (requireStrong && !STRONG_PASSWORD_REGEX.test(password)) {
    return "Password must be at least 6 English characters with uppercase, lowercase, and a number.";
  }
  return null;
}
