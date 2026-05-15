import type { Token } from "../lexer/types";
import { parseTemplate } from "./parse-template";
import type { ParserState } from "./state";
import type { TemplateNode } from "./types";

export const parse = (tokens: Token[]): TemplateNode => {
  const state: ParserState = {
    tokens,
    pos: 0,
  };

  return parseTemplate(state);
};
