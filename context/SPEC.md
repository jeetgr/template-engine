# Template Engine — Master Spec (Resume File)

> Paste this entire file into a new Claude session and say:
> "I am resuming the template engine project. I am at Step N. Here is my current code: [paste]"
> Claude will review your code and continue from that step.

---

## Student Profile

- Full stack web developer
- Built a recursive descent parser + calculator language from scratch
- Understands: lexing/tokenizing, AST nodes + union types, recursive descent parsing, tree-walking evaluation, custom error classes, TypeScript type safety (deriving types from constants, exhaustive `never`, type guards)
- Learns best: step by step, writes code themselves, pastes for review before moving on

---

## Teaching Rules (Claude must follow these)

- One step at a time, never rush
- Do not write code unless student is truly stuck
- If something is new/unfamiliar, give guidance before asking them to write it
- Student pastes code after every step — review before moving on
- Explain WHY, not just what
- Point out exactly what is wrong and why when mistakes happen
- Acknowledge good/clever decisions
- Build on existing parser knowledge — same mental models where possible
- Be extremely concise, sacrifice grammar for concision

---

## Project

**Name:** Template Engine
**Stack:** TypeScript, Bun (Runtime), pnpm (Package Manager) Vitest, oxlint, oxfmt
**Style:** Inspired by Jinja2/Handlebars but with better JS/Python ergonomics and none of their pitfalls

---

## Feature Decisions (final)

### Expressions `{{ }}`

- Variable lookup: `{{ name }}`
- Dot access: `{{ user.name }}` — no depth limit
- Bracket access: `{{ user['name'] }}`
- Arithmetic: `{{ count + 1 }}`, `{{ a - b }}`, `{{ a * b }}`, `{{ a / b }}`
- Unary minus: `{{ -count }}`
- String concat: `{{ 'Hello ' + name }}`
- Grouping: `{{ (a + b) * c }}`
- Comparisons: `>`, `<`, `==`, `!=`, `>=`, `<=` — binary only, no chaining
- Logical: `&&`, `||`, `!`
- Ternary: `{{ count > 0 ? 'yes' : 'no' }}`
- Null literal: `{{ null }}` valid, no `undefined`
- Boolean literals: `{{ true }}`, `{{ false }}`
- HTML-escaped by default
- Raw output: `{{{ name }}}` — called "raw output" in errors/docs

### Block Tags `{% %}`

- `{% if expr %}` / `{% elif expr %}` / `{% else %}` / `{% endif %}`
- `{% for item in list %}` / `{% endfor %}` — arrays
- `{% for key, value in obj %}` / `{% endfor %}` — objects
- `{% for %}` ... `{% else %}` ... `{% endfor %}` — empty collection fallback
- `{% set name = expr %}` — scoped to current block, does not leak
- `{% include 'file.html' %}` or `{% include varName %}` — dynamic path supported
- `{%- raw -%}` / `{%- endraw -%}` — verbatim output, no parsing
- No `break`/`continue` in v1

### Whitespace Control

- `{%-` trims ALL whitespace (spaces + newlines) before the tag
- `-%}` trims ALL whitespace after the tag
- Engine option `trimBlocks: true` — trims newline after every block tag globally

### Filters

- Syntax: `{{ name | upper }}` — left-to-right chaining
- With args: `{{ name | truncate(10) }}`
- Non-string values coerced to string silently before filter runs
- Built-ins: `upper`, `lower`, `trim`, `length`, `reverse`, `default(x)`, `escape`, `join(sep)`, `split(sep)`, `replace(from, to)`, `slice(start, end)`, `truncate(len, suffix?)`
- Custom filter signature: `(value: unknown, ...args: unknown[]) => string`
- Unknown filter → throws `RuntimeError`
- Custom filters override built-ins if names clash

### Loop Variables (`loop.*`)

