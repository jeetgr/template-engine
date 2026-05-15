export type LoopContext = {
  index: number;
  index0: number;
  revindex: number;
  revindex0: number;
  first: boolean;
  last: boolean;
  length: number;
  parent?: LoopContext;
};

export const createLoopContext = (
  currentIndex: number,
  totalLength: number,
  parent?: LoopContext,
): LoopContext => {
  return {
    index: currentIndex + 1,
    index0: currentIndex,
    revindex: totalLength - currentIndex,
    revindex0: totalLength - currentIndex - 1,
    first: currentIndex === 0,
    last: currentIndex === totalLength - 1,
    length: totalLength,
    parent,
  };
};

export const isLoopContext = (val: unknown): val is LoopContext => {
  return (
    typeof val === "object" && val !== null && "index" in val && "length" in val
  );
};
