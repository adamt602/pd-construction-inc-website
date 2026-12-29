/** Submission behaviour shared by the contact and newsletter forms. */
import { requireElement } from './dom';

interface FormOptions {
  form: HTMLFormElement;
  /** Returns false when the form should not be sent. */
  validate: () => boolean;
  /** Delivers the form; rejects when delivery failed. */
  send: (data: FormData) => Promise<void>;
  pendingLabel: string;
  failureMessage: string;
}

export function enhanceForm(options: FormOptions): { setError: (message: string) => void } {
  const { form, validate, send, pendingLabel, failureMessage } = options;
  const fields = requireElement('[data-form-fields]', form);
  const success = requireElement('[data-form-success]', form);
  const error = requireElement('[data-form-error]', form);
  const button = requireElement<HTMLButtonElement>('[data-submit]', form);
  const buttonLabel = button.innerHTML;
  const setError = (message: string) => {
    error.textContent = message;
  };

  // Our own messages replace the browser's; without scripts the native ones remain.
  form.noValidate = true;
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    setError('');
    if (button.disabled || !validate()) return;

    button.disabled = true;
    button.textContent = pendingLabel;
    try {
      await send(new FormData(form));
      form.reset();
      fields.hidden = true;
      success.hidden = false;
      success.focus();
    } catch {
      setError(failureMessage);
    } finally {
      button.disabled = false;
      button.innerHTML = buttonLabel;
    }
  });

  return { setError };
}
