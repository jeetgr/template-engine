import { coerceToString } from "../utils/coerce-string";

export const defaultFilter = (value: unknown, fallback: unknown): string => {
  if (value === null || value === undefined || value === "") {
    return coerceToString(fallback);
  }
  return coerceToString(value);
};
