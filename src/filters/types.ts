export type FilterFn = (value: unknown, ...args: unknown[]) => unknown;

export type FilterRegistry = Record<string, FilterFn>;
