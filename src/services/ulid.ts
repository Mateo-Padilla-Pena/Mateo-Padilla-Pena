import { ulid } from "ulid";

/**
 * Genera un ULID estándar (26 caracteres alfanuméricos Crockford Base32)
 * Utilizado exclusivamente por la capa backend para la gestión de entidades en la base de datos.
 */
export function generateUlid(): string {
  return ulid();
}

/**
 * Valida si un identificador cumple con la especificación canónica ULID
 */
export function isValidUlid(id: unknown): boolean {
  if (typeof id !== "string") return false;
  return /^[0123456789ABCDEFGHJKMNPQRSTVWXYZ]{26}$/i.test(id);
}
