import { TOKEN_TYPES, type TokenType } from "./token-types";

export const KEYWORDS: Readonly<Record<string, TokenType>> = {
  if: TOKEN_TYPES.IF,
  elif: TOKEN_TYPES.ELIF,
  else: TOKEN_TYPES.ELSE,
  endif: TOKEN_TYPES.ENDIF,

  for: TOKEN_TYPES.FOR,
  in: TOKEN_TYPES.IN,
  endfor: TOKEN_TYPES.ENDFOR,

  set: TOKEN_TYPES.SET,
  include: TOKEN_TYPES.INCLUDE,

  raw: TOKEN_TYPES.RAW,
  endraw: TOKEN_TYPES.ENDRAW,

  null: TOKEN_TYPES.NULL,
  true: TOKEN_TYPES.TRUE,
  false: TOKEN_TYPES.FALSE,
  and: TOKEN_TYPES.AND,
  or: TOKEN_TYPES.OR,
  not: TOKEN_TYPES.NOT,
};
