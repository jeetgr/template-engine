import type { SetNode } from "../parser/types";
import { evalExpression } from "./eval-expression";
import type { EvalContext } from "./types";

export const evalSet = (node: SetNode, ctx: EvalContext): string => {
  const value = evalExpression(node.value, ctx);
  ctx.locals[node.name] = value;
  return "";
};
