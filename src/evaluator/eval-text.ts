import type { TextNode } from "../parser/types";

export const evalText = (node: TextNode): string => {
  return node.value;
};
