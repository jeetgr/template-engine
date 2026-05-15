# Template Engine — Filters Reference

All built-in filters, signatures, and examples.

---

## How Filters Work

```
{{ value | filterName }}
{{ value | filterName(arg1, arg2) }}
{{ value | filter1 | filter2 }}    left-to-right: filter1 runs first
```

- Non-string values coerced to string before filter runs
- Pure functions — no side effects, no context access
- Unknown filter → throws `RuntimeError`
- Custom filters override built-ins if names clash

---

## Filter Function Signature

```ts
// src/filters/types.ts
type FilterFn = (value: unknown, ...args: unknown[]) => string;

type FilterRegistry = Record<string, FilterFn>;
```

---

## Built-in Filters

### `upper`

```
{{ 'hello' | upper }}        → 'HELLO'
```

### `lower`

```
{{ 'HELLO' | lower }}        → 'hello'
```

### `trim`

```
{{ '  hello  ' | trim }}     → 'hello'
```

### `length`

Returns length of string or array as string.

```
{{ 'hello' | length }}       → '5'
{{ items | length }}         → '3'
```

### `reverse`

Reverses string or array (array joined back to string).

```
{{ 'hello' | reverse }}      → 'olleh'
```

### `default(fallback)`

Returns fallback if value is `null`, `undefined`, or `''`.

```
{{ name | default('Anonymous') }}
{{ count | default(0) }}
```

### `escape`

HTML-escapes the value. Useful inside `{{{ }}}` for selective escaping.
Escapes: `& < > " '`

```
{{{ content | escape }}}
```

### `join(separator?)`

Joins an array with separator. String values returned unchanged.

```
{{ items | join(', ') }}     → 'a, b, c'
{{ items | join(' | ') }}    → 'a | b | c'
{{ items | join }}           → 'abc'
```

### `split(separator)`

Splits string into array, renders joined by comma.

```
{{ 'a,b,c' | split(',') }}   → 'a,b,c'
{{ csv | split(',') | length }}
```

### `replace(from, to)`

Replaces all occurrences.

```
{{ 'hello world' | replace('world', 'there') }}   → 'hello there'
{{ name | replace(' ', '_') }}
```

### `slice(start, end?)`

Same semantics as JS `.slice()`.

```
{{ 'hello' | slice(0, 3) }}  → 'hel'
{{ 'hello' | slice(2) }}     → 'llo'
{{ items | slice(0, 3) }}    → first 3 items joined
```

### `truncate(length, suffix?)`

Truncates to `length` chars. Default suffix: `'...'`.

```
{{ longText | truncate(20) }}          → 'first 20 chars...'
{{ longText | truncate(20, ' →') }}    → 'first 20 chars →'
```

---

## Registering Custom Filters

```ts
const engine = new TemplateEngine({
  filters: {
    shout: (value) => String(value) + "!!!",
    currency: (value, symbol = "$") => `${symbol}${Number(value).toFixed(2)}`,
    repeat: (value, times) => String(value).repeat(Number(times)),
  },
});
```

```
{{ name | shout }}             → 'John!!!'
{{ price | currency }}         → '$9.99'
{{ price | currency('£') }}    → '£9.99'
{{ 'ha' | repeat(3) }}         → 'hahaha'
```

---

## Chaining Examples

```
{{ '  HELLO  ' | trim | lower }}              → 'hello'
{{ items | slice(0, 3) | join(', ') }}         → 'a, b, c'
{{ bio | truncate(100) | escape }}             → truncated + escaped
{{ name | default('Anonymous') | upper }}      → 'ANONYMOUS' if empty
```

---

## Edge Cases

| Situation                   | Result                                                        |
| --------------------------- | ------------------------------------------------------------- |
| `{{ name \| nonexistent }}` | `RuntimeError: Unknown filter 'nonexistent'`                  |
| `{{ null \| upper }}`       | coerces to `''`, returns `''`                                 |
| `{{ 42 \| upper }}`         | coerces to `'42'`, returns `'42'`                             |
| Missing arg                 | filter receives `undefined` — handle defensively in filter fn |
