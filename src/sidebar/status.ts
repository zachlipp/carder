import { AnkiUnreachableError } from "../anki";

export const UNREACHABLE_MESSAGE =
  "Can't reach Anki. Is Anki open with AnkiConnect installed? See README setup.";

export function errorMessage(error: unknown): string {
  if (error instanceof AnkiUnreachableError) return UNREACHABLE_MESSAGE;
  if (error instanceof Error) return error.message;
  return String(error);
}
