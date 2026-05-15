import { isAlpha } from "../utils/is-alpha";
import { isDigit } from "../utils/is-digit";
import { KEYWORDS } from "./keywords";
import { addToken, advance, currentChar, isAtEnd } from "./state";
import { TOKEN_TYPES } from "./token-types";
import type { LexerState } from "./types";

export const scanIdent = (state: LexerState): boolean => {
  if (!isIdentStart(currentChar(state))) {
    return false;
  }

  const line = state.line;
  const col = state.col;
  let value = "";

  while (!isAtEnd(state) && isIdentPart(currentChar(state))) {
    value += advance(state);
  }

  const type = KEYWORDS[value] ?? TOKEN_TYPES.IDENT;
  addToken(state, type, value, line, col);
  return true;
};

const isIdentStart = (char: string): boolean => isAlpha(char) || char === "_";

const isIdentPart = (char: string): boolean =>
  isIdentStart(char) || isDigit(char);
