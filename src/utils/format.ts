/** `1` -> `01`, `12` -> `12` */
export const padIndex = (value: number) => String(value).padStart(2, '0');

/** `6612691899` -> `661.269.1899` */
export function formatPhone(digits: string, separator = '.'): string {
  return [digits.slice(0, 3), digits.slice(3, 6), digits.slice(6)].join(separator);
}

export const telHref = (phone: string) => `tel:+1${phone.replace(/\D/g, '')}`;
export const mailHref = (email: string) => `mailto:${email}`;
