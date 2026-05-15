import { describe, expect, it } from "vitest";

import { createTemplateEngine } from "../../src";

describe("Evaluator", () => {
  const engine = createTemplateEngine();

  describe("Expressions", () => {
    it("renders literals", () => {
      expect(engine.render("{{ 123 }}")).toBe("123");
      expect(engine.render("{{ 'hello' }}")).toBe("hello");
      expect(engine.render("{{ true }}")).toBe("true");
    });

    it("renders identifiers", () => {
      expect(engine.render("{{ name }}", { name: "John" })).toBe("John");
    });

    it("handles binary operations", () => {
      expect(engine.render("{{ 1 + 2 }}")).toBe("3");
      expect(engine.render("{{ 10 - 4 }}")).toBe("6");
      expect(engine.render("{{ 3 * 4 }}")).toBe("12");
      expect(engine.render("{{ 10 / 2 }}")).toBe("5");
      expect(engine.render("{{ 10 % 3 }}")).toBe("1");
    });

    it("handles logical operations", () => {
      expect(engine.render("{{ true and false }}")).toBe("false");
      expect(engine.render("{{ true or false }}")).toBe("true");
      expect(engine.render("{{ not true }}")).toBe("false");
    });

    it("handles ternary operator", () => {
      expect(engine.render("{{ true ? 'yes' : 'no' }}")).toBe("yes");
      expect(engine.render("{{ false ? 'yes' : 'no' }}")).toBe("no");
    });

    it("handles member access", () => {
      const data = { user: { name: "John", age: 30 } };
      expect(engine.render("{{ user.name }}", data)).toBe("John");
      expect(engine.render("{{ user['age'] }}", data)).toBe("30");
    });
  });

  describe("Filters", () => {
    it("applies built-in filters", () => {
      expect(engine.render("{{ 'hello' | upper }}")).toBe("HELLO");
      expect(engine.render("{{ 'HELLO' | lower }}")).toBe("hello");
      expect(engine.render("{{ '  trim  ' | trim }}")).toBe("trim");
      expect(engine.render("{{ [1, 2, 3] | length }}")).toBe("3");
      expect(engine.render("{{ 'abc' | reverse }}")).toBe("cba");
    });

    it("chains filters", () => {
      expect(engine.render("{{ '  hello  ' | trim | upper }}")).toBe("HELLO");
    });

    it("supports custom filters", () => {
      const customEngine = createTemplateEngine();
      customEngine.registerFilter("repeat", (val, count) =>
        String(val).repeat(Number(count)),
      );
      expect(customEngine.render("{{ 'hi' | repeat(3) }}")).toBe("hihihi");
    });
  });

  describe("Control Flow", () => {
    it("handles if/elseif/else", () => {
      const template =
        "{% if score >= 90 %}A{% elif score >= 80 %}B{% else %}C{% endif %}";
      expect(engine.render(template, { score: 95 })).toBe("A");
      expect(engine.render(template, { score: 85 })).toBe("B");
      expect(engine.render(template, { score: 70 })).toBe("C");
    });

    it("handles for loops over arrays", () => {
      const template = "{% for item in items %}{{ item }}{% endfor %}";
      expect(engine.render(template, { items: [1, 2, 3] })).toBe("123");
    });

    it("provides loop context", () => {
      const template =
        "{% for item in items %}{{ loop.index }}:{{ item }}{% if not loop.last %},{% endif %}{% endfor %}";
      expect(engine.render(template, { items: ["a", "b"] })).toBe("1:a,2:b");
    });

    it("handles for loops over objects", () => {
      const template = "{% for k, v in data %}{{ k }}={{ v }} {% endfor %}";
      expect(engine.render(template, { data: { a: 1, b: 2 } }).trim()).toBe(
        "a=1 b=2",
      );
    });

    it("renders for else block when empty", () => {
      const template = "{% for item in items %}item{% else %}empty{% endfor %}";
      expect(engine.render(template, { items: [] })).toBe("empty");
    });
  });

  describe("Variable Assignment", () => {
    it("sets variables", () => {
      const template = "{% set x = 10 %}{{ x }}";
      expect(engine.render(template)).toBe("10");
    });
  });

  describe("Whitespace Control", () => {
    it("trims whitespace with dashes", () => {
      expect(engine.render("  {{- 'hi' -}}  ")).toBe("hi");
      expect(engine.render("  {%- if true -%}  hi  {%- endif -%}  ")).toBe(
        "hi",
      );
    });

    it("respects trimBlocks", () => {
      const trimEngine = createTemplateEngine({ trimBlocks: true });
      expect(trimEngine.render("{% if true %}\nhi\n{% endif %}")).toBe("hi\n");
    });
  });

  describe("Strict Mode", () => {
    it("throws error for undefined variables in strict mode", () => {
      const strictEngine = createTemplateEngine({ strict: true });
      expect(() => strictEngine.render("{{ undef }}")).toThrow();
    });

    it("renders empty string for undefined variables in non-strict mode", () => {
      expect(engine.render("{{ undef }}")).toBe("");
    });
  });
});
