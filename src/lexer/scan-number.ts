import { isDigit } from "../utils/is-digit";
import { addToken, advance, currentChar, isAtEnd } from "./state";
import { TOKEN_TYPES } from "./token-types";
import type { LexerState } from "./types";

export const scanNumber = (state: LexerState): boolean => {
  if (!isDigit(currentChar(state))) {
    return false;
  }

  const line = state.line;
  const col = state.col;
  let value = "";

  while (!isAtEnd(state) && isDigit(currentChar(state))) {
    value += advance(state);
  }

  if (currentChar(state) === "." && isDigit(state.input[state.pos + 1] ?? "")) {
    value += advance(state);

    while (!isAtEnd(state) && isDigit(currentChar(state))) {
      value += advance(state);
    }
  }

  addToken(state, TOKEN_TYPES.NUMBER, value, line, col);
  return true;
};
