# Template Engine — Agent & Contributor Guide

> This file is for AI coding agents (Cursor, Windsurf, Claude Code, etc.) and human contributors.
> Before touching any file in this repo, read this entire document.
> Full project context lives in `context/` — reference those files, never guess.

---

## Context Files

| File                 | What it contains                                                                   |
| -------------------- | ---------------------------------------------------------------------------------- |
| `context/SPEC.md`    | Master spec — architecture, all decisions, 56-step build order, code quality rules |
| `context/SYNTAX.md`  | All valid template syntax with examples                                            |
| `context/ERRORS.md`  | Every error type, message format, implementation                                   |
| `context/FILTERS.md` | All built-in filters, signatures, edge cases                                       |

**Rule: if something is specified in a context file, follow it exactly. Never invent behavior not covered there. If genuinely ambiguous, leave a `// TODO:` comment and do not guess.**

---

## Project Identity

- **What it is:** A template engine inspired by Jinja2/Handlebars with better JS/Python ergonomics
- **Stack:** TypeScript, Bun (Runtime), pnpm (Package Manager) Vitest, oxlint, oxfmt
- **Entry point:** `src/index.ts` — `TemplateEngine` class is the public API
- **Pipeline:** `tokenize()` → `parse()` → `evaluate()` → `string`

---

## Non-Negotiable Rules

These are hard rules. No exceptions, no "but it works" justifications.

### 1. No Classes

No `class` keyword anywhere in `src/`. Everything is functions.
Shared mutable state is passed explicitly as a typed state argument.

```ts
// WRONG
class Lexer {
  private pos = 0;
  scanText() { ... }
}

// CORRECT
type LexerState = { pos: number; ... };
const scanText = (state: LexerState): void => { ... };
```

### 2. `type` Only, Never `interface`

```ts
// WRONG
interface Token {
  type: TokenType;
}

// CORRECT
type Token = { type: TokenType };
```

### 3. `defineEnum` for All String Enums

Never write `{ PLUS: 'PLUS' }` manually. Always use `defineEnum` from `src/utils/const-enum.ts`.
Derive union types via `.$type`.

```ts
// WRONG
const MODES = { TEXT: "TEXT", CODE: "CODE" } as const;
type Mode = (typeof MODES)[keyof typeof MODES];

// CORRECT
const MODES = defineEnum(["TEXT", "CODE"]);
type Mode = typeof MODES.$type;
```

### 4. Exhaustive `never` in Every Switch

Every `switch` on a union type must have a `never` default. Missing cases = compile error.

```ts
const evalNode = (node: ASTNode): string => {
  switch (node.type) {
    case "TextNode":
      return evalText(node);
    case "ExpressionNode":
      return evalExpression(node);
    // ... all cases
    default: {
      const _exhaustive: never = node;
      throw new Error(`Unhandled node: ${JSON.stringify(_exhaustive)}`);
    }
  }
};
```

### 5. Typed Errors Only

Never `throw new Error(...)` or `throw 'string'`. Always use the typed error classes from `src/errors/`.
Always include `line` and `col`. See `context/ERRORS.md` for all error types and message formats.

```ts
// WRONG
throw new Error("unexpected token");
throw "unexpected token";

// CORRECT
throw new ParseError("Unexpected token", token.line, token.col);
```

### 6. No `as` Casting

Never use `as SomeType` to cast. Use type guard functions instead.

```ts
// WRONG
const node = astNode as BinaryOpNode;

// CORRECT
const isBinaryOp = (node: ASTNode): node is BinaryOpNode =>
  node.type === "BinaryOpNode";
```

### 7. One File, One Job

Every file has a single clear responsibility. If a file is doing two things, split it.
Functions should be ~20 lines max. If longer, extract.

### 8. File Scope Rule

- File used only within one module → lives inside that module's folder
- File used by two or more modules → lives in `src/utils/`

```
// loop-context.ts only used by eval-for.ts
src/evaluator/loop-context.ts   ✓

// escape-html.ts used by evaluator AND filters
src/utils/escape-html.ts        ✓
```

---

## Naming Conventions

