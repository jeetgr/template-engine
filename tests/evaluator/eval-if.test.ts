import { describe, expect, it } from "vitest";

import { createTemplateEngine } from "../../src";

describe("evaluator: if blocks", () => {
  const engine = createTemplateEngine();

  it("handles if/elif/else", () => {
    const template =
      "{% if score >= 90 %}A{% elif score >= 80 %}B{% else %}C{% endif %}";
    expect(engine.render(template, { score: 95 })).toBe("A");
    expect(engine.render(template, { score: 85 })).toBe("B");
    expect(engine.render(template, { score: 70 })).toBe("C");
  });

  it("handles nested if blocks", () => {
    const template =
      "{% if outer %}{% if inner %}both{% else %}only outer{% endif %}{% else %}none{% endif %}";
    expect(engine.render(template, { outer: true, inner: true })).toBe("both");
    expect(engine.render(template, { outer: true, inner: false })).toBe(
      "only outer",
    );
    expect(engine.render(template, { outer: false, inner: true })).toBe("none");
  });
});
