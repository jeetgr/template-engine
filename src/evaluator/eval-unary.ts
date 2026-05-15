import { RuntimeError } from "../errors";
import type { ExprNode, UnaryOpNode } from "../parser/types";
import type { EvalContext } from "./types";

export const evalUnaryOp = (
  node: UnaryOpNode,
  ctx: EvalContext,
  evalExpr: (node: ExprNode, ctx: EvalContext) => unknown,
): unknown => {
  const value = evalExpr(node.argument, ctx);

  switch (node.operator) {
    case "!":
    case "not":
      return !value;
    case "-": {
      if (typeof value !== "number") {
        throw new RuntimeError(
          `Cannot apply '-' to '${typeof value}'`,
          node.token.line,
          node.token.col,
        );
      }
      return -value;
    }
    default: {
      const unhandled: never = node.operator;
      throw new RuntimeError(
        `Unhandled unary operator: ${String(unhandled)}`,
        node.token.line,
        node.token.col,
      );
    }
  }
};
