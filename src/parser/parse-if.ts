import { TOKEN_TYPES } from "../lexer/token-types";
import { parseExpressionValue } from "./parse-expression-value";
import { parseTemplateUntil } from "./parse-template";
import { checkNext, expect } from "./state";
import type { ParserState } from "./state";
import type { IfBranch, IfNode } from "./types";

export const parseIf = (state: ParserState): IfNode => {
  const ifToken = expect(state, TOKEN_TYPES.IF);
  const condition = parseExpressionValue(state);

  expect(state, TOKEN_TYPES.CLOSE_BLOCK);

  const branches: IfBranch[] = [
    {
      condition,
      children: parseTemplateUntil(state, [
        TOKEN_TYPES.ELIF,
        TOKEN_TYPES.ELSE,
        TOKEN_TYPES.ENDIF,
      ]),
    },
  ];

  while (checkNext(state, TOKEN_TYPES.ELIF)) {
    branches.push(parseElif(state));
  }

  const elseChildren = checkNext(state, TOKEN_TYPES.ELSE)
    ? parseElse(state)
    : [];

  expect(state, TOKEN_TYPES.OPEN_BLOCK);
  expect(state, TOKEN_TYPES.ENDIF);
  expect(state, TOKEN_TYPES.CLOSE_BLOCK);

  return {
    type: "If",
    branches,
    elseChildren,
    token: ifToken,
  };
};

const parseElif = (state: ParserState): IfBranch => {
  expect(state, TOKEN_TYPES.OPEN_BLOCK);
  expect(state, TOKEN_TYPES.ELIF);

  const condition = parseExpressionValue(state);

  expect(state, TOKEN_TYPES.CLOSE_BLOCK);

  return {
    condition,
    children: parseTemplateUntil(state, [
      TOKEN_TYPES.ELIF,
      TOKEN_TYPES.ELSE,
      TOKEN_TYPES.ENDIF,
    ]),
  };
};

const parseElse = (state: ParserState) => {
  expect(state, TOKEN_TYPES.OPEN_BLOCK);
  expect(state, TOKEN_TYPES.ELSE);
  expect(state, TOKEN_TYPES.CLOSE_BLOCK);

  return parseTemplateUntil(state, [TOKEN_TYPES.ENDIF]);
};
