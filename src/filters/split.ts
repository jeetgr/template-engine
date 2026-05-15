import { coerceToString } from "../utils/coerce-string";

export const split = (value: unknown, separator: unknown): string[] => {
  return coerceToString(value).split(coerceToString(separator));
};
