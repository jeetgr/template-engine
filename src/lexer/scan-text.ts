import { addToken, advance, isAtEnd, startsWith } from "./state";
import { TOKEN_TYPES } from "./token-types";
import type { LexerState } from "./types";

export const scanText = (state: LexerState): void => {
  const startLine = state.line;
  const startCol = state.col;
  let value = "";

  while (!isAtEnd(state) && !startsWithTag(state)) {
    value += advance(state);
  }

  if (value.length > 0) {
    addToken(state, TOKEN_TYPES.TEXT, value, startLine, startCol);
  }
};

const startsWithTag = (state: LexerState): boolean =>
  startsWith(state, "{{") || startsWith(state, "{%");
