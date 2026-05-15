import { coerceToString } from "../utils/coerce-string";

export const slice = (
  value: unknown,
  start: unknown,
  end?: unknown,
): unknown => {
  const s = Number(start) || 0;
  const e = end !== undefined ? Number(end) : undefined;

  if (Array.isArray(value)) {
    return value.slice(s, e);
  }

  return coerceToString(value).slice(s, e);
};
