import { TOKEN_TYPES } from "../lexer/token-types";
import { parseMemberAccess } from "./parse-member";
import { expect, match, peek, previous } from "./state";
import type { ParserState } from "./state";
import type { ExprNode } from "./types";

export const parseFilterChain = (state: ParserState): ExprNode => {
  let expression = parseMemberAccess(state);

  while (match(state, TOKEN_TYPES.PIPE)) {
    expression = parseFilter(state, expression);
  }

  return expression;
};

const parseFilter = (state: ParserState, expression: ExprNode): ExprNode => {
  const pipeToken = previous(state);
  const name = expect(state, TOKEN_TYPES.IDENT);
  const args = parseFilterArgs(state);

  return {
    type: "Filter",
    expression,
    name: name.value,
    args,
    token: pipeToken,
  };
};

const parseFilterArgs = (state: ParserState): ExprNode[] => {
  if (!match(state, TOKEN_TYPES.LPAREN)) {
    return [];
  }

  const args = parseArgs(state);
  expect(state, TOKEN_TYPES.RPAREN);
  return args;
};

const parseArgs = (state: ParserState): ExprNode[] => {
  const args: ExprNode[] = [];

  if (peek(state).type === TOKEN_TYPES.RPAREN) {
    return args;
  }

  args.push(parseFilterChain(state));

  while (match(state, TOKEN_TYPES.COMMA)) {
    args.push(parseFilterChain(state));
  }

  return args;
};
