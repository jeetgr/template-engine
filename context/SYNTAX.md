# Template Engine — Syntax Reference

Quick reference for all valid template syntax.

---

## Output Tags

| Syntax         | Description            |
| -------------- | ---------------------- |
| `{{ expr }}`   | HTML-escaped output    |
| `{{{ expr }}}` | Raw (unescaped) output |

---

## Expressions

### Literals

```
{{ "hello" }}         string (double quote)
{{ 'hello' }}         string (single quote)
{{ 42 }}              number (integer)
{{ 3.14 }}            number (float)
{{ -10 }}             negative number
{{ true }}            boolean
{{ false }}           boolean
{{ null }}            null
```

### Variables

```
{{ name }}            simple lookup
{{ user.name }}       dot access
{{ user['name'] }}    bracket access
{{ a.b.c.d }}         chained — no depth limit
```

### Arithmetic

```
{{ count + 1 }}
{{ count - 1 }}
{{ count * 2 }}
{{ count / 2 }}
{{ (a + b) * c }}     grouping
{{ 'Hello ' + name }} string concatenation
{{ -count }}          unary minus
```

### Comparisons (binary only, no chaining)

```
{{ a == b }}
{{ a != b }}
{{ a > b }}
{{ a < b }}
{{ a >= b }}
{{ a <= b }}
```

### Logical

```
{{ a && b }}
{{ a || b }}
{{ !a }}
```

### Ternary

```
{{ count > 0 ? 'yes' : 'no' }}
{{ name ? name : 'Anonymous' }}
```

### Filters

```
{{ name | upper }}
{{ name | upper | trim }}             left-to-right chaining
{{ name | truncate(10) }}             with argument
{{ name | replace('a', 'b') }}        multiple args
{{ items | join(', ') }}
{{ name | default('Anonymous') }}
```

---

## Block Tags

### If

```
{% if count > 0 %}
  You have messages.
{% elif count == 0 %}
  No messages.
{% else %}
  Something else.
{% endif %}
```

### Set

```
{% set greeting = 'Hello ' + name %}
{{ greeting }}
```

Scoped to current block — does not leak out.

### For — Array

```
{% for item in items %}
  {{ item }}
{% endfor %}

{% for item in items %}
  {{ item }}
{% else %}
  No items found.
{% endfor %}
```

### For — Object

```
{% for key, value in obj %}
  {{ key }}: {{ value }}
{% endfor %}
```

### Loop Variables

```
{% for item in items %}
  {{ loop.index }}    0-based
  {{ loop.count }}    1-based
  {{ loop.first }}    true on first item
  {{ loop.last }}     true on last item
  {{ loop.length }}   total count
{% endfor %}
```

### Nested Loops

```
{% for row in rows %}
  {% for cell in row %}
    {{ loop.index }} / {{ loop.parent.index }}
  {% endfor %}
{% endfor %}
```

Inner `loop` shadows outer. Access outer via `loop.parent`.

### Include

```
{% include 'header.html' %}
{% include 'partials/nav.html' %}
{% include templateName %}        dynamic — resolved at runtime
```

- Path relative to `baseDir`
- Inherits full parent context
- Max depth: 50

### Raw Block

```
{%- raw -%}
  {{ this will not be parsed }}
  {% nor will this %}
{%- endraw -%}
```

---

## Whitespace Control

Add `-` to trim surrounding whitespace (spaces + newlines).

| Syntax        | Effect                            |
| ------------- | --------------------------------- |
| `{%- tag %}`  | Trim whitespace BEFORE tag        |
| `{% tag -%}`  | Trim whitespace AFTER tag         |
| `{%- tag -%}` | Trim both sides                   |
| `{{- expr }}` | Trim whitespace before expression |
| `{{ expr -}}` | Trim whitespace after expression  |

### `trimBlocks` Engine Option

```ts
const engine = new TemplateEngine({ trimBlocks: true });
```

Trims the newline after every block tag globally — no dashes needed.

---

## Full Example

```html
<!DOCTYPE html>
<html>
  <head>
    <title>{{ title }}</title>
  </head>
  <body>
    {% include 'header.html' %}

    <h1>Hello {{ user.name }}!</h1>

    {% set count = messages | length %} {% if count > 0 %}
    <ul>
      {% for msg in messages %}
      <li class="{{ loop.first ? 'first' : '' }}">
        {{ loop.count }}. {{ msg.text | upper | truncate(80) }}
      </li>
      {% endfor %}
    </ul>
    {% else %}
    <p>No messages.</p>
    {% endif %}

    <footer>{{ 'Page ' + pageNum }}</footer>
  </body>
</html>
```
