import { parseTernary } from "./parse-ternary";
import type { ParserState } from "./state";
import type { ExprNode } from "./types";

export const parseExpressionValue = (state: ParserState): ExprNode =>
  parseTernary(state);
