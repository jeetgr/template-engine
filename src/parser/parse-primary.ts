import { ParseError } from "../errors";
import { TOKEN_TYPES } from "../lexer/token-types";
import type { Token } from "../lexer/types";
import { check, consume, expect, match, peek, previous } from "./state";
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

  if (match(state, TOKEN_TYPES.LBRACKET)) {
    return parseArrayLiteral(state, parseGrouped);
  }

  if (match(state, TOKEN_TYPES.LBRACE)) {
    return parseObjectLiteral(state, parseGrouped);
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

const parseArrayLiteral = (
  state: ParserState,
  parseExpr: (state: ParserState) => ExprNode,
): ExprNode => {
  const token = previous(state);
  const elements: ExprNode[] = [];

  if (!check(state, TOKEN_TYPES.RBRACKET)) {
    do {
      elements.push(parseExpr(state));
    } while (match(state, TOKEN_TYPES.COMMA));
  }

  expect(state, TOKEN_TYPES.RBRACKET);

  return { type: "ArrayLiteral", elements, token };
};

const parseObjectLiteral = (
  state: ParserState,
  parseExpr: (state: ParserState) => ExprNode,
): ExprNode => {
  const token = previous(state);
  const properties: Array<{ key: string; value: ExprNode }> = [];

  if (!check(state, TOKEN_TYPES.RBRACE)) {
    do {
      let key: string;
      if (match(state, TOKEN_TYPES.IDENT) || match(state, TOKEN_TYPES.STRING)) {
        key = previous(state).value;
      } else {
        const t = peek(state);
        throw new ParseError(
          `Expected identifier or string as object key, got '${t.type}'`,
          t.line,
          t.col,
        );
      }

      expect(state, TOKEN_TYPES.COLON);
      const value = parseExpr(state);
      properties.push({ key, value });
    } while (match(state, TOKEN_TYPES.COMMA));
  }

  expect(state, TOKEN_TYPES.RBRACE);

  return { type: "ObjectLiteral", properties, token };
};
