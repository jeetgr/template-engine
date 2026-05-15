import { TOKEN_TYPES } from "../lexer/token-types";
import { parseExpressionValue } from "./parse-expression-value";
import { parseTemplateUntil } from "./parse-template";
import { checkNext, expect, match } from "./state";
import type { ParserState } from "./state";
import type { ForNode, ForTarget } from "./types";

export const parseFor = (state: ParserState): ForNode => {
  const forToken = expect(state, TOKEN_TYPES.FOR);
  const target = parseForTarget(state);

  expect(state, TOKEN_TYPES.IN);

  const iterable = parseExpressionValue(state);

  expect(state, TOKEN_TYPES.CLOSE_BLOCK);

  const children = parseTemplateUntil(state, [
    TOKEN_TYPES.ELSE,
    TOKEN_TYPES.ENDFOR,
  ]);

  const elseChildren = checkNext(state, TOKEN_TYPES.ELSE)
    ? parseForElse(state)
    : [];

  expect(state, TOKEN_TYPES.OPEN_BLOCK);
  expect(state, TOKEN_TYPES.ENDFOR);
  expect(state, TOKEN_TYPES.CLOSE_BLOCK);

  return {
    type: "For",
    target,
    iterable,
    children,
    elseChildren,
    token: forToken,
  };
};

const parseForTarget = (state: ParserState): ForTarget => {
  const first = expect(state, TOKEN_TYPES.IDENT);

  if (!match(state, TOKEN_TYPES.COMMA)) {
    return {
      type: "Value",
      valueName: first.value,
    };
  }

  const second = expect(state, TOKEN_TYPES.IDENT);

  return {
    type: "KeyValue",
    keyName: first.value,
    valueName: second.value,
  };
};

const parseForElse = (state: ParserState) => {
  expect(state, TOKEN_TYPES.OPEN_BLOCK);
  expect(state, TOKEN_TYPES.ELSE);
  expect(state, TOKEN_TYPES.CLOSE_BLOCK);

  return parseTemplateUntil(state, [TOKEN_TYPES.ENDFOR]);
};
