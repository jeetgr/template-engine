import { TOKEN_TYPES } from "../lexer/token-types";
import { parseExpressionValue } from "./parse-expression-value";
import { expect } from "./state";
import type { ParserState } from "./state";
import type { ExprNode } from "./types";

export const parseExpression = (state: ParserState): ExprNode => {
  const expression = parseExpressionValue(state);
  expect(state, TOKEN_TYPES.CLOSE_EXPR);
  return expression;
};

export const parseRawExpression = (state: ParserState): ExprNode => {
  const expression = parseExpressionValue(state);
  expect(state, TOKEN_TYPES.CLOSE_RAW_EXPR);
  return expression;
};
