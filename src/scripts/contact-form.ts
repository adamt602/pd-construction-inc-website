import { site } from '../config/site';
import { formatPhoneInput, isValidEmail, isValidName, isValidPhone } from '../utils/validation';
import { requireElement } from './dom';
import { enhanceForm } from './form';

const form = requireElement<HTMLFormElement>('[data-contact-form]');
const input = (name: string) => requireElement<HTMLInputElement>(`[name="${name}"]`, form);

const rules = [
  { field: input('name'), isValid: isValidName, message: 'Please enter at least two characters.' },
  { field: input('email'), isValid: isValidEmail, message: 'Please enter a valid email address.' },
  { field: input('phone'), isValid: isValidPhone, message: 'Please enter a valid phone number.' },
];

function setFieldError(field: HTMLInputElement, message: string) {
  field.setAttribute('aria-invalid', String(message !== ''));
  requireElement(`#${field.id}-error`, form).textContent = message;
}

for (const { field } of rules) field.addEventListener('input', () => setFieldError(field, ''));

input('phone').addEventListener('input', (event) => {
  const field = event.currentTarget as HTMLInputElement;
  // Reformatting mid-edit would throw the caret to the end of the number.
  if (field.selectionStart === field.value.length) field.value = formatPhoneInput(field.value);
});

enhanceForm({
  form,
  pendingLabel: 'Sending…',
  failureMessage: `We could not send your inquiry. Please try again, or email ${site.email}.`,
  validate() {
    const failed = rules.filter(({ field, isValid }) => !isValid(field.value));
    for (const { field, message } of failed) setFieldError(field, message);
    failed[0]?.field.focus();
    return failed.length === 0;
  },
  async send(data) {
    const response = await fetch(form.action, {
      method: 'POST',
      body: data,
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) throw new Error(`Inquiry rejected with status ${response.status}`);
  },
});
