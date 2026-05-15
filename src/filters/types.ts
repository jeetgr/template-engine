export type FilterFn = (value: unknown, ...args: unknown[]) => string;

export type FilterRegistry = Record<string, FilterFn>;
