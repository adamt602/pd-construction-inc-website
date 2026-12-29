import { describe, expect, it } from 'vitest';
import {
  formatPhoneInput,
  isValidEmail,
  isValidName,
  isValidPhone,
} from '../../src/utils/validation';

describe('contact form validation', () => {
  it.each([
    ['', ''],
    ['661', '(661'],
    ['6612', '(661) 2'],
    ['661269', '(661) 269'],
    ['6612691899', '(661) 269-1899'],
    ['661-269-1899 x12', '(661) 269-1899'],
  ])('formats %j as %j', (typed, formatted) => {
    expect(formatPhoneInput(typed)).toBe(formatted);
  });

  it('treats the phone number as optional but complete', () => {
    expect(isValidPhone('  ')).toBe(true);
    expect(isValidPhone('(661) 269-1899')).toBe(true);
    expect(isValidPhone('(661) 269')).toBe(false);
  });

  it('requires a plausible name and email address', () => {
    expect(isValidName(' A ')).toBe(false);
    expect(isValidName('Al')).toBe(true);
    expect(isValidEmail(' owner@example.com ')).toBe(true);
    expect(isValidEmail('owner@example')).toBe(false);
    expect(isValidEmail('owner example.com')).toBe(false);
  });
});
