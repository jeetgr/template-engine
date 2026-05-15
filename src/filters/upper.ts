import { coerceToString } from "../utils/coerce-string";

export const upper = (value: unknown): string => {
  return coerceToString(value).toUpperCase();
};
