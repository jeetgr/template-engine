import { RuntimeError } from "../errors";
import type { ExprNode, LogicalOpNode } from "../parser/types";
import type { EvalContext } from "./types";

export const evalLogicalOp = (
  node: LogicalOpNode,
  ctx: EvalContext,
  evalExpr: (node: ExprNode, ctx: EvalContext) => unknown,
): unknown => {
  const left = evalExpr(node.left, ctx);

  if (node.operator === "&&") {
    return left ? evalExpr(node.right, ctx) : left;
  }

  if (node.operator === "||") {
    return left ? left : evalExpr(node.right, ctx);
  }

  const unhandled: never = node.operator;
  throw new RuntimeError(
    `Unhandled logical operator: ${String(unhandled)}`,
    node.token.line,
    node.token.col,
  );
};
