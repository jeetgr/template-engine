import { TOKEN_TYPES } from "../lexer/token-types";
import { parseLogical } from "./parse-logical";
import { expect, match, previous } from "./state";
import type { ParserState } from "./state";
import type { ExprNode } from "./types";

export const parseTernary = (state: ParserState): ExprNode => {
  const condition = parseLogical(state);

  if (!match(state, TOKEN_TYPES.QUESTION)) {
    return condition;
  }

  const token = previous(state);
  const thenBranch = parseTernary(state);

  expect(state, TOKEN_TYPES.COLON);

  const elseBranch = parseTernary(state);

  return {
    type: "Ternary",
    condition,
    thenBranch,
    elseBranch,
    token,
  };
};
