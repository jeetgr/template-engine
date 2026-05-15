import { TOKEN_TYPES } from "../lexer/token-types";
import { parseExpressionValue } from "./parse-expression-value";
import { expect } from "./state";
import type { ParserState } from "./state";
import type { SetNode } from "./types";

export const parseSet = (state: ParserState): SetNode => {
  const setToken = expect(state, TOKEN_TYPES.SET);
  const name = expect(state, TOKEN_TYPES.IDENT);

  expect(state, TOKEN_TYPES.ASSIGN);

  const value = parseExpressionValue(state);

  expect(state, TOKEN_TYPES.CLOSE_BLOCK);

  return {
    type: "Set",
    name: name.value,
    value,
    token: setToken,
  };
};
