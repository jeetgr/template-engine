import { describe, expect, test } from "vitest";

import { tokenize } from "../../src/lexer";
import { parse } from "../../src/parser";
import {
  isExpressionNode,
  isFilterNode,
  type ASTNode,
} from "../../src/parser/types";

const getFirstChild = (nodes: ASTNode[]): ASTNode => {
  const node = nodes[0];
  if (!node) throw new Error("Expected at least one child node");
  return node;
};

describe("parser: filters", () => {
  test("parser: parses simple filter", () => {
    const ast = parse(tokenize("{{ name | upper }}"));
    const node = getFirstChild(ast.children);
    if (!isExpressionNode(node)) throw new Error("Expected ExpressionNode");
    const filter = node.expression;
    if (!isFilterNode(filter)) throw new Error("Expected FilterNode");

    expect(filter.type).toBe("Filter");
    expect(filter.name).toBe("upper");
    expect(filter.expression.type).toBe("Identifier");
  });

  test("parser: parses filter with arguments", () => {
    const ast = parse(tokenize("{{ name | truncate(10) }}"));
    const node = getFirstChild(ast.children);
    if (!isExpressionNode(node)) throw new Error("Expected ExpressionNode");
    const filter = node.expression;
    if (!isFilterNode(filter)) throw new Error("Expected FilterNode");

    expect(filter.name).toBe("truncate");
    expect(filter.args.length).toBe(1);
    const firstArg = filter.args[0];
    if (!firstArg) throw new Error("Expected at least one argument");
    expect(firstArg.type).toBe("Literal");
  });

  test("parser: parses filter chain", () => {
    const ast = parse(tokenize("{{ name | upper | trim }}"));
    const node = getFirstChild(ast.children);
    if (!isExpressionNode(node)) throw new Error("Expected ExpressionNode");
    const trimFilter = node.expression;
    if (!isFilterNode(trimFilter)) throw new Error("Expected FilterNode");

    expect(trimFilter.name).toBe("trim");
    expect(trimFilter.expression.type).toBe("Filter");
    const upperFilter = trimFilter.expression;
    if (!isFilterNode(upperFilter)) throw new Error("Expected FilterNode");
    expect(upperFilter.name).toBe("upper");
  });
});
