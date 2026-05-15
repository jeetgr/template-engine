import { coerceToString } from "../utils/coerce-string";

export const reverse = (value: unknown): string => {
  if (Array.isArray(value)) {
    return Array.from<unknown>(value)
      .toReversed()
      .map(coerceToString)
      .join(",");
  }
  return coerceToString(value).split("").toReversed().join("");
};
