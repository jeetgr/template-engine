import { describe, expect, test } from "vitest";

import { tokenize } from "../../src/lexer";
import { TOKEN_TYPES } from "../../src/lexer/token-types";

describe("lexer: delimiters", () => {
  test("lexer: tokenizes expression delimiters", () => {
    const tokens = tokenize("Hello {{ name }}!");

    expect(tokens.map((token) => token.type)).toEqual([
      TOKEN_TYPES.TEXT,
      TOKEN_TYPES.OPEN_EXPR,
      TOKEN_TYPES.IDENT,
      TOKEN_TYPES.CLOSE_EXPR,
      TOKEN_TYPES.TEXT,
      TOKEN_TYPES.EOF,
    ]);

    expect(tokens.map((token) => token.value)).toEqual([
      "Hello ",
      "{{",
      "name",
      "}}",
      "!",
      "",
    ]);
  });

  test("lexer: tokenizes raw expression delimiters", () => {
    const tokens = tokenize("{{{ name }}}");

    expect(tokens.map((token) => token.type)).toEqual([
      TOKEN_TYPES.OPEN_RAW_EXPR,
      TOKEN_TYPES.IDENT,
      TOKEN_TYPES.CLOSE_RAW_EXPR,
      TOKEN_TYPES.EOF,
    ]);
  });

  test("lexer: tokenizes block delimiters", () => {
    const tokens = tokenize("{% if ok %}yes{% endif %}");

    expect(tokens.map((token) => token.type)).toEqual([
      TOKEN_TYPES.OPEN_BLOCK,
      TOKEN_TYPES.IF,
      TOKEN_TYPES.IDENT,
      TOKEN_TYPES.CLOSE_BLOCK,
      TOKEN_TYPES.TEXT,
      TOKEN_TYPES.OPEN_BLOCK,
      TOKEN_TYPES.ENDIF,
      TOKEN_TYPES.CLOSE_BLOCK,
      TOKEN_TYPES.EOF,
    ]);
  });
});