| Context             | Pattern          | Examples                                             |
| ------------------- | ---------------- | ---------------------------------------------------- |
| Lexer functions     | `scanX()`        | `scanText()`, `scanIdent()`, `scanOperator()`        |
| Parser functions    | `parseX()`       | `parseIf()`, `parseBinaryOp()`, `parseTemplate()`    |
| Evaluator functions | `evalX()`        | `evalFor()`, `evalExpression()`, `evalFilter()`      |
| Predicates          | `isX()`          | `isAlpha()`, `isDigit()`, `isAtEnd()`                |
| State types         | `XState`         | `LexerState`, `ParserState`                          |
| Context types       | `XContext`       | `EvalContext`                                        |
| Utility helpers     | descriptive verb | `escapeHtml()`, `coerceToString()`, `resolveIdent()` |

---

## File Structure

```
template-engine/
├── src/
│   ├── lexer/
│   │   ├── index.ts                  ← tokenize() entry, main loop
│   │   ├── types.ts                  ← Token type, TokenType, LexerState type
│   │   ├── token-types.ts            ← TOKEN_TYPES defineEnum
│   │   ├── keywords.ts               ← keyword string → token type map
│   │   ├── scan-text.ts              ← scanText()
│   │   ├── scan-open-delimiter.ts    ← scanOpenDelimiter()
│   │   ├── scan-close-delimiter.ts   ← scanCloseDelimiter()
│   │   ├── scan-ident.ts             ← scanIdent()
│   │   ├── scan-number.ts            ← scanNumber()
│   │   ├── scan-string.ts            ← scanString()
│   │   └── scan-operator.ts          ← scanOperator()
│   │
│   ├── parser/
│   │   ├── index.ts                  ← parse() entry
│   │   ├── types.ts                  ← all AST node types + ASTNode union
│   │   ├── state.ts                  ← ParserState type, peek(), consume(), expect()
│   │   ├── parse-template.ts         ← parseTemplate() root
│   │   ├── parse-expression.ts       ← parseExpression(), parseRawExpression()
│   │   ├── parse-primary.ts          ← parsePrimary()
│   │   ├── parse-unary.ts            ← parseUnary()
│   │   ├── parse-binary.ts           ← parseBinaryOp()
│   │   ├── parse-logical.ts          ← parseLogical()
│   │   ├── parse-ternary.ts          ← parseTernary()
│   │   ├── parse-member.ts           ← parseMemberAccess(), parseBracketAccess()
│   │   ├── parse-filter.ts           ← parseFilterChain()
│   │   ├── parse-if.ts               ← parseIf()
│   │   ├── parse-for.ts              ← parseFor()
│   │   ├── parse-set.ts              ← parseSet()
│   │   ├── parse-include.ts          ← parseInclude()
│   │   └── parse-raw-block.ts        ← parseRawBlock()
│   │
│   ├── evaluator/
│   │   ├── index.ts                  ← evaluate() entry, main dispatcher
│   │   ├── types.ts                  ← EvalContext, EvalOptions types
│   │   ├── loop-context.ts           ← loop.* builder (only used by eval-for)
│   │   ├── eval-text.ts
│   │   ├── eval-literal.ts
│   │   ├── eval-identifier.ts
│   │   ├── eval-binary.ts
│   │   ├── eval-unary.ts
│   │   ├── eval-ternary.ts
│   │   ├── eval-member.ts
│   │   ├── eval-expression.ts
│   │   ├── eval-filter.ts
│   │   ├── eval-if.ts
│   │   ├── eval-set.ts
│   │   ├── eval-for.ts
│   │   ├── eval-include.ts
│   │   └── eval-raw-block.ts
│   │
│   ├── filters/
│   │   ├── index.ts                  ← registry, registerFilter(), applyFilter()
│   │   ├── types.ts                  ← FilterFn, FilterRegistry types
│   │   ├── upper.ts
│   │   ├── lower.ts
│   │   ├── trim.ts
│   │   ├── length.ts
│   │   ├── reverse.ts
│   │   ├── default.ts
│   │   ├── escape.ts
│   │   ├── join.ts
│   │   ├── split.ts
│   │   ├── replace.ts
│   │   ├── slice.ts
│   │   └── truncate.ts
│   │
│   ├── errors/
│   │   ├── index.ts                  ← re-exports all errors
│   │   ├── lexer-error.ts
│   │   ├── parse-error.ts
│   │   ├── runtime-error.ts
│   │   ├── undefined-variable-error.ts
│   │   ├── include-error.ts
│   │   └── circular-include-error.ts
│   │
│   ├── utils/
│   │   ├── const-enum.ts             ← defineEnum
│   │   ├── escape-html.ts            ← escapeHtml()
│   │   └── coerce-string.ts          ← coerceToString()
│   │
│   └── index.ts                      ← TemplateEngine public API
│
├── tests/                            ← mirrors src/ structure exactly
│   ├── lexer/
│   ├── parser/
│   ├── evaluator/
│   ├── filters/
│   └── integration/
│
├── context/
│   ├── SPEC.md
│   ├── SYNTAX.md
│   ├── ERRORS.md
│   └── FILTERS.md
│
├── AGENTS.md                         ← this file
├── package.json
└── tsconfig.json
```

