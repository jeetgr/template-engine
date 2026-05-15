import { coerceToString } from "../utils/coerce-string";

export const replace = (value: unknown, from: unknown, to: unknown): string => {
  return coerceToString(value).replaceAll(
    coerceToString(from),
    coerceToString(to),
  );
};
