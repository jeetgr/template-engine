import { coerceToString } from "../utils/coerce-string";

export const trim = (value: unknown): string => {
  return coerceToString(value).trim();
};
