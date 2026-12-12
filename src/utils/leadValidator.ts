import {
  EMAIL_REGEX,
  ARABIC_REGEX,
  VALIDATION_PATTERNS,
  VALIDATION_LIMITS,
} from "../constants";

export interface LeadFormValues {
  name: string;
  phone: string;
  email: string;
  budgetMin: string;
  budgetMax: string;
  bedroomsMin: string;
  notes: string;
}

export type LeadFormErrors = Partial<Record<keyof LeadFormValues, string>>;

export function validateLeadForm(values: LeadFormValues): LeadFormErrors {
  const errors: LeadFormErrors = {};

  // 1. Name
  const cleanName = values.name.trim();
  if (!cleanName) {
    errors.name = "Client name is required.";
  } else if (!VALIDATION_PATTERNS.FULL_NAME.test(cleanName)) {
    errors.name =
      "Name must be 2–80 letters only (Arabic or English, no numbers/symbols).";
  }

  // 2. Phone
  const cleanPhone = values.phone.replace(/[\s()-]/g, "");
  if (!cleanPhone) {
    errors.phone = "Phone number is required.";
  } else if (!VALIDATION_PATTERNS.PHONE.test(cleanPhone)) {
    errors.phone =
      "Enter a valid Egyptian (e.g. 01012345678) or international (+20...) phone number.";
  }

  // 3. Email
  const cleanEmail = values.email.trim();
  if (cleanEmail) {
    if (ARABIC_REGEX.test(cleanEmail)) {
      errors.email = "Email cannot contain Arabic characters.";
    } else if (!EMAIL_REGEX.test(cleanEmail)) {
      errors.email =
        "Please enter a valid email address (e.g. name@domain.com).";
    }
  }

  // 4. Budget Min & Max (يمنع 0 و 1 وأي قيمة أقل من 1,000)
  const minStr = values.budgetMin.trim();
  const maxStr = values.budgetMax.trim();

  if (minStr) {
    if (!VALIDATION_PATTERNS.BUDGET_AMOUNT.test(minStr)) {
      errors.budgetMin = "Enter a valid budget amount (cannot start with 0).";
    } else if (Number(minStr) < VALIDATION_LIMITS.BUDGET_MIN) {
      errors.budgetMin = `Min budget must be at least ${VALIDATION_LIMITS.BUDGET_MIN.toLocaleString()}.`;
    } else if (Number(minStr) > VALIDATION_LIMITS.BUDGET_MAX) {
      errors.budgetMin = "Budget exceeds maximum allowed limit.";
    }
  }

  if (maxStr) {
    if (!VALIDATION_PATTERNS.BUDGET_AMOUNT.test(maxStr)) {
      errors.budgetMax = "Enter a valid budget amount (cannot start with 0).";
    } else if (Number(maxStr) < VALIDATION_LIMITS.BUDGET_MIN) {
      errors.budgetMax = `Max budget must be at least ${VALIDATION_LIMITS.BUDGET_MIN.toLocaleString()}.`;
    } else if (Number(maxStr) > VALIDATION_LIMITS.BUDGET_MAX) {
      errors.budgetMax = "Budget exceeds maximum allowed limit.";
    }
  }

  if (
    minStr &&
    maxStr &&
    !errors.budgetMin &&
    !errors.budgetMax &&
    Number(minStr) > Number(maxStr)
  ) {
    errors.budgetMax =
      "Max budget must be greater than or equal to Min budget.";
  }

  // 5. Bedrooms
  const bedsStr = values.bedroomsMin.trim();
  if (bedsStr) {
    if (!VALIDATION_PATTERNS.POSITIVE_INT.test(bedsStr)) {
      errors.bedroomsMin = "Bedrooms must be a whole number (0–20).";
    } else if (Number(bedsStr) > VALIDATION_LIMITS.BEDROOMS_MAX) {
      errors.bedroomsMin = `Maximum allowed bedrooms is ${VALIDATION_LIMITS.BEDROOMS_MAX}.`;
    }
  }

  // 6. Notes
  if (values.notes.trim().length > VALIDATION_LIMITS.NOTES_MAX) {
    errors.notes = `Notes cannot exceed ${VALIDATION_LIMITS.NOTES_MAX} characters.`;
  }

  return errors;
}
