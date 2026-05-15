import { defineEnum } from "../utils/const-enum";

export const TOKEN_TYPES = defineEnum([
  "TEXT", // text content
  "OPEN_EXPR", // {{
  "CLOSE_EXPR", // }}
  "OPEN_RAW_EXPR", // {{{
  "CLOSE_RAW_EXPR", // }}}
  "OPEN_BLOCK", // {%
  "CLOSE_BLOCK", // %}

  "IDENT", // variable name
  "STRING", // string literal
  "NUMBER", // number literal

  "PLUS", // +
  "MINUS", // -
  "STAR", // *
  "SLASH", // /

  "PIPE", // |
  "DOT", // .
  "LBRACKET", // [
  "RBRACKET", // ]
  "LPAREN", // (
  "RPAREN", // )
  "COMMA", // ,
  "COLON", // :
  "QUESTION", // ?

  "GT", // >
  "LT", // <
  "EQ", // ==
  "NEQ", // !=
  "GTE", // >=
  "LTE", // <=

  "AND", // &&
  "OR", // ||
  "BANG", // !

  "ASSIGN", // =

  "IF", // if
  "ELIF", // elif
  "ELSE", // else
  "ENDIF", // endif

  "FOR", // for
  "IN", // in
  "ENDFOR", // endfor

  "SET", // set
  "INCLUDE", // include

  "RAW", // {% raw %}
  "ENDRAW", // {% endraw %}

  "NULL", // null
  "TRUE", // true
  "FALSE", // false

  "PERCENT", // %
  "LBRACE", // {
  "RBRACE", // }
  "NOT", // not
  "EOF", // end of file
]);

export type TokenType = typeof TOKEN_TYPES.$type;
