import { ulid } from "ulid";

export function generateUlid(): string {
  return ulid();
}

export function isValidUlid(id: unknown): boolean {
  if (typeof id !== "string") return false;
  return /^[0123456789ABCDEFGHJKMNPQRSTVWXYZ]{26}$/i.test(id);
}
