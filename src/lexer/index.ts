import { isWhitespace } from "../utils/is-whitespace";
import { scanCloseDelimiter } from "./scan-close-delimiter";
import { scanIdent } from "./scan-ident";
import { scanNumber } from "./scan-number";
import { scanOpenDelimiter } from "./scan-open-delimiter";
import { scanOperator } from "./scan-operator";
import { scanString } from "./scan-string";
import { scanText } from "./scan-text";
import { addToken, advance, currentChar, isAtEnd } from "./state";
import { TOKEN_TYPES } from "./token-types";
import type { LexerState, Token } from "./types";

const scanCode = (state: LexerState): void => {
  if (isWhitespace(currentChar(state))) {
    advance(state);
    return;
  }

  if (scanCloseDelimiter(state)) return;
  if (scanIdent(state)) return;
  if (scanNumber(state)) return;
  if (scanString(state)) return;
  if (scanOperator(state)) return;

  advance(state);
};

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

    scanCode(state);
  }

  addToken(state, TOKEN_TYPES.EOF, "");

  return state.tokens;
};
