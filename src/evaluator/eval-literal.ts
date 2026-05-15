import type { LiteralNode, LiteralValue } from "../parser/types";

export const evalLiteral = (node: LiteralNode): LiteralValue => {
  return node.value;
};
