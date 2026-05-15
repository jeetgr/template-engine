import { describe, expect, it } from "vitest";

import { createTemplateEngine } from "../../src";

describe("evaluator: expressions", () => {
  const engine = createTemplateEngine();

  it("renders literals", () => {
    expect(engine.render("{{ 123 }}")).toBe("123");
    expect(engine.render("{{ 'hello' }}")).toBe("hello");
    expect(engine.render("{{ true }}")).toBe("true");
    expect(engine.render("{{ null }}")).toBe("null");
  });

  it("renders identifiers", () => {
    expect(engine.render("{{ name }}", { name: "John" })).toBe("John");
  });

  it("handles member access", () => {
    const data = { user: { name: "John", age: 30 } };
    expect(engine.render("{{ user.name }}", data)).toBe("John");
    expect(engine.render("{{ user['age'] }}", data)).toBe("30");
  });

  it("handles ternary operator", () => {
    expect(engine.render("{{ true ? 'yes' : 'no' }}")).toBe("yes");
    expect(engine.render("{{ false ? 'yes' : 'no' }}")).toBe("no");
  });

  it("trims whitespace with dashes", () => {
    expect(engine.render("  {{- 'hi' -}}  ")).toBe("hi");
    expect(engine.render("  {%- if true -%}  hi  {%- endif -%}  ")).toBe("hi");
  });

  it("respects trimBlocks", () => {
    const trimEngine = createTemplateEngine({ trimBlocks: true });
    expect(trimEngine.render("{% if true %}\nhi\n{% endif %}")).toBe("hi\n");
  });

  it("throws error for undefined variables in strict mode", () => {
    const strictEngine = createTemplateEngine({ strict: true });
    expect(() => strictEngine.render("{{ undef }}")).toThrow();
  });

  it("renders empty string for undefined variables in non-strict mode", () => {
    expect(engine.render("{{ undef }}")).toBe("");
  });
});
