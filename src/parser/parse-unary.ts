import { ParseError } from "../errors";
import { TOKEN_TYPES } from "../lexer/token-types";
import type { Token } from "../lexer/types";
import { parseFilterChain } from "./parse-filter";
import { consume, peek, type ParserState } from "./state";
import type { ExprNode, UnaryOperator } from "./types";

export const parseUnary = (state: ParserState): ExprNode => {
  const token = peek(state);

  if (
    token.type === TOKEN_TYPES.BANG ||
    token.type === TOKEN_TYPES.NOT ||
    token.type === TOKEN_TYPES.MINUS
  ) {
    consume(state);

    return {
      type: "UnaryOp",
      operator: toUnaryOperator(token.value, token),
      argument: parseUnary(state),
      token,
    };
  }

  return parseFilterChain(state);
};

const toUnaryOperator = (value: string, token: Token): UnaryOperator => {
  if (value === "!" || value === "-" || value === "not") {
    return value;
  }

  throw new ParseError(
    `Invalid unary operator '${value}'`,
    token.line,
    token.col,
  );
};