- `loop.index` — 0-based
- `loop.count` — 1-based alias
- `loop.first` — boolean
- `loop.last` — boolean
- `loop.length` — total items
- `loop.parent` — outer loop's `loop` object in nested loops
- Inner `loop` shadows outer directly; access outer via `loop.parent`

### Undefined Variables

- Default: render as `''` (silent)
- `strict: true` → throws `UndefinedVariableError`
- Null/undefined mid-chain in strict mode also throws

### Type Coercion Rules

- `{{ count }}` where count is number → `String(value)` silently
- Arithmetic with coercible strings: `"3" + 1 = 4`
- Arithmetic with non-coercible → throws `RuntimeError`, no silent `NaN`
- Division by zero → throws `RuntimeError`, no `Infinity`

### HTML Escaping

- `{{ }}` → escapes `& < > " '`
- `{{{ }}}` → raw, no escaping
- Non-string values → `String(value)` before escaping

### Includes

- Paths relative to `baseDir` only
- Inherits full parent context
- Dynamic path: `{% include varName %}` resolved at runtime
- File not found → throws `IncludeError`
- Circular detection → throws `CircularIncludeError` with full chain
- Max include depth: 50 (hardcoded)
- Error in included file shows chain: `RuntimeError in header.html:3 (included from page.html:12)`

### Scope Rules

- `{% for %}` loop variable scoped to loop, does not leak out
- `{% set %}` scoped to current block
- Included files inherit full parent context

### Template Inheritance

- Descoped — `extends`/`block`/`super` not in v1

### Engine Options

```ts
type EngineOptions = {
  baseDir?: string;
  strict?: boolean;
  trimBlocks?: boolean;
  filters?: Record<string, FilterFn>;
};
```

- Filters registered at init only — immutable after construction
- `renderFile` caches parsed AST by filepath
- No custom delimiters

### API

```ts
// Sync
render(template: string, context: Record<string, unknown>): string

// Async (uses Bun.file)
renderFile(path: string, context: Record<string, unknown>): Promise<string>
```

---

## Architecture

### Pipeline

```
Template String
      │
      ▼
   Lexer  →  Token[]
      │
      ▼
   Parser  →  AST
      │
      ▼
  Evaluator  →  string
```

### Lexer Modes

| Mode   | When                             | Emits                       |
| ------ | -------------------------------- | --------------------------- |
| `text` | Outside any tag                  | `TEXT` tokens verbatim      |
| `code` | Inside `{{ }}` `{{{ }}}` `{% %}` | expression/statement tokens |

Mode switches:

- `{{{` → `OPEN_RAW_EXPR` + code mode (always check before `{{`)
- `{{` → `OPEN_EXPR` + code mode
- `{%` → `OPEN_BLOCK` + code mode
- `}}}` → `CLOSE_RAW_EXPR` + text mode (always check before `}}`)
- `}}` → `CLOSE_EXPR` + text mode
- `%}` → `CLOSE_BLOCK` + text mode

### Token Types

```ts
const TOKEN_TYPES = defineEnum([
  "TEXT",
  "OPEN_EXPR",
  "CLOSE_EXPR",
  "OPEN_RAW_EXPR",
  "CLOSE_RAW_EXPR",
  "OPEN_BLOCK",
  "CLOSE_BLOCK",
  "IDENT",
  "STRING",
  "NUMBER",
  "PLUS",
  "MINUS",
  "STAR",
  "SLASH",
  "PIPE",
  "DOT",
  "LBRACKET",
  "RBRACKET",
  "LPAREN",
  "RPAREN",
  "COMMA",
  "COLON",
  "QUESTION",
  "GT",
  "LT",
  "EQ",
  "NEQ",
  "GTE",
  "LTE",
  "AND",
  "OR",
  "BANG",
  "ASSIGN",
  "IF",
  "ELIF",
  "ELSE",
  "ENDIF",
  "FOR",
  "IN",
  "ENDFOR",
  "SET",
  "INCLUDE",
  "RAW",
  "ENDRAW",
  "NULL",
  "TRUE",
  "FALSE",
  "EOF",
]);

type TokenType = typeof TOKEN_TYPES.$type;
```

