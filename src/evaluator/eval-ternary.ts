import type { ExprNode, TernaryNode } from "../parser/types";
import type { EvalContext } from "./types";

export const evalTernary = (
  node: TernaryNode,
  ctx: EvalContext,
  evalExpr: (node: ExprNode, ctx: EvalContext) => unknown,
): unknown => {
  const condition = evalExpr(node.condition, ctx);
  return condition
    ? evalExpr(node.thenBranch, ctx)
    : evalExpr(node.elseBranch, ctx);
};
