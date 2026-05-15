import type { FilterRegistry } from "../filters/types";

export type EvalOptions = {
  baseDir?: string;
  strict?: boolean;
  trimBlocks?: boolean;
  filters: FilterRegistry;
};

export type EvalContext = {
  globals: Record<string, unknown>;
  locals: Record<string, unknown>;
  options: EvalOptions;
  filename?: string;
  includeChain: string[];
};