### Token Type

```ts
type Token = {
  type: TokenType;
  value: string;
  line: number;
  col: number;
};
```

### AST Nodes (planned)

```
TemplateNode        root — array of children
TextNode            verbatim text
ExpressionNode      {{ expr }} — HTML escaped
RawExpressionNode   {{{ expr }}} — raw output
BinaryOpNode        left op right
UnaryOpNode         ! or - prefix
TernaryNode         cond ? then : else
MemberAccessNode    obj.prop
BracketAccessNode   obj['prop']
FilterNode          expr | filter or expr | filter(args)
IdentifierNode      variable name
LiteralNode         string / number / null / bool
IfNode              if/elif/else/endif
ForNode             for item in list / for key,val in obj / with else branch
SetNode             {% set x = expr %}
IncludeNode         {% include 'file' %} or {% include varName %}
RawBlockNode        {%- raw -%}...{%- endraw -%}
```

### Error Types

```
LexerError
ParseError
RuntimeError
UndefinedVariableError  (extends RuntimeError)
IncludeError            (extends RuntimeError)
CircularIncludeError    (extends IncludeError)
```

All errors: `ErrorType: message at line N:col`
Include errors: `ErrorType: message in file.html:3 (included from page.html:12)`

---

## Utilities

### `defineEnum` — `src/utils/const-enum.ts`

Eliminates `{ PLUS: 'PLUS' }` redundancy. Compile-time duplicate detection.

```ts
type DuplicateError = {
  readonly __error__: "defineEnum values must be unique";
};

type HasDuplicate<
  T extends readonly string[],
  Seen extends readonly string[] = [],
> = T extends readonly [
  infer Head extends string,
  ...infer Tail extends readonly string[],
]
  ? Head extends Seen[number]
    ? true
    : HasDuplicate<Tail, readonly [...Seen, Head]>
  : false;

type NoDuplicates<T extends readonly string[]> =
  HasDuplicate<T> extends true ? DuplicateError : unknown;

export type DefinedEnum<T extends readonly string[]> = {
  readonly [K in T[number]]: K;
} & {
  readonly values: T;
  readonly $type: T[number];
};

export const defineEnum = <const T extends readonly [string, ...string[]]>(
  values: T & NoDuplicates<T>,
): DefinedEnum<T> => {
  const obj = Object.fromEntries(values.map((v) => [v, v])) as {
    [K in T[number]]: K;
  };
  return { ...obj, values, $type: null as unknown as T[number] };
};
```

Usage:

```ts
const TOKEN_TYPES = defineEnum(["PLUS", "MINUS"]);
TOKEN_TYPES.PLUS; // → 'PLUS'
type TokenType = typeof TOKEN_TYPES.$type; // → 'PLUS' | 'MINUS'
TOKEN_TYPES.values; // → ['PLUS', 'MINUS']
```

---

## Code Quality Rules

### Tooling

- oxlint: `pnpm run lint`
- oxfmt: `pnpm run format`
- Run both before every paste/review

### TypeScript

- Always `type`, never `interface`
- `defineEnum` for all string enum constants
- Exhaustive `never` in every `switch` dispatcher
- Type guards (`value is X`) for narrowing — never cast with `as`

### No Classes — Functions Only

- No classes anywhere in the codebase
- Shared mutable state passed explicitly as a state argument
- Example: `scanText(state: LexerState): void` — state passed in, mutated, never global

### Function Design

- Single responsibility — one function, one job
- ~20 lines max — if longer, split
- Pure where possible; side effects only where necessary (advancing `pos`)

### File Scope Rule

