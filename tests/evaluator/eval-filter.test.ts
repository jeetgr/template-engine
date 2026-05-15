import { describe, expect, it } from "vitest";

import { createTemplateEngine } from "../../src";

describe("evaluator: filters", () => {
  const engine = createTemplateEngine();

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
