import { ParseError } from "../errors";
import { TOKEN_TYPES } from "../lexer/token-types";
import type { Token } from "../lexer/types";
import { parseUnary } from "./parse-unary";
import { consume, peek } from "./state";
import type { ParserState } from "./state";
import type { BinaryOperator, ExprNode } from "./types";

export const parseBinaryOp = (state: ParserState): ExprNode =>
  parseComparison(state);

const parseComparison = (state: ParserState): ExprNode =>
  parseLeftAssociative(state, parseTerm, isComparisonOperator);

const parseTerm = (state: ParserState): ExprNode =>
  parseLeftAssociative(state, parseFactor, isTermOperator);

const parseFactor = (state: ParserState): ExprNode =>
  parseLeftAssociative(state, parseUnary, isFactorOperator);

const parseLeftAssociative = (
  state: ParserState,
  parseOperand: (state: ParserState) => ExprNode,
  isOperator: (token: Token) => boolean,
): ExprNode => {
  let expression = parseOperand(state);

  while (isOperator(peek(state))) {
    const token = consume(state);

    expression = {
      type: "BinaryOp",
      operator: toBinaryOperator(token.value, token),
      left: expression,
      right: parseOperand(state),
      token,
    };
  }

  return expression;
};

const isComparisonOperator = (token: Token): boolean =>
  token.type === TOKEN_TYPES.GT ||
  token.type === TOKEN_TYPES.LT ||
  token.type === TOKEN_TYPES.EQ ||
  token.type === TOKEN_TYPES.NEQ ||
  token.type === TOKEN_TYPES.GTE ||
  token.type === TOKEN_TYPES.LTE;

const isTermOperator = (token: Token): boolean =>
  token.type === TOKEN_TYPES.PLUS || token.type === TOKEN_TYPES.MINUS;

const isFactorOperator = (token: Token): boolean =>
  token.type === TOKEN_TYPES.STAR ||
  token.type === TOKEN_TYPES.SLASH ||
  token.type === TOKEN_TYPES.PERCENT;

const toBinaryOperator = (value: string, token: Token): BinaryOperator => {
  if (
    value === "+" ||
    value === "-" ||
    value === "*" ||
    value === "/" ||
    value === "%" ||
    value === ">" ||
    value === "<" ||
    value === "==" ||
    value === "!=" ||
    value === ">=" ||
    value === "<="
  ) {
    return value;
  }

  throw new ParseError(
    `Invalid binary operator '${value}'`,
    token.line,
    token.col,
  );
};
