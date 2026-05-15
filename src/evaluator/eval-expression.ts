import { RuntimeError } from "../errors";
import type { ExprNode } from "../parser/types";
import { evalBinaryOp } from "./eval-binary";
import { evalFilter } from "./eval-filter";
import { evalIdentifier } from "./eval-identifier";
import {
  evalArrayLiteral,
  evalLiteral,
  evalObjectLiteral,
} from "./eval-literal";
import { evalLogicalOp } from "./eval-logical";
import { evalMemberAccess, evalBracketAccess } from "./eval-member";
import { evalTernary } from "./eval-ternary";
import { evalUnaryOp } from "./eval-unary";
import type { EvalContext } from "./types";

export const evalExpression = (node: ExprNode, ctx: EvalContext): unknown => {
  switch (node.type) {
    case "Literal":
      return evalLiteral(node);
    case "ArrayLiteral":
      return evalArrayLiteral(node, ctx, evalExpression);
    case "ObjectLiteral":
      return evalObjectLiteral(node, ctx, evalExpression);
    case "Identifier":
      return evalIdentifier(node, ctx);
    case "UnaryOp":
      return evalUnaryOp(node, ctx, evalExpression);
    case "BinaryOp":
      return evalBinaryOp(node, ctx, evalExpression);
    case "LogicalOp":
      return evalLogicalOp(node, ctx, evalExpression);
    case "Ternary":
      return evalTernary(node, ctx, evalExpression);
    case "MemberAccess":
      return evalMemberAccess(node, ctx, evalExpression);
    case "BracketAccess":
      return evalBracketAccess(node, ctx, evalExpression);
    case "Filter":
      return evalFilter(node, ctx, evalExpression);
    default: {
      const exhaustiveCheck: never = node;
      throw new RuntimeError(
        `Unhandled expression type: ${JSON.stringify(exhaustiveCheck)}`,
        0,
        0,
      );
    }
  }
};
