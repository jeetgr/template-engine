import { describe, expect, test } from "vitest";

import { tokenize } from "../../src/lexer";
import { parse } from "../../src/parser";
import { isForNode, type ASTNode } from "../../src/parser/types";

const getFirstChild = (nodes: ASTNode[]): ASTNode => {
  const node = nodes[0];
  if (!node) throw new Error("Expected at least one child node");
  return node;
};

describe("parser: for loops", () => {
  test("parser: parses simple for", () => {
    const ast = parse(
      tokenize("{% for item in items %} {{ item }} {% endfor %}"),
    );
    const node = getFirstChild(ast.children);
    if (!isForNode(node)) throw new Error("Expected ForNode");

    expect(node.type).toBe("For");
    expect(node.target.type).toBe("Value");
    if (node.target.type === "Value") {
      expect(node.target.valueName).toBe("item");
    }
    expect(node.iterable.type).toBe("Identifier");
    expect(node.children.length).toBe(3); // text, expression, text
  });

  test("parser: parses key-value for", () => {
    const ast = parse(tokenize("{% for k, v in obj %}{% endfor %}"));
    const node = getFirstChild(ast.children);
    if (!isForNode(node)) throw new Error("Expected ForNode");

    expect(node.target.type).toBe("KeyValue");
    if (node.target.type === "KeyValue") {
      expect(node.target.keyName).toBe("k");
      expect(node.target.valueName).toBe("v");
    }
  });

  test("parser: parses for-else", () => {
    const ast = parse(tokenize("{% for i in l %}a{% else %}b{% endfor %}"));
    const node = getFirstChild(ast.children);
    if (!isForNode(node)) throw new Error("Expected ForNode");

    expect(node.children.length).toBe(1);
    expect(node.elseChildren.length).toBe(1);
    const elseChild = node.elseChildren[0];
    if (!elseChild) throw new Error("Expected else child");
    expect(elseChild.type).toBe("Text");
  });
});
