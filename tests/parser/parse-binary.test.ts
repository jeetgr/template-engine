import { describe, expect, test } from "vitest";

import { tokenize } from "../../src/lexer";
import { parse } from "../../src/parser";
import {
  isExpressionNode,
  isBinaryOpNode,
  type ASTNode,
} from "../../src/parser/types";

const getFirstChild = (nodes: ASTNode[]): ASTNode => {
  const node = nodes[0];
  if (!node) throw new Error("Expected at least one child node");
  return node;
};

describe("parser: binary operations", () => {
  test("parser: parses addition", () => {
    const ast = parse(tokenize("{{ 1 + 2 }}"));
    const node = getFirstChild(ast.children);
    if (!isExpressionNode(node)) throw new Error("Expected ExpressionNode");
    const expr = node.expression;
    if (!isBinaryOpNode(expr)) throw new Error("Expected BinaryOpNode");

    expect(expr.type).toBe("BinaryOp");
    expect(expr.operator).toBe("+");
    expect(expr.left.type).toBe("Literal");
    expect(expr.right.type).toBe("Literal");
  });

  test("parser: respects operator precedence (* over +)", () => {
    const ast = parse(tokenize("{{ 1 + 2 * 3 }}"));
    const node = getFirstChild(ast.children);
    if (!isExpressionNode(node)) throw new Error("Expected ExpressionNode");
    const expr = node.expression;
    if (!isBinaryOpNode(expr)) throw new Error("Expected BinaryOpNode");

    expect(expr.operator).toBe("+");
    expect(expr.right.type).toBe("BinaryOp");
    const right = expr.right;
    if (!isBinaryOpNode(right)) throw new Error("Expected BinaryOpNode");
    expect(right.operator).toBe("*");
  });

  test("parser: parses comparisons", () => {
    const ast = parse(tokenize("{{ a >= b }}"));
    const node = getFirstChild(ast.children);
    if (!isExpressionNode(node)) throw new Error("Expected ExpressionNode");
    const expr = node.expression;
    if (!isBinaryOpNode(expr)) throw new Error("Expected BinaryOpNode");

    expect(expr.operator).toBe(">=");
  });

  test("parser: parses logical operators", () => {
    const ast = parse(tokenize("{{ a && b || c }}"));
    const node = getFirstChild(ast.children);
    if (!isExpressionNode(node)) throw new Error("Expected ExpressionNode");
    expect(node.expression.type).toBe("LogicalOp");
  });
});
