import { describe, expect, test } from "vitest";

import { tokenize } from "../../src/lexer";
import { parse } from "../../src/parser";
import {
  isExpressionNode,
  isLiteralNode,
  isIdentifierNode,
  type ASTNode,
} from "../../src/parser/types";

const getFirstChild = (nodes: ASTNode[]): ASTNode => {
  const node = nodes[0];
  if (!node) throw new Error("Expected at least one child node");
  return node;
};

describe("parser: expressions", () => {
  test("parser: parses identifier", () => {
    const ast = parse(tokenize("{{ name }}"));
    const node = getFirstChild(ast.children);
    if (!isExpressionNode(node)) throw new Error("Expected ExpressionNode");
    const expr = node.expression;
    if (!isIdentifierNode(expr)) throw new Error("Expected IdentifierNode");

    expect(node.type).toBe("Expression");
    expect(expr.type).toBe("Identifier");
    expect(expr.name).toBe("name");
  });

  test("parser: parses string literal", () => {
    const ast = parse(tokenize("{{ 'hello' }}"));
    const node = getFirstChild(ast.children);
    if (!isExpressionNode(node)) throw new Error("Expected ExpressionNode");
    const expr = node.expression;
    if (!isLiteralNode(expr)) throw new Error("Expected LiteralNode");

    expect(expr.type).toBe("Literal");
    expect(expr.value).toBe("hello");
  });

  test("parser: parses number literal", () => {
    const ast = parse(tokenize("{{ 42 }}"));
    const node = getFirstChild(ast.children);
    if (!isExpressionNode(node)) throw new Error("Expected ExpressionNode");
    const expr = node.expression;
    if (!isLiteralNode(expr)) throw new Error("Expected LiteralNode");

    expect(expr.type).toBe("Literal");
    expect(expr.value).toBe(42);
  });

  test("parser: parses boolean literals", () => {
    const astTrue = parse(tokenize("{{ true }}"));
    const nodeTrue = getFirstChild(astTrue.children);
    if (!isExpressionNode(nodeTrue)) throw new Error("Expected ExpressionNode");
    const exprTrue = nodeTrue.expression;
    if (!isLiteralNode(exprTrue)) throw new Error("Expected LiteralNode");
    expect(exprTrue.value).toBe(true);

    const astFalse = parse(tokenize("{{ false }}"));
    const nodeFalse = getFirstChild(astFalse.children);
    if (!isExpressionNode(nodeFalse))
      throw new Error("Expected ExpressionNode");
    const exprFalse = nodeFalse.expression;
    if (!isLiteralNode(exprFalse)) throw new Error("Expected LiteralNode");
    expect(exprFalse.value).toBe(false);
  });

  test("parser: parses null literal", () => {
    const ast = parse(tokenize("{{ null }}"));
    const node = getFirstChild(ast.children);
    if (!isExpressionNode(node)) throw new Error("Expected ExpressionNode");
    const expr = node.expression;
    if (!isLiteralNode(expr)) throw new Error("Expected LiteralNode");
    expect(expr.value).toBe(null);
  });

  test("parser: parses grouped expression", () => {
    const ast = parse(tokenize("{{ (1 + 2) * 3 }}"));
    const node = getFirstChild(ast.children);
    if (!isExpressionNode(node)) throw new Error("Expected ExpressionNode");
    expect(node.expression.type).toBe("BinaryOp");
  });
});
