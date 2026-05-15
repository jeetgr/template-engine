import { addToken, advance, startsWith } from "./state";
import { TOKEN_TYPES } from "./token-types";
import type { LexerState, Token } from "./types";

const TWO_CHAR_OPERATORS: Readonly<Record<string, Token["type"]>> = {
  "==": TOKEN_TYPES.EQ,
  "!=": TOKEN_TYPES.NEQ,
  ">=": TOKEN_TYPES.GTE,
  "<=": TOKEN_TYPES.LTE,
  "&&": TOKEN_TYPES.AND,
  "||": TOKEN_TYPES.OR,
};

const ONE_CHAR_OPERATORS: Readonly<Record<string, Token["type"]>> = {
  "+": TOKEN_TYPES.PLUS,
  "-": TOKEN_TYPES.MINUS,
  "*": TOKEN_TYPES.STAR,
  "/": TOKEN_TYPES.SLASH,
  "|": TOKEN_TYPES.PIPE,
  ".": TOKEN_TYPES.DOT,
  "[": TOKEN_TYPES.LBRACKET,
  "]": TOKEN_TYPES.RBRACKET,
  "(": TOKEN_TYPES.LPAREN,
  ")": TOKEN_TYPES.RPAREN,
  ",": TOKEN_TYPES.COMMA,
  ":": TOKEN_TYPES.COLON,
  "?": TOKEN_TYPES.QUESTION,
  ">": TOKEN_TYPES.GT,
  "<": TOKEN_TYPES.LT,
  "!": TOKEN_TYPES.BANG,
  "=": TOKEN_TYPES.ASSIGN,
  "%": TOKEN_TYPES.PERCENT,
};

export const scanOperator = (state: LexerState): boolean => {
  if (scanTwoCharOperator(state)) {
    return true;
  }

  return scanOneCharOperator(state);
};

const scanTwoCharOperator = (state: LexerState): boolean => {
  for (const [value, type] of Object.entries(TWO_CHAR_OPERATORS)) {
    if (startsWith(state, value)) {
      addOperatorToken(state, type, value);
      return true;
    }
  }

  return false;
};

const scanOneCharOperator = (state: LexerState): boolean => {
  const value = state.input[state.pos] ?? "";
  const type = ONE_CHAR_OPERATORS[value];

  if (type === undefined) {
    return false;
  }

  addOperatorToken(state, type, value);
  return true;
};

const addOperatorToken = (
  state: LexerState,
  type: Token["type"],
  value: string,
): void => {
  const line = state.line;
  const col = state.col;

  for (let i = 0; i < value.length; i += 1) {
    advance(state);
  }

  addToken(state, type, value, line, col);
};
