import type { Token } from "../lexer/types";

export type TemplateNode = {
  type: "Template";
  children: ASTNode[];
};

export type TextNode = {
  type: "Text";
  value: string;
  token: Token;
};

export type ExpressionNode = {
  type: "Expression";
  expression: ExprNode;
  token: Token;
};

export type RawExpressionNode = {
  type: "RawExpression";
  expression: ExprNode;
  token: Token;
};

export type IdentifierNode = {
  type: "Identifier";
  name: string;
  token: Token;
};

export type LiteralValue = string | number | boolean | null;

export type LiteralNode = {
  type: "Literal";
  value: LiteralValue;
  token: Token;
};

export type UnaryOperator = "!" | "-" | "not";

export type UnaryOpNode = {
  type: "UnaryOp";
  operator: UnaryOperator;
  argument: ExprNode;
  token: Token;
};

export type BinaryOperator =
  | "+"
  | "-"
  | "*"
  | "/"
  | "%"
  | ">"
  | "<"
  | "=="
  | "!="
  | ">="
  | "<=";

export type ArrayLiteralNode = {
  type: "ArrayLiteral";
  elements: ExprNode[];
  token: Token;
};

export type ObjectLiteralNode = {
  type: "ObjectLiteral";
  properties: Array<{ key: string; value: ExprNode }>;
  token: Token;
};

export type BinaryOpNode = {
  type: "BinaryOp";
  operator: BinaryOperator;
  left: ExprNode;
  right: ExprNode;
  token: Token;
};

export type LogicalOperator = "&&" | "||";

export type LogicalOpNode = {
  type: "LogicalOp";
  operator: LogicalOperator;
  left: ExprNode;
  right: ExprNode;
  token: Token;
};

export type TernaryNode = {
  type: "Ternary";
  condition: ExprNode;
  thenBranch: ExprNode;
  elseBranch: ExprNode;
  token: Token;
};

export type MemberAccessNode = {
  type: "MemberAccess";
  object: ExprNode;
  property: string;
  token: Token;
};

export type BracketAccessNode = {
  type: "BracketAccess";
  object: ExprNode;
  property: ExprNode;
  token: Token;
};

export type FilterNode = {
  type: "Filter";
  expression: ExprNode;
  name: string;
  args: ExprNode[];
  token: Token;
};

export type IfBranch = {
  condition: ExprNode;
  children: ASTNode[];
};

export type IfNode = {
  type: "If";
  branches: IfBranch[];
  elseChildren: ASTNode[];
  token: Token;
};

export type ForTarget =
  | {
      type: "Value";
      valueName: string;
    }
  | {
      type: "KeyValue";
      keyName: string;
      valueName: string;
    };

export type ForNode = {
  type: "For";
  target: ForTarget;
  iterable: ExprNode;
  children: ASTNode[];
  elseChildren: ASTNode[];
  token: Token;
};

export type SetNode = {
  type: "Set";
  name: string;
  value: ExprNode;
  token: Token;
};

export type IncludeNode = {
  type: "Include";
  path: ExprNode;
  token: Token;
};

export type RawBlockNode = {
  type: "RawBlock";
  value: string;
  token: Token;
};

export type ExprNode =
  | IdentifierNode
  | LiteralNode
  | UnaryOpNode
  | BinaryOpNode
  | LogicalOpNode
  | ArrayLiteralNode
  | ObjectLiteralNode
  | TernaryNode
  | MemberAccessNode
  | BracketAccessNode
  | FilterNode;

export type ASTNode =
  | TemplateNode
  | TextNode
  | ExpressionNode
  | RawExpressionNode
  | IfNode
  | ForNode
  | SetNode
  | IncludeNode
  | RawBlockNode;

// --- Type Guards ---

export const isTextNode = (node: ASTNode): node is TextNode =>
  node.type === "Text";

export const isExpressionNode = (node: ASTNode): node is ExpressionNode =>
  node.type === "Expression";

export const isRawExpressionNode = (node: ASTNode): node is RawExpressionNode =>
  node.type === "RawExpression";

export const isIdentifierNode = (node: ExprNode): node is IdentifierNode =>
  node.type === "Identifier";

export const isLiteralNode = (node: ExprNode): node is LiteralNode =>
  node.type === "Literal";

export const isUnaryOpNode = (node: ExprNode): node is UnaryOpNode =>
  node.type === "UnaryOp";

export const isBinaryOpNode = (node: ExprNode): node is BinaryOpNode =>
  node.type === "BinaryOp";

export const isLogicalOpNode = (node: ExprNode): node is LogicalOpNode =>
  node.type === "LogicalOp";

export const isTernaryNode = (node: ExprNode): node is TernaryNode =>
  node.type === "Ternary";

export const isMemberAccessNode = (node: ExprNode): node is MemberAccessNode =>
  node.type === "MemberAccess";

export const isBracketAccessNode = (
  node: ExprNode,
): node is BracketAccessNode => node.type === "BracketAccess";

export const isFilterNode = (node: ExprNode): node is FilterNode =>
  node.type === "Filter";

export const isIfNode = (node: ASTNode): node is IfNode => node.type === "If";

export const isForNode = (node: ASTNode): node is ForNode =>
  node.type === "For";

export const isSetNode = (node: ASTNode): node is SetNode =>
  node.type === "Set";

export const isIncludeNode = (node: ASTNode): node is IncludeNode =>
  node.type === "Include";

export const isRawBlockNode = (node: ASTNode): node is RawBlockNode =>
  node.type === "RawBlock";
