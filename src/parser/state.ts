import { TOKEN_TYPES } from "../lexer/token-types";
import type { Token } from "../lexer/types";

export type ParserState = {
  tokens: Token[];
  pos: number;
};

const getToken = (tokens: Token[], index: number): Token => {
  const token = tokens[index];

  if (token === undefined) {
    throw new Error("Parser token stream is empty or invalid");
  }

  return token;
};

const lastToken = (tokens: Token[]): Token =>
  getToken(tokens, tokens.length - 1);

export const peek = (state: ParserState): Token => {
  const token = state.tokens[state.pos];

  if (token !== undefined) {
    return token;
  }

  return lastToken(state.tokens);
};

export const previous = (state: ParserState): Token => {
  const token = state.tokens[state.pos - 1];

  if (token !== undefined) {
    return token;
  }

  return getToken(state.tokens, 0);
};

export const isAtEnd = (state: ParserState): boolean =>
  peek(state).type === TOKEN_TYPES.EOF;

export const consume = (state: ParserState): Token => {
  const token = peek(state);

  if (!isAtEnd(state)) {
    state.pos += 1;
  }

  return token;
};

export const check = (state: ParserState, type: Token["type"]): boolean =>
  peek(state).type === type;

export const match = (state: ParserState, type: Token["type"]): boolean => {
  if (!check(state, type)) {
    return false;
  }

  consume(state);
  return true;
};

export const expect = (state: ParserState, type: Token["type"]): Token => {
  const token = peek(state);

  if (token.type !== type) {
    throw new Error(
      `Expected ${type}, got ${token.type} at ${token.line}:${token.col}`,
    );
  }

  return consume(state);
};
