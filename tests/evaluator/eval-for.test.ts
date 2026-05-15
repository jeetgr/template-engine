import { describe, expect, it } from "vitest";

import { createTemplateEngine } from "../../src";

describe("evaluator: for loops", () => {
  const engine = createTemplateEngine();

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

  it("handles nested loops with loop.parent", () => {
    const template =
      "{% for outer in [1, 2] %}{% for inner in ['a'] %}{{ loop.parent.index }}-{{ loop.index }}{% endfor %}{% endfor %}";
    expect(engine.render(template)).toBe("1-12-1");
  });
});
