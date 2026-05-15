import type { TokenType } from "./token-types";

export type Token = {
  type: TokenType;
  value: string;
  line: number;
  col: number;
};

export type LexerMode = "text" | "code";

export type LexerState = {
  input: string;
  tokens: Token[];
  pos: number;
  line: number;
  col: number;
  mode: LexerMode;
};
