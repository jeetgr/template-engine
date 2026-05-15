import { applyFilter } from "../filters";
import type { ExprNode, FilterNode } from "../parser/types";
import type { EvalContext } from "./types";

export const evalFilter = (
  node: FilterNode,
  ctx: EvalContext,
  evalExpr: (node: ExprNode, ctx: EvalContext) => unknown,
): unknown => {
  const value = evalExpr(node.expression, ctx);
  const args = node.args.map((arg) => evalExpr(arg, ctx));

  return applyFilter(
    node.name,
    value,
    args,
    ctx.options.filters,
    node.token.line,
    node.token.col,
  );
};
