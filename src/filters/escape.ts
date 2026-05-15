import { coerceToString } from "../utils/coerce-string";
import { escapeHtml } from "../utils/escape-html";

export const escape = (value: unknown): string => {
  return escapeHtml(coerceToString(value));
};
