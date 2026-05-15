import { scanCloseDelimiter } from "./scan-close-delimiter";
import { scanIdent } from "./scan-ident";
import { scanNumber } from "./scan-number";
import { scanOpenDelimiter } from "./scan-open-delimiter";
import { scanString } from "./scan-string";
import { scanText } from "./scan-text";
import { addToken, advance, isAtEnd } from "./state";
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

      continue;
    }

    if (scanCloseDelimiter(state)) {
      continue;
    }

    if (scanIdent(state)) {
      continue;
    }

    if (scanNumber(state)) {
      continue;
    }

    if (scanString(state)) {
      continue;
    }

    advance(state);
  }

  addToken(state, TOKEN_TYPES.EOF, "");

  return state.tokens;
};
