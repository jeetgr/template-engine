import { RuntimeError } from "../errors";
import type { FilterRegistry } from "./types";

export const BUILTIN_FILTERS: FilterRegistry = {
  // TODO: Add in Step 43
};

export const applyFilter = (
  name: string,
  value: unknown,
  args: unknown[],
  registry: FilterRegistry,
  line: number,
  col: number,
): string => {
  // Context-specific filters take precedence over built-ins
  const filter = registry[name] || BUILTIN_FILTERS[name];

  if (!filter) {
    throw new RuntimeError(`Unknown filter '${name}'`, line, col);
  }

  return filter(value, ...args);
};
