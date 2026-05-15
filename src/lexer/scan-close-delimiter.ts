import { addToken, advance, startsWith } from "./state";
import { TOKEN_TYPES } from "./token-types";
import type { LexerState } from "./types";

export const scanCloseDelimiter = (state: LexerState): boolean => {
  if (startsWith(state, "}}}")) {
    addCloseToken(state, TOKEN_TYPES.CLOSE_RAW_EXPR, "}}}");
    return true;
  }

  if (startsWith(state, "}}")) {
    addCloseToken(state, TOKEN_TYPES.CLOSE_EXPR, "}}");
    return true;
  }

  if (startsWith(state, "%}")) {
    addCloseToken(state, TOKEN_TYPES.CLOSE_BLOCK, "%}");
    return true;
  }

  return false;
};

const addCloseToken = (
  state: LexerState,
  type:
    | typeof TOKEN_TYPES.CLOSE_RAW_EXPR
    | typeof TOKEN_TYPES.CLOSE_EXPR
    | typeof TOKEN_TYPES.CLOSE_BLOCK,
  value: string,
): void => {
  const line = state.line;
  const col = state.col;

  for (let i = 0; i < value.length; i += 1) {
    advance(state);
  }

  addToken(state, type, value, line, col);
  state.mode = "text";
};
