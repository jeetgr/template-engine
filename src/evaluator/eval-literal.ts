import type {
  ArrayLiteralNode,
  ExprNode,
  LiteralNode,
  LiteralValue,
  ObjectLiteralNode,
} from "../parser/types";
import type { EvalContext } from "./types";

export const evalLiteral = (node: LiteralNode): LiteralValue => {
  return node.value;
};

export const evalArrayLiteral = (
  node: ArrayLiteralNode,
  ctx: EvalContext,
  evalExpr: (node: ExprNode, ctx: EvalContext) => unknown,
): unknown[] => {
  return node.elements.map((el) => evalExpr(el, ctx));
};

export const evalObjectLiteral = (
  node: ObjectLiteralNode,
  ctx: EvalContext,
  evalExpr: (node: ExprNode, ctx: EvalContext) => unknown,
): Record<string, unknown> => {
  const result: Record<string, unknown> = {};
  for (const { key, value } of node.properties) {
    result[key] = evalExpr(value, ctx);
  }
  return result;
};
