import { UndefinedVariableError } from "../errors";
import type {
  BracketAccessNode,
  ExprNode,
  MemberAccessNode,
} from "../parser/types";
import type { EvalContext } from "./types";

const isRecord = (val: unknown): val is Record<string, unknown> =>
  (typeof val === "object" && val !== null) || typeof val === "function";

export const evalMemberAccess = (
  node: MemberAccessNode,
  ctx: EvalContext,
  evalExpr: (node: ExprNode, ctx: EvalContext) => unknown,
): unknown => {
  const object = evalExpr(node.object, ctx);

  if (object === null || object === undefined) {
    if (ctx.options.strict) {
      throw new UndefinedVariableError(
        `Property '${node.property}' of ${String(object)}`,
        node.token.line,
        node.token.col,
      );
    }
    return undefined;
  }

  if (isRecord(object)) {
    return object[node.property];
  }

  return undefined;
};

export const evalBracketAccess = (
  node: BracketAccessNode,
  ctx: EvalContext,
  evalExpr: (node: ExprNode, ctx: EvalContext) => unknown,
): unknown => {
  const object = evalExpr(node.object, ctx);
  const property = evalExpr(node.property, ctx);

  if (object === null || object === undefined) {
    if (ctx.options.strict) {
      throw new UndefinedVariableError(
        `Property '${String(property)}' of ${String(object)}`,
        node.token.line,
        node.token.col,
      );
    }
    return undefined;
  }

  const propKey = String(property);
  if (isRecord(object)) {
    return object[propKey];
  }

  return undefined;
};