- If a file is only used within one module (e.g. only by `eval-for.ts`), it lives inside that module's folder
- If a file is used by two or more modules, it lives in `utils/`
- Examples:
  - `loop-context.ts` → inside `evaluator/` (only used by `eval-for.ts`)
  - `escape-html.ts` → inside `utils/` (used by evaluator + escape filter)
  - `coerce-string.ts` → inside `utils/` (used by evaluator + filters)

### Naming

- Lexer functions: `scanX()`
- Parser functions: `parseX()`
- Evaluator functions: `evalX()`
- Predicates: `isX()` — `isAlpha()`, `isDigit()`, `isAtEnd()`
- Helpers: `resolveIdent()`, `resolveMember()`, `escapeHtml()`, `coerceToString()`

### Errors

- All in `src/errors/`, one file per error class, extend `Error`
- Always include `line` and `col`
- Never `throw 'string'` — always typed instance

### Tests

- Mirror `src/` folder structure exactly under `tests/`
- One `describe` per feature area
- Happy path + error/edge cases
- Lexer: check `type`, `value`, `line`, `col`
- Parser: check AST node types + structure
- Evaluator: check rendered string
- Format: `"lexer: tokenizes {{ expr }} correctly"`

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
│   │   ├── parse-primary.ts          ← parsePrimary() literals, ident, parens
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
│   │   ├── loop-context.ts           ← loop.* variable builder (only used by eval-for)
│   │   ├── eval-text.ts              ← evalText()
│   │   ├── eval-literal.ts           ← evalLiteral()
│   │   ├── eval-identifier.ts        ← evalIdentifier()
│   │   ├── eval-binary.ts            ← evalBinaryOp()
│   │   ├── eval-unary.ts             ← evalUnaryOp()
│   │   ├── eval-ternary.ts           ← evalTernary()
│   │   ├── eval-member.ts            ← evalMemberAccess(), evalBracketAccess()
│   │   ├── eval-expression.ts        ← evalExpression(), evalRawExpression()
│   │   ├── eval-filter.ts            ← evalFilter()
│   │   ├── eval-if.ts                ← evalIf()
│   │   ├── eval-set.ts               ← evalSet()
│   │   ├── eval-for.ts               ← evalFor()
│   │   ├── eval-include.ts           ← evalInclude()
│   │   └── eval-raw-block.ts         ← evalRawBlock()
│   │
│   ├── filters/
│   │   ├── index.ts                  ← registry, registerFilter(), applyFilter()
│   │   ├── types.ts                  ← FilterFn type, FilterRegistry type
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
│   │   ├── const-enum.ts             ← defineEnum (used everywhere)
│   │   ├── escape-html.ts            ← escapeHtml() (evaluator + escape filter)
│   │   └── coerce-string.ts          ← coerceToString() (evaluator + filters)
│   │
│   └── index.ts                      ← TemplateEngine public API
│
├── tests/
│   ├── lexer/
│   │   ├── scan-text.test.ts
│   │   ├── scan-delimiters.test.ts
│   │   ├── scan-ident.test.ts
│   │   ├── scan-number.test.ts
│   │   ├── scan-string.test.ts
│   │   ├── scan-operator.test.ts
│   │   └── keywords.test.ts
│   ├── parser/
│   │   ├── parse-expression.test.ts
│   │   ├── parse-binary.test.ts
│   │   ├── parse-filter.test.ts
│   │   ├── parse-if.test.ts
│   │   ├── parse-for.test.ts
│   │   └── parse-include.test.ts
│   ├── evaluator/
│   │   ├── eval-expression.test.ts
│   │   ├── eval-binary.test.ts
│   │   ├── eval-filter.test.ts
│   │   ├── eval-if.test.ts
│   │   ├── eval-for.test.ts
│   │   └── eval-include.test.ts
│   ├── filters/
│   │   └── built-ins.test.ts
│   └── integration/
│       └── engine.test.ts
│
├── docs/
│   ├── SPEC.md       ← this file
│   ├── SYNTAX.md
│   ├── ERRORS.md
│   └── FILTERS.md
│
├── package.json
└── tsconfig.json
```

---

## Feature Build Order

| Phase                 | Step Range | Features                                                            |
| --------------------- | ---------- | ------------------------------------------------------------------- |
| 1 — Lexer             | 1–9        | Full lexer + tests                                                  |
| 2 — Parser foundation | 10–13      | AST types, TEXT, `{{ }}`, `{{{ }}}`                                 |
| 3 — Expressions       | 14–22      | Arithmetic, logic, ternary, unary, grouping, member access, filters |
| 4 — Blocks            | 23–28      | if/elif/else, set, for, include, raw block + tests                  |
| 5 — Evaluator core    | 29–35      | Dispatcher, text, literals, binary, ternary, member, expression     |
| 6 — Filters           | 36         | Registry, built-ins, evalFilter                                     |
| 7 — Block evaluation  | 37–41      | evalIf, evalSet, evalFor, evalInclude, evalRawBlock                 |
| 8 — Polish            | 42–45      | Whitespace control, trimBlocks, strict mode, AST cache              |
| 9 — API + Tests       | 46–48      | Full test suites, TemplateEngine class, integration tests           |

---

## Step-by-Step Build Order

| Step | What                                                                                             | Status |
| ---- | ------------------------------------------------------------------------------------------------ | ------ |
| 1    | `pnpm init`, install Vitest + oxlint + oxfmt, create `src/utils/const-enum.ts` with `defineEnum` | Done   |
| 2    | Create `src/lexer/token-types.ts` — `TOKEN_TYPES` with `defineEnum`, derive `TokenType`          | Done   |
| 3    | Create `src/lexer/types.ts` — `Token` type, `LexerMode` type, `LexerState` type                  | Done   |
| 4    | Create `src/lexer/index.ts` — `tokenize()` entry + main loop skeleton                            | Done   |
| 5    | Create `src/lexer/scan-text.ts` — `scanText()`                                                   | Done   |
| 6    | Create `src/lexer/scan-open-delimiter.ts` — `scanOpenDelimiter()`                                | Done   |
| 7    | Create `src/lexer/scan-close-delimiter.ts` — `scanCloseDelimiter()`                              | Done   |
| 8    | Create `src/lexer/keywords.ts` — keyword map                                                     | Done   |
| 9    | Create `src/lexer/scan-ident.ts` — `scanIdent()` with keyword detection                          | Done   |
| 10   | Create `src/lexer/scan-number.ts` — `scanNumber()`                                               | Done   |
| 11   | Create `src/lexer/scan-string.ts` — `scanString()` single + double quote                         | Done   |
| 12   | Create `src/lexer/scan-operator.ts` — `scanOperator()` single + double char                      | Done   |
| 13   | Wire all scanners into `tokenize()` loop, write lexer Vitest tests                               | Done   |
| 14   | Create `src/parser/types.ts` — all AST node types + `ASTNode` union                              | Done   |
| 15   | Create `src/parser/state.ts` — `ParserState`, `peek()`, `consume()`, `expect()`, `isAtEnd()`     | Done   |
| 16   | Create `src/parser/index.ts` — `parse()` entry                                                   | Done   |
| 17   | Create `src/parser/parse-template.ts` — `parseTemplate()` root                                   | Done   |
| 18   | Create `src/parser/parse-primary.ts` — `parsePrimary()` literals, ident, parens                  | Done   |
| 19   | Create `src/parser/parse-unary.ts` — `parseUnary()`                                              | Done   |
| 20   | Create `src/parser/parse-binary.ts` — `parseBinaryOp()` with precedence                          | Done   |
| 21   | Create `src/parser/parse-logical.ts` — `parseLogical()`                                          | Done   |
| 22   | Create `src/parser/parse-ternary.ts` — `parseTernary()`                                          | Done   |
| 23   | Create `src/parser/parse-member.ts` — `parseMemberAccess()`, `parseBracketAccess()`              | Done   |
| 24   | Create `src/parser/parse-filter.ts` — `parseFilterChain()`                                       | Done   |
| 25   | Create `src/parser/parse-expression.ts` — `parseExpression()`, `parseRawExpression()`            | Done   |
| 26   | Create `src/parser/parse-if.ts` — `parseIf()`                                                    | Done   |
| 27   | Create `src/parser/parse-set.ts` — `parseSet()`                                                  | Done   |
| 28   | Create `src/parser/parse-for.ts` — `parseFor()`                                                  | Done   |
| 29   | Create `src/parser/parse-include.ts` — `parseInclude()`                                          | Done   |
| 30   | Create `src/parser/parse-raw-block.ts` — `parseRawBlock()`                                       | Done   |
| 31   | Write parser Vitest tests                                                                        | Done   |
| 32   | Create `src/errors/` — all error files + `index.ts`                                              | Done   |
| 33   | Create `src/utils/escape-html.ts` — `escapeHtml()`                                               | Done   |
| 34   | Create `src/utils/coerce-string.ts` — `coerceToString()`                                         | Done   |
| 35   | Create `src/evaluator/types.ts` — `EvalContext`, `EvalOptions`                                   | Done   |
| 36   | Create `src/evaluator/index.ts` — `evaluate()` dispatcher with exhaustive `never`                | Done   |
| 37   | Create `src/evaluator/eval-text.ts`, `eval-literal.ts`, `eval-identifier.ts`                     | Done   |
| 38   | Create `src/evaluator/eval-binary.ts`, `eval-unary.ts`, `eval-logical.ts`                        | Done   |
| 39   | Create `src/evaluator/eval-ternary.ts`                                                           | Done   |
| 40   | Create `src/evaluator/eval-member.ts`                                                            | Done   |
| 41   | Create `src/evaluator/eval-expression.ts`                                                        | Done   |
| 42   | Create `src/filters/types.ts`, `filters/index.ts` — registry + `applyFilter()`                   | Done   |
| 43   | Create all built-in filter files in `src/filters/`                                               | Done   |
| 44   | Create `src/evaluator/eval-filter.ts`                                                            | Done   |
| 45   | Create `src/evaluator/eval-if.ts`                                                                | Done   |
| 46   | Create `src/evaluator/eval-set.ts`                                                               | Done   |
| 47   | Create `src/evaluator/loop-context.ts` + `eval-for.ts`                                           | Done   |
| 48   | Create `src/evaluator/eval-include.ts` — circular detection, error chain                         | Done   |
| 49   | Create `src/evaluator/eval-raw-block.ts`                                                         | Done   |
| 50   | Whitespace control — dash trimming                                                               | Done   |
| 51   | `trimBlocks` engine option                                                                       | Done   |
| 52   | Strict mode wired through evaluator                                                              | Done   |
| 53   | AST cache in `renderFile`                                                                        | Done   |
| 54   | Write full evaluator Vitest tests                                                                | Done   |
| 55   | Create `src/index.ts` — `TemplateEngine` public API                                              | Done   |
| 56   | Write integration tests                                                                          | Done   |

---

## Mental Model Map (calculator → template engine)

| Calculator               | Template Engine                       |
| ------------------------ | ------------------------------------- |
| `NUMBER`, `IDENT` tokens | Same + `TEXT` token                   |
| Single-mode lexer        | Dual-mode lexer (`text` / `code`)     |
| Expression AST nodes     | Same inside `{{ }}`                   |
| Program root node        | `TemplateNode`                        |
| Tree-walking evaluator   | Same, outputs `string` not `number`   |
| No output concept        | `TextNode` → copy verbatim            |
| Single error class       | Typed errors per phase, one file each |

---

## Resume Instructions

Paste this file into a new session and say:

> "I am resuming the template engine project. I am at Step N. Here is my current code: [paste]"
