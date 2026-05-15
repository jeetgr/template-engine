import { TOKEN_TYPES } from "../lexer/token-types";
import { parseExpressionValue } from "./parse-expression-value";
import { expect } from "./state";
import type { ParserState } from "./state";
import type { IncludeNode } from "./types";

export const parseInclude = (state: ParserState): IncludeNode => {
  const includeToken = expect(state, TOKEN_TYPES.INCLUDE);
  const path = parseExpressionValue(state);

  expect(state, TOKEN_TYPES.CLOSE_BLOCK);

  return {
    type: "Include",
    path,
    token: includeToken,
  };
};
