const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_DIGITS = 10;
const MIN_NAME_LENGTH = 2;

const digitsOf = (value: string) => value.replace(/\D/g, '');

export const isValidName = (value: string) => value.trim().length >= MIN_NAME_LENGTH;
export const isValidEmail = (value: string) => EMAIL_PATTERN.test(value.trim());

/** Phone is optional: blank is valid, anything else must be a ten-digit US number. */
export const isValidPhone = (value: string) =>
  value.trim() === '' || digitsOf(value).length === PHONE_DIGITS;

/** Formats a partially typed number as `(555) 123-4567`. */
export function formatPhoneInput(value: string): string {
  const digits = digitsOf(value).slice(0, PHONE_DIGITS);
  if (digits.length === 0) return '';
  if (digits.length < 4) return `(${digits}`;
  if (digits.length < 7) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
  return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
}
