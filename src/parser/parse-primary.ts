import { TOKEN_TYPES } from "../lexer/token-types";
import type { Token } from "../lexer/types";
import { parseExpressionValue } from "./parse-expression-value";
import { consume, expect, match, peek, type ParserState } from "./state";
import type { ExprNode, LiteralValue } from "./types";

export const parsePrimary = (state: ParserState): ExprNode => {
  const token = peek(state);

  if (token.type === TOKEN_TYPES.IDENT) {
    consume(state);

    return {
      type: "Identifier",
      name: token.value,
      token,
    };
  }

  if (token.type === TOKEN_TYPES.STRING) {
    consume(state);
    return literal(token.value, token);
  }

  if (token.type === TOKEN_TYPES.NUMBER) {
    consume(state);
    return literal(Number(token.value), token);
  }

  if (token.type === TOKEN_TYPES.NULL) {
    consume(state);
    return literal(null, token);
  }

  if (token.type === TOKEN_TYPES.TRUE) {
    consume(state);
    return literal(true, token);
  }

  if (token.type === TOKEN_TYPES.FALSE) {
    consume(state);
    return literal(false, token);
  }

  if (match(state, TOKEN_TYPES.LPAREN)) {
    const expression = parseExpressionValue(state);
    expect(state, TOKEN_TYPES.RPAREN);
    return expression;
  }

  throw new Error(
    `Unexpected token ${token.type} at ${token.line}:${token.col}`,
  );
};

const literal = (value: LiteralValue, token: Token): ExprNode => ({
  type: "Literal",
  value,
  token,
});
