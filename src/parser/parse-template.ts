import { ParseError } from "../errors";
import { TOKEN_TYPES } from "../lexer/token-types";
import type { Token } from "../lexer/types";
import { parseExpression, parseRawExpression } from "./parse-expression";
import { parseFor } from "./parse-for";
import { parseIf } from "./parse-if";
import { parseInclude } from "./parse-include";
import { parseRawBlock } from "./parse-raw-block";
import { parseSet } from "./parse-set";
import { consume, expect, isAtEnd, peek } from "./state";
import type { ParserState } from "./state";
import type { ASTNode, TemplateNode } from "./types";

export const parseTemplate = (state: ParserState): TemplateNode => ({
  type: "Template",
  children: parseTemplateUntil(state, [TOKEN_TYPES.EOF]),
});

export const parseTemplateUntil = (
  state: ParserState,
  stopTypes: readonly Token["type"][],
): ASTNode[] => {
  const children: ASTNode[] = [];

  while (!isAtEnd(state) && !isStopToken(state, stopTypes)) {
    children.push(parseNode(state));
  }

  return children;
};

const parseNode = (state: ParserState): ASTNode => {
  const token = peek(state);

  if (token.type === TOKEN_TYPES.TEXT) {
    consume(state);

    return {
      type: "Text",
      value: token.value,
      token,
    };
  }

  if (token.type === TOKEN_TYPES.OPEN_EXPR) {
    consume(state);

    return {
      type: "Expression",
      expression: parseExpression(state),
      token,
    };
  }

  if (token.type === TOKEN_TYPES.OPEN_RAW_EXPR) {
    consume(state);

    return {
      type: "RawExpression",
      expression: parseRawExpression(state),
      token,
    };
  }

  if (token.type === TOKEN_TYPES.OPEN_BLOCK) {
    return parseBlock(state);
  }

  throw new ParseError(
    `Unexpected token '${token.type}'`,
    token.line,
    token.col,
  );
};

const parseBlock = (state: ParserState): ASTNode => {
  expect(state, TOKEN_TYPES.OPEN_BLOCK);

  const token = peek(state);

  if (token.type === TOKEN_TYPES.IF) return parseIf(state);
  if (token.type === TOKEN_TYPES.FOR) return parseFor(state);
  if (token.type === TOKEN_TYPES.SET) return parseSet(state);
  if (token.type === TOKEN_TYPES.INCLUDE) return parseInclude(state);
  if (token.type === TOKEN_TYPES.RAW) return parseRawBlock(state);

  throw new ParseError(
    `Unexpected block tag '${token.type}'`,
    token.line,
    token.col,
  );
};

const isStopToken = (
  state: ParserState,
  stopTypes: readonly Token["type"][],
): boolean => {
  const token = peek(state);

  if (stopTypes.includes(token.type)) {
    return true;
  }

  if (token.type !== TOKEN_TYPES.OPEN_BLOCK) {
    return false;
  }

  const next = state.tokens[state.pos + 1];

  return next !== undefined && stopTypes.includes(next.type);
};
