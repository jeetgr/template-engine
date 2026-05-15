import type { ASTNode, ForNode } from "../parser/types";
import { evalExpression } from "./eval-expression";
import { createLoopContext, isLoopContext } from "./loop-context";
import type { EvalContext } from "./types";

export const evalFor = (
  node: ForNode,
  ctx: EvalContext,
  evaluate: (node: ASTNode, ctx: EvalContext) => string,
): string => {
  const iterable = evalExpression(node.iterable, ctx);

  let items: [unknown, unknown][] = [];

  if (Array.isArray(iterable)) {
    items = iterable.map((val, idx) => [idx, val]);
  } else if (typeof iterable === "object" && iterable !== null) {
    items = Object.entries(iterable);
  }

  if (items.length === 0) {
    return node.elseChildren
      .map((child: ASTNode) => evaluate(child, ctx))
      .join("");
  }

  const results: string[] = [];

  // Save current scope to restore later
  const originalLocals = { ...ctx.locals };

  try {
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      if (!item) continue;
      const [key, value] = item;

      // Set loop context
      const currentLoop = ctx.locals["loop"];
      const parentLoop = isLoopContext(currentLoop) ? currentLoop : undefined;
      ctx.locals["loop"] = createLoopContext(i, items.length, parentLoop);

      // Set iteration variables
      if (node.target.type === "Value") {
        ctx.locals[node.target.valueName] = value;
      } else {
        ctx.locals[node.target.keyName] = key;
        ctx.locals[node.target.valueName] = value;
      }

      results.push(
        node.children.map((child: ASTNode) => evaluate(child, ctx)).join(""),
      );
    }
  } finally {
    // Restore scope
    ctx.locals = originalLocals;
  }

  return results.join("");
};
