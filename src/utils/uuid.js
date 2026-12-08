/**
 * Generate a new UUID without storing it.
 * @returns {string} A randomly generated UUID v4.
 */
export function uuid() {
  return crypto.randomUUID();
}
