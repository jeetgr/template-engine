import { describe, expect, test } from "vitest";

import { tokenize } from "../../src/lexer";
import { TOKEN_TYPES } from "../../src/lexer/token-types";

describe("lexer: operators", () => {
  test("lexer: tokenizes expression operators", () => {
    const tokens = tokenize("{{ a >= 1 && b != 2 ? 'yes' : 'no' }}");

    expect(tokens.map((token) => token.type)).toEqual([
      TOKEN_TYPES.OPEN_EXPR,
      TOKEN_TYPES.IDENT,
      TOKEN_TYPES.GTE,
      TOKEN_TYPES.NUMBER,
      TOKEN_TYPES.AND,
      TOKEN_TYPES.IDENT,
      TOKEN_TYPES.NEQ,
      TOKEN_TYPES.NUMBER,
      TOKEN_TYPES.QUESTION,
      TOKEN_TYPES.STRING,
      TOKEN_TYPES.COLON,
      TOKEN_TYPES.STRING,
      TOKEN_TYPES.CLOSE_EXPR,
      TOKEN_TYPES.EOF,
    ]);
  });
});
