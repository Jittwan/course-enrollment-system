import { randomInt } from "node:crypto";

/**
 * Reference code handed to the applicant after enrollment. Together with their
 * password it is the login credential, so it must be unguessable and easy to
 * type. Format: `CE-XXXXXXXX` using an unambiguous alphabet (no 0/O/1/I).
 */

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const PREFIX = "CE-";
const BODY_LENGTH = 8;

export function generateReferenceCode(): string {
  let body = "";
  for (let i = 0; i < BODY_LENGTH; i++) {
    body += ALPHABET[randomInt(ALPHABET.length)];
  }
  return PREFIX + body;
}

const REFERENCE_RE = new RegExp(`^${PREFIX}[${ALPHABET}]{${BODY_LENGTH}}$`);

/** Normalizes user input (uppercase, trim) so login is case-insensitive. */
export function normalizeReferenceCode(input: string): string {
  return input.trim().toUpperCase();
}

export function isValidReferenceCode(input: string): boolean {
  return REFERENCE_RE.test(normalizeReferenceCode(input));
}
