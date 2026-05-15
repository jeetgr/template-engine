import { ParseError } from "../errors";
import { TOKEN_TYPES } from "../lexer/token-types";
import type { Token } from "../lexer/types";
import { consume, expect, match, peek } from "./state";
import type { ParserState } from "./state";
import type { ExprNode, LiteralValue } from "./types";

export const parsePrimary = (
  state: ParserState,
  parseGrouped: (state: ParserState) => ExprNode,
): ExprNode => {
  const token = peek(state);

  if (token.type === TOKEN_TYPES.IDENT) {
    consume(state);
    return { type: "Identifier", name: token.value, token };
  }

  if (isLiteralToken(token.type)) {
    return parseLiteral(state);
  }

  if (match(state, TOKEN_TYPES.LPAREN)) {
    const expression = parseGrouped(state);
    expect(state, TOKEN_TYPES.RPAREN);
    return expression;
  }

  throw new ParseError(
    `Unexpected token '${token.type}'`,
    token.line,
    token.col,
  );
};

const isLiteralToken = (type: Token["type"]): boolean =>
  type === TOKEN_TYPES.STRING ||
  type === TOKEN_TYPES.NUMBER ||
  type === TOKEN_TYPES.NULL ||
  type === TOKEN_TYPES.TRUE ||
  type === TOKEN_TYPES.FALSE;

const parseLiteral = (state: ParserState): ExprNode => {
  const token = consume(state);
  let value: LiteralValue;

  switch (token.type) {
    case TOKEN_TYPES.STRING:
      value = token.value;
      break;
    case TOKEN_TYPES.NUMBER:
      value = Number(token.value);
      break;
    case TOKEN_TYPES.NULL:
      value = null;
      break;
    case TOKEN_TYPES.TRUE:
      value = true;
      break;
    case TOKEN_TYPES.FALSE:
      value = false;
      break;
    default:
      throw new ParseError(
        `Unexpected literal token '${token.type}'`,
        token.line,
        token.col,
      );
  }

  return { type: "Literal", value, token };
};
