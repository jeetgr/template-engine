import { TOKEN_TYPES } from "../lexer/token-types";
import { parseMemberAccess } from "./parse-member";
import { consume, peek, type ParserState } from "./state";
import type { ExprNode, UnaryOperator } from "./types";

export const parseUnary = (state: ParserState): ExprNode => {
  const token = peek(state);

  if (token.type === TOKEN_TYPES.BANG || token.type === TOKEN_TYPES.MINUS) {
    consume(state);

    return {
      type: "UnaryOp",
      operator: toUnaryOperator(token.value),
      argument: parseUnary(state),
      token,
    };
  }

  return parseMemberAccess(state);
};

const toUnaryOperator = (value: string): UnaryOperator => {
  if (value === "!" || value === "-") {
    return value;
  }

  throw new Error(`Invalid unary operator ${value}`);
};
