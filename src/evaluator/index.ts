import { RuntimeError } from "../errors";
import type { ASTNode } from "../parser/types";
import { coerceToString } from "../utils/coerce-string";
import { escapeHtml } from "../utils/escape-html";
import { evalExpression } from "./eval-expression";
import { evalFor } from "./eval-for";
import { evalIf } from "./eval-if";
import { evalInclude } from "./eval-include";
import { evalRawBlock } from "./eval-raw-block";
import { evalSet } from "./eval-set";
import { evalText } from "./eval-text";
import type { EvalContext } from "./types";

export const evaluate = (node: ASTNode, ctx: EvalContext): string => {
  switch (node.type) {
    case "Template": {
      return node.children.map((child) => evaluate(child, ctx)).join("");
    }
    case "Text": {
      return evalText(node);
    }
    case "Expression": {
      const result = evalExpression(node.expression, ctx);
      return escapeHtml(coerceToString(result));
    }
    case "RawExpression": {
      const result = evalExpression(node.expression, ctx);
      return coerceToString(result);
    }
    case "If": {
      return evalIf(node, ctx, evaluate);
    }
    case "For": {
      return evalFor(node, ctx, evaluate);
    }
    case "Set": {
      return evalSet(node, ctx);
    }
    case "Include": {
      return evalInclude(node, ctx, evaluate);
    }
    case "RawBlock": {
      return evalRawBlock(node);
    }
    default: {
      const exhaustiveCheck: never = node;
      throw new RuntimeError(
        `Unhandled node type: ${JSON.stringify(exhaustiveCheck)}`,
        0,
        0,
      );
    }
  }
};
