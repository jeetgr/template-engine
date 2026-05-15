import { TOKEN_TYPES } from "../lexer/token-types";
import { consume, expect, peek } from "./state";
import type { ParserState } from "./state";
import type { RawBlockNode } from "./types";

export const parseRawBlock = (state: ParserState): RawBlockNode => {
  const rawToken = expect(state, TOKEN_TYPES.RAW);

  expect(state, TOKEN_TYPES.CLOSE_BLOCK);

  let value = "";

  while (!isAtEndRawBlock(state)) {
    value += consume(state).value;
  }

  expect(state, TOKEN_TYPES.OPEN_BLOCK);
  expect(state, TOKEN_TYPES.ENDRAW);
  expect(state, TOKEN_TYPES.CLOSE_BLOCK);

  return {
    type: "RawBlock",
    value,
    token: rawToken,
  };
};

const isAtEndRawBlock = (state: ParserState): boolean => {
  if (peek(state).type !== TOKEN_TYPES.OPEN_BLOCK) {
    return false;
  }

  const next = state.tokens[state.pos + 1];

  return next?.type === TOKEN_TYPES.ENDRAW;
};
