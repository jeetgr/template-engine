import type { RawBlockNode } from "../parser/types";

export const evalRawBlock = (node: RawBlockNode): string => {
  return node.value;
};
