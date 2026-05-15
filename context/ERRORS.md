# Template Engine — Error Reference

All error types, when they throw, and message formats.

---

## Hierarchy

```
Error
├── LexerError
├── ParseError
└── RuntimeError
    ├── UndefinedVariableError
    ├── IncludeError
    │   └── CircularIncludeError
```

---

## Message Formats

**Standard:**

```
ErrorType: message at line N:col
```

**In included file:**

```
ErrorType: message in header.html:3 (included from page.html:12)
```

---

## LexerError

Thrown during tokenization (`src/errors/lexer-error.ts`).

| Situation                      | Message                                   |
| ------------------------------ | ----------------------------------------- |
| Unclosed `{{`                  | `Unclosed expression tag at line 1:8`     |
| Unclosed `{{{`                 | `Unclosed raw expression tag at line 1:8` |
| Unclosed `{%`                  | `Unclosed block tag at line 1:8`          |
| Unterminated string            | `Unterminated string at line 3:10`        |
| Unknown character in code mode | `Unexpected character '@' at line 2:5`    |

---

## ParseError

Thrown during AST construction (`src/errors/parse-error.ts`).

| Situation              | Message                                                     |
| ---------------------- | ----------------------------------------------------------- |
| Unexpected token       | `Unexpected token 'PLUS', expected 'IDENT' at line 1:5`     |
| Missing `{% endif %}`  | `Expected 'endif' but reached end of template at line 10:1` |
| Missing `{% endfor %}` | `Expected 'endfor' but reached end of template at line 8:1` |
| Bad ternary            | `Expected ':' in ternary expression at line 1:12`           |
| Bad filter args        | `Expected ')' after filter arguments at line 1:20`          |
| Bad bracket access     | `Expected ']' after bracket access at line 1:15`            |

---

## RuntimeError

Thrown during evaluation (`src/errors/runtime-error.ts`).

| Situation                | Message                                                 |
| ------------------------ | ------------------------------------------------------- |
| Division by zero         | `Division by zero at line 2:10`                         |
| Non-coercible arithmetic | `Cannot apply '+' to 'string' and 'number' at line 1:8` |
| Unknown filter           | `Unknown filter 'nonexistent' at line 1:15`             |
| Non-iterable in for      | `Cannot iterate over 'number' at line 5:3`              |
| Null mid-chain           | `Cannot access property 'name' of null at line 3:7`     |

---

## UndefinedVariableError

Extends `RuntimeError`. Only thrown when `strict: true` (`src/errors/undefined-variable-error.ts`).

| Situation                | Message                                                    |
| ------------------------ | ---------------------------------------------------------- |
| Variable not in context  | `'userName' is not defined at line 1:3`                    |
| Null mid-chain in strict | `'user.address' is null, cannot access 'city' at line 4:5` |

---

## IncludeError

Extends `RuntimeError` (`src/errors/include-error.ts`).

| Situation       | Message                                                                 |
| --------------- | ----------------------------------------------------------------------- |
| File not found  | `Include file 'header.html' not found at line 3:1`                      |
| File unreadable | `Cannot read include file 'header.html': permission denied at line 3:1` |

---

## CircularIncludeError

Extends `IncludeError` (`src/errors/circular-include-error.ts`).

| Situation          | Message                                                           |
| ------------------ | ----------------------------------------------------------------- |
| Circular chain     | `Circular include detected: a.html → b.html → a.html at line 2:1` |
| Max depth exceeded | `Max include depth (50) exceeded at line 4:1`                     |

---

## Error Class Implementations

```ts
// src/errors/lexer-error.ts
export class LexerError extends Error {
  constructor(message: string, line: number, col: number) {
    super(`LexerError: ${message} at line ${line}:${col}`);
    this.name = "LexerError";
  }
}

// src/errors/parse-error.ts
export class ParseError extends Error {
  constructor(message: string, line: number, col: number) {
    super(`ParseError: ${message} at line ${line}:${col}`);
    this.name = "ParseError";
  }
}

// src/errors/runtime-error.ts
export class RuntimeError extends Error {
  constructor(
    message: string,
    line: number,
    col: number,
    file?: string,
    includedFrom?: string,
  ) {
    const location = file
      ? `in ${file}:${line} (included from ${includedFrom})`
      : `at line ${line}:${col}`;
    super(`RuntimeError: ${message} ${location}`);
    this.name = "RuntimeError";
  }
}

// src/errors/undefined-variable-error.ts
export class UndefinedVariableError extends RuntimeError {
  constructor(name: string, line: number, col: number) {
    super(`'${name}' is not defined`, line, col);
    this.name = "UndefinedVariableError";
  }
}

// src/errors/include-error.ts
export class IncludeError extends RuntimeError {
  constructor(message: string, line: number, col: number) {
    super(message, line, col);
    this.name = "IncludeError";
  }
}

// src/errors/circular-include-error.ts
export class CircularIncludeError extends IncludeError {
  constructor(chain: string[], line: number, col: number) {
    super(`Circular include detected: ${chain.join(" → ")}`, line, col);
    this.name = "CircularIncludeError";
  }
}

// src/errors/index.ts
export { LexerError } from "./lexer-error";
export { ParseError } from "./parse-error";
export { RuntimeError } from "./runtime-error";
export { UndefinedVariableError } from "./undefined-variable-error";
export { IncludeError } from "./include-error";
export { CircularIncludeError } from "./circular-include-error";
```

---

## Testing Errors

```ts
import { expect } from "vitest";
import { LexerError, ParseError, RuntimeError } from "../src/errors";

// Check type only
expect(() => tokenize("{{ unclosed")).toThrow(LexerError);

// Check message contains string
expect(() => tokenize("{{ unclosed")).toThrow("Unclosed expression tag");

// Check exact message
expect(() => tokenize("{{ unclosed")).toThrow(
  "LexerError: Unclosed expression tag at line 1:11",
);
```