---

## Making Changes

### Before writing any code

1. Read the relevant context file for the area you're touching
2. Check if the behavior is already specified — if yes, follow it exactly
3. Confirm the file you're creating/editing matches the structure above

### When adding a new file

- Name matches the convention for its module (`scanX.ts`, `parseX.ts`, `evalX.ts`)
- Has a single export that matches the filename
- If shared across modules → goes in `utils/`, not in any one module

### When adding a new feature

- It must be in `context/SPEC.md` first — don't implement undecided features
- Follow the build order in `context/SPEC.md` — don't skip phases
- Add tests before marking a step complete

### When fixing a bug

- Write a failing test first that reproduces it
- Fix the bug
- Confirm test passes
- Check if the bug reveals a missing edge case in `context/ERRORS.md` — add it if so

---

## Tooling

```bash
# Run tests
pnpm run test

# Run linter
pnpm run lint

# Run formatter
pnpm run format

# Run both before committing or after any edit session
pnpm run lint && pnpm run format
```

All three must pass cleanly before any code is considered done.

---

## Testing Rules

- Tests live in `tests/` mirroring `src/` exactly
- One `describe` block per feature area
- Always test happy path AND error/edge cases
- Test name format: `"lexer: tokenizes {{ expr }} correctly"`

```ts
// Lexer tests: check type, value, line, col
expect(tokens[0]).toEqual({ type: "OPEN_EXPR", value: "{{", line: 1, col: 1 });

// Parser tests: check AST node types and structure
expect(ast.children[0].type).toBe("ExpressionNode");

// Evaluator tests: check rendered string output
expect(render("{{ name }}", { name: "John" })).toBe("John");

// Error tests: check type and message
expect(() => tokenize("{{ unclosed")).toThrow(LexerError);
expect(() => tokenize("{{ unclosed")).toThrow("Unclosed expression tag");
```

---

## What AI Agents Must Never Do

- **Never invent syntax** not in `context/SYNTAX.md`
- **Never add a feature** not in `context/SPEC.md` — leave a `// TODO:` instead
- **Never use `interface`** — always `type`
- **Never use `class`** — always functions with explicit state
- **Never cast with `as`** — always type guards
- **Never throw plain strings or `new Error()`** — always typed error classes
- **Never put shared utilities inside a module folder** — they go in `utils/`
- **Never write a function over ~20 lines** without splitting it
- **Never skip the exhaustive `never` check** in switch dispatchers
- **Never commit with oxlint or oxfmt failures**
- **Never guess at undefined behavior** — check context files first, comment if still unclear

---

## Quick Reference

```ts
// defineEnum usage
import { defineEnum } from "./utils/const-enum";
const THINGS = defineEnum(["A", "B", "C"]);
type Thing = typeof THINGS.$type; // 'A' | 'B' | 'C'

// State passing pattern
type LexerState = {
  source: string;
  pos: number;
  line: number;
  col: number;
  tokens: Token[];
  mode: LexerMode;
};
const createLexerState = (source: string): LexerState => ({
  source,
  pos: 0,
  line: 1,
  col: 1,
  tokens: [],
  mode: "text",
});
const scanText = (state: LexerState): void => {
  /* mutates state */
};

// Type guard pattern
const isIdentifierNode = (node: ASTNode): node is IdentifierNode =>
  node.type === "IdentifierNode";

// Exhaustive switch pattern
const evaluate = (node: ASTNode): string => {
  switch (node.type) {
    case "TextNode":
      return evalText(node);
    default: {
      const _: never = node;
      throw new RuntimeError(`Unhandled node type`, 0, 0);
    }
  }
};
```
