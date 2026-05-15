import { describe, expect, test } from "vitest";

import { tokenize } from "../../src/lexer";
import { parse } from "../../src/parser";
import { isIfNode, type ASTNode } from "../../src/parser/types";

const getFirstChild = (nodes: ASTNode[]): ASTNode => {
  const node = nodes[0];
  if (!node) throw new Error("Expected at least one child node");
  return node;
};

describe("parser: if statements", () => {
  test("parser: parses simple if", () => {
    const ast = parse(tokenize("{% if true %}hello{% endif %}"));
    const node = getFirstChild(ast.children);
    if (!isIfNode(node)) throw new Error("Expected IfNode");

    expect(node.type).toBe("If");
    expect(node.branches.length).toBe(1);
    const branch = node.branches[0];
    if (!branch) throw new Error("Expected branch");
    expect(branch.condition.type).toBe("Literal");

    const firstChild = branch.children[0];
    if (!firstChild) throw new Error("Expected child node");
    expect(firstChild.type).toBe("Text");
  });

  test("parser: parses if-else", () => {
    const ast = parse(tokenize("{% if true %}a{% else %}b{% endif %}"));
    const node = getFirstChild(ast.children);
    if (!isIfNode(node)) throw new Error("Expected IfNode");

    expect(node.branches.length).toBe(1);
    expect(node.elseChildren.length).toBe(1);
    const elseChild = node.elseChildren[0];
    if (!elseChild) throw new Error("Expected else child");
    expect(elseChild.type).toBe("Text");
  });

  test("parser: parses if-elif-else", () => {
    const ast = parse(
      tokenize("{% if a %}1{% elif b %}2{% else %}3{% endif %}"),
    );
    const node = getFirstChild(ast.children);
    if (!isIfNode(node)) throw new Error("Expected IfNode");

    expect(node.branches.length).toBe(2);
    const elifBranch = node.branches[1];
    if (!elifBranch) throw new Error("Expected elif branch");
    expect(elifBranch.condition.type).toBe("Identifier");
    expect(node.elseChildren.length).toBe(1);
  });
});
