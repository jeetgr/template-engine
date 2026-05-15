import { advance, startsWith } from "./state";
import { TOKEN_TYPES } from "./token-types";
import type { LexerState, Token } from "./types";

export const scanCloseDelimiter = (state: LexerState): boolean => {
  if (startsWith(state, "-}}}")) {
    addCloseToken(state, TOKEN_TYPES.CLOSE_RAW_EXPR, "-}}}", true);
    return true;
  }
  if (startsWith(state, "}}}")) {
    addCloseToken(state, TOKEN_TYPES.CLOSE_RAW_EXPR, "}}}", false);
    return true;
  }

  if (startsWith(state, "-}}")) {
    addCloseToken(state, TOKEN_TYPES.CLOSE_EXPR, "-}}", true);
    return true;
  }
  if (startsWith(state, "}}")) {
    addCloseToken(state, TOKEN_TYPES.CLOSE_EXPR, "}}", false);
    return true;
  }

  if (startsWith(state, "-%}")) {
    addCloseToken(state, TOKEN_TYPES.CLOSE_BLOCK, "-%}", true);
    return true;
  }
  if (startsWith(state, "%}")) {
    addCloseToken(state, TOKEN_TYPES.CLOSE_BLOCK, "%}", false);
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
  trimRight: boolean,
): void => {
  const line = state.line;
  const col = state.col;

  for (let i = 0; i < value.length; i += 1) {
    advance(state);
  }

  const token: Token = { type, value, line, col, trimRight };
  state.tokens.push(token);
  state.mode = "text";
};
