import { UndefinedVariableError } from "../errors";
import type { IdentifierNode } from "../parser/types";
import type { EvalContext } from "./types";

export const evalIdentifier = (
  node: IdentifierNode,
  ctx: EvalContext,
): unknown => {
  const { name } = node;

  if (name in ctx.locals) {
    return ctx.locals[name];
  }

  if (name in ctx.globals) {
    return ctx.globals[name];
  }

  if (ctx.options.strict) {
    throw new UndefinedVariableError(name, node.token.line, node.token.col);
  }

  return undefined;
};
