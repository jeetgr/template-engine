import { addToken, advance, startsWith } from "./state";
import { TOKEN_TYPES } from "./token-types";
import type { LexerState } from "./types";

export const scanOpenDelimiter = (state: LexerState): boolean => {
  if (startsWith(state, "{{{")) {
    addOpenToken(state, TOKEN_TYPES.OPEN_RAW_EXPR, "{{{");
    return true;
  }

  if (startsWith(state, "{{")) {
    addOpenToken(state, TOKEN_TYPES.OPEN_EXPR, "{{");
    return true;
  }

  if (startsWith(state, "{%")) {
    addOpenToken(state, TOKEN_TYPES.OPEN_BLOCK, "{%");
    return true;
  }

  return false;
};

const addOpenToken = (
  state: LexerState,
  type:
    | typeof TOKEN_TYPES.OPEN_RAW_EXPR
    | typeof TOKEN_TYPES.OPEN_EXPR
    | typeof TOKEN_TYPES.OPEN_BLOCK,
  value: string,
): void => {
  const line = state.line;
  const col = state.col;

  for (let i = 0; i < value.length; i += 1) {
    advance(state);
  }

  addToken(state, type, value, line, col);
  state.mode = "code";
};
