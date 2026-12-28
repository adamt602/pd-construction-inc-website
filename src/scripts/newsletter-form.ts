import { isValidEmail } from '../utils/validation';
import { requireElement } from './dom';
import { enhanceForm } from './form';

const form = requireElement<HTMLFormElement>('[data-newsletter-form]');
const email = requireElement<HTMLInputElement>('[name="EMAIL"]', form);

const { setError } = enhanceForm({
  form,
  pendingLabel: 'Joining…',
  failureMessage: 'We couldn’t save your subscription. Please try again.',
  validate() {
    const isValid = isValidEmail(email.value);
    email.setAttribute('aria-invalid', String(!isValid));
    if (!isValid) {
      setError('Please enter a valid email address.');
      email.focus();
    }
    return isValid;
  },
  async send(data) {
    // Brevo sends no CORS headers, so the response is opaque: only network failures are detectable.
    await fetch(form.action, { method: 'POST', body: data, mode: 'no-cors' });
  },
});

email.addEventListener('input', () => {
  email.removeAttribute('aria-invalid');
  setError('');
});
