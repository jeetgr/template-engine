import * as fs from "node:fs/promises";
import * as os from "node:os";
import * as path from "node:path";

import { describe, expect, it, beforeEach, afterEach } from "vitest";

import { createTemplateEngine } from "../../src";

describe("integration: TemplateEngine", () => {
  let tempDir: string;
  let engine: ReturnType<typeof createTemplateEngine>;

  beforeEach(async () => {
    tempDir = await fs.mkdtemp(
      path.join(os.tmpdir(), "template-engine-integration-"),
    );
    engine = createTemplateEngine({ baseDir: tempDir });
  });

  afterEach(async () => {
    await fs.rm(tempDir, { recursive: true, force: true });
  });

  it("renders a complex page with includes, loops, and filters", async () => {
    await fs.writeFile(
      path.join(tempDir, "item.html"),
      "<li>{{ loop.index }}: {{ val | upper }}</li>",
    );
    await fs.writeFile(
      path.join(tempDir, "list.html"),
      "<ul>{% for val in items %}{% include 'item.html' %}{% endfor %}</ul>",
    );

    const result = await engine.renderFile("list.html", {
      items: ["apple", "banana"],
    });

    expect(result).toBe("<ul><li>1: APPLE</li><li>2: BANANA</li></ul>");
  });

  it("respects globals", () => {
    const engineWithGlobals = createTemplateEngine({
      globals: { siteTitle: "My Site" },
    });
    expect(engineWithGlobals.render("{{ siteTitle }}")).toBe("My Site");
  });

  it("handles complex expressions in loops", () => {
    const template =
      "{% for i in [1, 2, 3] %}{{ i * 2 }}{% if not loop.last %}, {% endif %}{% endfor %}";
    expect(engine.render(template)).toBe("2, 4, 6");
  });
});
