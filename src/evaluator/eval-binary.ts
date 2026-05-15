import { RuntimeError } from "../errors";
import type { BinaryOpNode, ExprNode } from "../parser/types";
import type { EvalContext } from "./types";

const coerceToNumber = (value: unknown): number | null => {
  if (typeof value === "number") return value;
  if (typeof value === "string") {
    const num = Number(value);
    return isNaN(num) || value.trim() === "" ? null : num;
  }
  if (typeof value === "boolean") return value ? 1 : 0;
  return null;
};

export const evalBinaryOp = (
  node: BinaryOpNode,
  ctx: EvalContext,
  evalExpr: (node: ExprNode, ctx: EvalContext) => unknown,
): unknown => {
  const left = evalExpr(node.left, ctx);
  const right = evalExpr(node.right, ctx);

  switch (node.operator) {
    case "+": {
      // String concatenation if either is a non-coercible string
      const leftNum = coerceToNumber(left);
      const rightNum = coerceToNumber(right);

      if (leftNum !== null && rightNum !== null) {
        return leftNum + rightNum;
      }

      return String(left) + String(right);
    }
    case "-":
    case "*":
    case "/":
    case "%": {
      const leftNum = coerceToNumber(left);
      const rightNum = coerceToNumber(right);

      if (leftNum === null || rightNum === null) {
        throw new RuntimeError(
          `Cannot apply '${node.operator}' to non-numeric values`,
          node.token.line,
          node.token.col,
        );
      }

      if ((node.operator === "/" || node.operator === "%") && rightNum === 0) {
        throw new RuntimeError(
          `${node.operator === "/" ? "Division" : "Modulo"} by zero`,
          node.token.line,
          node.token.col,
        );
      }

      switch (node.operator) {
        case "-":
          return leftNum - rightNum;
        case "*":
          return leftNum * rightNum;
        case "/":
          return leftNum / rightNum;
        case "%":
          return leftNum % rightNum;
        default:
          return 0; // unreachable
      }
    }
    case "==":
      return left === right;
    case "!=":
      return left !== right;
    case ">":
    case "<":
    case ">=":
    case "<=": {
      if (typeof left === "number" && typeof right === "number") {
        switch (node.operator) {
          case ">":
            return left > right;
          case "<":
            return left < right;
          case ">=":
            return left >= right;
          case "<=":
            return left <= right;
        }
      }
      if (typeof left === "string" && typeof right === "string") {
        switch (node.operator) {
          case ">":
            return left > right;
          case "<":
            return left < right;
          case ">=":
            return left >= right;
          case "<=":
            return left <= right;
        }
      }
      throw new RuntimeError(
        `Cannot compare '${typeof left}' and '${typeof right}'`,
        node.token.line,
        node.token.col,
      );
    }
    default: {
      const unhandled: never = node.operator;
      throw new RuntimeError(
        `Unhandled binary operator: ${String(unhandled)}`,
        node.token.line,
        node.token.col,
      );
    }
  }
};
