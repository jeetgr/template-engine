import type { ASTNode, IfNode } from "../parser/types";
import type { ExprNode } from "../parser/types";
import { evalExpression } from "./eval-expression";
import type { EvalContext } from "./types";

const evaluateCondition = (node: ExprNode, ctx: EvalContext): boolean => {
  return Boolean(evalExpression(node, ctx));
};

export const evalIf = (
  node: IfNode,
  ctx: EvalContext,
  evaluate: (node: ASTNode, ctx: EvalContext) => string,
): string => {
  for (const branch of node.branches) {
    if (evaluateCondition(branch.condition, ctx)) {
      return branch.children
        .map((child: ASTNode) => evaluate(child, ctx))
        .join("");
    }
  }

  if (node.elseChildren.length > 0) {
    return node.elseChildren
      .map((child: ASTNode) => evaluate(child, ctx))
      .join("");
  }

  return "";
};
