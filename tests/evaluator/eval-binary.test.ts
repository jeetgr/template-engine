import { describe, expect, it } from "vitest";

import { createTemplateEngine } from "../../src";

describe("evaluator: binary operations", () => {
  const engine = createTemplateEngine();

  it("handles arithmetic operations", () => {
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
    expect(engine.render("{{ true && false }}")).toBe("false");
    expect(engine.render("{{ true || false }}")).toBe("true");
    expect(engine.render("{{ !true }}")).toBe("false");
  });

  it("handles comparisons", () => {
    expect(engine.render("{{ 5 > 3 }}")).toBe("true");
    expect(engine.render("{{ 5 < 3 }}")).toBe("false");
    expect(engine.render("{{ 5 >= 5 }}")).toBe("true");
    expect(engine.render("{{ 5 <= 4 }}")).toBe("false");
    expect(engine.render("{{ 5 == 5 }}")).toBe("true");
    expect(engine.render("{{ 5 != 5 }}")).toBe("false");
  });

  it("handles string concatenation", () => {
    expect(engine.render("{{ 'Hello ' + 'World' }}")).toBe("Hello World");
  });
});
