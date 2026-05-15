export const length = (value: unknown): string => {
  if (Array.isArray(value)) {
    return String(value.length);
  }
  if (typeof value === "string") {
    return String(value.length);
  }
  return "0";
};
