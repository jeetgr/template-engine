import type { LexerState, Token } from "./types";

export const isAtEnd = (state: LexerState): boolean =>
  state.pos >= state.input.length;

export const currentChar = (state: LexerState): string =>
  state.input[state.pos] ?? "";

export const startsWith = (state: LexerState, value: string): boolean =>
  state.input.startsWith(value, state.pos);

export const addToken = (
  state: LexerState,
  type: Token["type"],
  value: string,
  line = state.line,
  col = state.col,
): void => {
  state.tokens.push({ type, value, line, col });
};

export const advance = (state: LexerState): string => {
  const char = currentChar(state);

  state.pos += 1;

  if (char === "\n") {
    state.line += 1;
    state.col = 1;
  } else {
    state.col += 1;
  }

  return char;
};
