import { coerceToString } from "../utils/coerce-string";

export const join = (value: unknown, separator: unknown = ""): string => {
  if (Array.isArray(value)) {
    return value.map(coerceToString).join(coerceToString(separator));
  }
  return coerceToString(value);
};
