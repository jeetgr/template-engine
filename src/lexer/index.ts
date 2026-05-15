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

export type TokenizeOptions = {
  trimBlocks?: boolean;
};

export const tokenize = (
  input: string,
  options: TokenizeOptions = {},
): Token[] => {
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

  // Post-process for dash trimming
  const tokens = state.tokens;
  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];
    if (!token) continue;

    // trimLeft: trim whitespace to the left of this tag
    if (token.trimLeft && i > 0) {
      const prev = tokens[i - 1];
      if (prev && prev.type === TOKEN_TYPES.TEXT) {
        prev.value = prev.value.trimEnd();
      }
    }

    // trimRight: trim whitespace to the right of this tag
    if (token.trimRight && i < tokens.length - 1) {
      const next = tokens[i + 1];
      if (next && next.type === TOKEN_TYPES.TEXT) {
        next.value = next.value.trimStart();
      }
    }

    // trimBlocks: remove first newline after {% ... %}
    if (
      options.trimBlocks &&
      token.type === TOKEN_TYPES.CLOSE_BLOCK &&
      i < tokens.length - 1
    ) {
      const next = tokens[i + 1];
      if (next && next.type === TOKEN_TYPES.TEXT) {
        next.value = next.value.replace(/^\r?\n/, "");
      }
    }
  }

  return tokens;
};
