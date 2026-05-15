import { TOKEN_TYPES } from "../lexer/token-types";
import { parseExpressionValue } from "./parse-expression-value";
import { parsePrimary } from "./parse-primary";
import { expect, match, previous } from "./state";
import type { ParserState } from "./state";
import type { ExprNode } from "./types";

export const parseMemberAccess = (state: ParserState): ExprNode => {
  let expression = parsePrimary(state, parseExpressionValue);

  while (true) {
    if (match(state, TOKEN_TYPES.DOT)) {
      expression = parseDotAccess(state, expression);
      continue;
    }

    if (match(state, TOKEN_TYPES.LBRACKET)) {
      expression = parseBracketAccess(state, expression);
      continue;
    }

    return expression;
  }
};

const parseDotAccess = (state: ParserState, object: ExprNode): ExprNode => {
  const dotToken = previous(state);
  const property = expect(state, TOKEN_TYPES.IDENT);

  return {
    type: "MemberAccess",
    object,
    property: property.value,
    token: dotToken,
  };
};

const parseBracketAccess = (state: ParserState, object: ExprNode): ExprNode => {
  const bracketToken = previous(state);
  const property = parseExpressionValue(state);

  expect(state, TOKEN_TYPES.RBRACKET);

  return {
    type: "BracketAccess",
    object,
    property,
    token: bracketToken,
  };
};
