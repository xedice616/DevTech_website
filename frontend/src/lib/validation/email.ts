const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** A plausible address of any provider: something, an @ and a domain with a dot. */
export function isEmail(value: string): boolean {
  return value.length <= 254 && EMAIL.test(value);
}
