import { addToken, advance, currentChar, isAtEnd } from "./state";
import { TOKEN_TYPES } from "./token-types";
import type { LexerState } from "./types";

export const scanString = (state: LexerState): boolean => {
  const quote = currentChar(state);

  if (quote !== "'" && quote !== '"') {
    return false;
  }

  const line = state.line;
  const col = state.col;
  let value = "";

  advance(state);

  while (!isAtEnd(state) && currentChar(state) !== quote) {
    value += advance(state);
  }

  if (!isAtEnd(state)) {
    advance(state);
  }

  addToken(state, TOKEN_TYPES.STRING, value, line, col);
  return true;
};
