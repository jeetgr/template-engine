import { ParseError } from "../errors";
import { TOKEN_TYPES } from "../lexer/token-types";
import type { Token } from "../lexer/types";
import { parseBinaryOp } from "./parse-binary";
import { consume, peek } from "./state";
import type { ParserState } from "./state";
import type { ExprNode, LogicalOperator } from "./types";

export const parseLogical = (state: ParserState): ExprNode => parseOr(state);

const parseOr = (state: ParserState): ExprNode =>
  parseLeftAssociative(state, parseAnd, isOrOperator);

const parseAnd = (state: ParserState): ExprNode =>
  parseLeftAssociative(state, parseBinaryOp, isAndOperator);

const parseLeftAssociative = (
  state: ParserState,
  parseOperand: (state: ParserState) => ExprNode,
  isOperator: (token: Token) => boolean,
): ExprNode => {
  let expression = parseOperand(state);

  while (isOperator(peek(state))) {
    const token = consume(state);

    expression = {
      type: "LogicalOp",
      operator: toLogicalOperator(token.value, token),
      left: expression,
      right: parseOperand(state),
      token,
    };
  }

  return expression;
};

const isOrOperator = (token: Token): boolean => token.type === TOKEN_TYPES.OR;

const isAndOperator = (token: Token): boolean => token.type === TOKEN_TYPES.AND;

const toLogicalOperator = (value: string, token: Token): LogicalOperator => {
  if (value === "&&" || value === "and") {
    return "&&";
  }
  if (value === "||" || value === "or") {
    return "||";
  }

  throw new ParseError(
    `Invalid logical operator '${value}'`,
    token.line,
    token.col,
  );
};
