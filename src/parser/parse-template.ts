import { TOKEN_TYPES } from "../lexer/token-types";
import { consume, isAtEnd, type ParserState } from "./state";
import type { ASTNode, TemplateNode } from "./types";

export const parseTemplate = (state: ParserState): TemplateNode => {
  const children: ASTNode[] = [];

  while (!isAtEnd(state)) {
    const token = consume(state);

    if (token.type === TOKEN_TYPES.TEXT) {
      children.push({
        type: "Text",
        value: token.value,
        token,
      });
    }
  }

  return {
    type: "Template",
    children,
  };
};
