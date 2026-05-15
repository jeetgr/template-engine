import { RuntimeError } from "../errors";
import { defaultFilter } from "./default";
import { escape } from "./escape";
import { join } from "./join";
import { length } from "./length";
import { lower } from "./lower";
import { replace } from "./replace";
import { reverse } from "./reverse";
import { slice } from "./slice";
import { split } from "./split";
import { trim } from "./trim";
import { truncate } from "./truncate";
import type { FilterRegistry } from "./types";
import { upper } from "./upper";

export const BUILTIN_FILTERS: FilterRegistry = {
  upper,
  lower,
  trim,
  length,
  reverse,
  default: defaultFilter,
  escape,
  join,
  split,
  replace,
  slice,
  truncate,
};

export const applyFilter = (
  name: string,
  value: unknown,
  args: unknown[],
  registry: FilterRegistry,
  line: number,
  col: number,
): unknown => {
  // Context-specific filters take precedence over built-ins
  const filter = registry[name] || BUILTIN_FILTERS[name];

  if (!filter) {
    throw new RuntimeError(`Unknown filter '${name}'`, line, col);
  }

  return filter(value, ...args);
};
