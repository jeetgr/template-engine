import { advance, startsWith } from "./state";
import { TOKEN_TYPES } from "./token-types";
import type { LexerState, Token } from "./types";

export const scanOpenDelimiter = (state: LexerState): boolean => {
  if (startsWith(state, "{{{-")) {
    addOpenToken(state, TOKEN_TYPES.OPEN_RAW_EXPR, "{{{-", true);
    return true;
  }
  if (startsWith(state, "{{{")) {
    addOpenToken(state, TOKEN_TYPES.OPEN_RAW_EXPR, "{{{", false);
    return true;
  }

  if (startsWith(state, "{{-")) {
    addOpenToken(state, TOKEN_TYPES.OPEN_EXPR, "{{-", true);
    return true;
  }
  if (startsWith(state, "{{")) {
    addOpenToken(state, TOKEN_TYPES.OPEN_EXPR, "{{", false);
    return true;
  }

  if (startsWith(state, "{%-")) {
    addOpenToken(state, TOKEN_TYPES.OPEN_BLOCK, "{%-", true);
    return true;
  }
  if (startsWith(state, "{%")) {
    addOpenToken(state, TOKEN_TYPES.OPEN_BLOCK, "{%", false);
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
  trimLeft: boolean,
): void => {
  const line = state.line;
  const col = state.col;

  for (let i = 0; i < value.length; i += 1) {
    advance(state);
  }

  const token: Token = { type, value, line, col, trimLeft };
  state.tokens.push(token);
  state.mode = "code";
};
