import { coerceToString } from "../utils/coerce-string";

export const lower = (value: unknown): string => {
  return coerceToString(value).toLowerCase();
};
