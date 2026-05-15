import * as fs from "node:fs";
import * as path from "node:path";

import { CircularIncludeError, IncludeError } from "../errors";
import { tokenize } from "../lexer";
import { parse } from "../parser";
import type { ASTNode, IncludeNode } from "../parser/types";
import { coerceToString } from "../utils/coerce-string";
import { evalExpression } from "./eval-expression";
import type { EvalContext } from "./types";

export const evalInclude = (
  node: IncludeNode,
  ctx: EvalContext,
  evaluate: (node: ASTNode, ctx: EvalContext) => string,
): string => {
  const includePath = coerceToString(evalExpression(node.path, ctx));

  if (!includePath) {
    throw new IncludeError(
      "Empty include path",
      node.token.line,
      node.token.col,
    );
  }

  // Resolve path relative to baseDir if set, otherwise relative to current file or CWD
  const base =
    ctx.options.baseDir || (ctx.filename ? path.dirname(ctx.filename) : ".");
  const resolvedPath = path.resolve(base, includePath);

  if (ctx.includeChain.includes(resolvedPath)) {
    throw new CircularIncludeError(
      [...ctx.includeChain, resolvedPath],
      node.token.line,
      node.token.col,
    );
  }

  let source: string;
  try {
    source = fs.readFileSync(resolvedPath, "utf-8");
  } catch {
    throw new IncludeError(
      `Failed to include '${includePath}'`,
      node.token.line,
      node.token.col,
    );
  }

  const tokens = tokenize(source);
  const ast = parse(tokens);

  const nextCtx: EvalContext = {
    ...ctx,
    includeChain: [...ctx.includeChain, resolvedPath],
    filename: resolvedPath,
  };

  return evaluate(ast, nextCtx);
};
