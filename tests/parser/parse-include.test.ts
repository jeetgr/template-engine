import { describe, expect, test } from "vitest";

import { tokenize } from "../../src/lexer";
import { parse } from "../../src/parser";
import {
  isIncludeNode,
  isLiteralNode,
  type ASTNode,
} from "../../src/parser/types";

const getFirstChild = (nodes: ASTNode[]): ASTNode => {
  const node = nodes[0];
  if (!node) throw new Error("Expected at least one child node");
  return node;
};

describe("parser: includes", () => {
  test("parser: parses include with string literal", () => {
    const ast = parse(tokenize("{% include 'header.html' %}"));
    const node = getFirstChild(ast.children);
    if (!isIncludeNode(node)) throw new Error("Expected IncludeNode");

    expect(node.type).toBe("Include");
    expect(node.path.type).toBe("Literal");
    if (isLiteralNode(node.path)) {
      expect(node.path.value).toBe("header.html");
    }
  });

  test("parser: parses include with variable", () => {
    const ast = parse(tokenize("{% include templateName %}"));
    const node = getFirstChild(ast.children);
    if (!isIncludeNode(node)) throw new Error("Expected IncludeNode");

    expect(node.path.type).toBe("Identifier");
  });
});
