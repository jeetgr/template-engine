import { scanOpenDelimiter } from "./scan-open-delimiter";
import { scanText } from "./scan-text";
import { addToken, isAtEnd } from "./state";
import { TOKEN_TYPES } from "./token-types";
import type { LexerState, Token } from "./types";

export const tokenize = (input: string): Token[] => {
  const state: LexerState = {
    input,
    tokens: [],
    pos: 0,
    line: 1,
    col: 1,
    mode: "text",
  };

  while (!isAtEnd(state)) {
    if (state.mode === "text") {
      scanText(state);

      if (!isAtEnd(state)) {
        scanOpenDelimiter(state);
      }

      break;
    }
    break;
  }

  addToken(state, TOKEN_TYPES.EOF, "");

  return state.tokens;
};
