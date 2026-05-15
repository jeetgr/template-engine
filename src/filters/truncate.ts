import { coerceToString } from "../utils/coerce-string";

export const truncate = (
  value: unknown,
  length: unknown,
  suffix: unknown = "...",
): string => {
  const str = coerceToString(value);
  const len = Number(length) || 0;
  const suff = coerceToString(suffix);

  if (str.length <= len) {
    return str;
  }

  return str.slice(0, len) + suff;
};
