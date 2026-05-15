import * as fs from "node:fs/promises";
import * as os from "node:os";
import * as path from "node:path";

import { describe, expect, it, beforeEach, afterEach } from "vitest";

import { createTemplateEngine } from "../../src";

describe("evaluator: includes", () => {
  let tempDir: string;
  let engine: ReturnType<typeof createTemplateEngine>;

  beforeEach(async () => {
    tempDir = await fs.mkdtemp(
      path.join(os.tmpdir(), "template-engine-tests-"),
    );
    engine = createTemplateEngine({ baseDir: tempDir });
  });

  afterEach(async () => {
    await fs.rm(tempDir, { recursive: true, force: true });
  });

  it("includes a simple file", async () => {
    await fs.writeFile(path.join(tempDir, "header.html"), "Hello {{ name }}");
    await fs.writeFile(
      path.join(tempDir, "main.html"),
      "{% include 'header.html' %}!",
    );

    const result = await engine.renderFile("main.html", { name: "John" });
    expect(result).toBe("Hello John!");
  });

  it("handles nested includes", async () => {
    await fs.writeFile(path.join(tempDir, "a.html"), "{% include 'b.html' %}");
    await fs.writeFile(path.join(tempDir, "b.html"), "B");
    const result = await engine.renderFile("a.html");
    expect(result).toBe("B");
  });

  it("throws CircularIncludeError", async () => {
    await fs.writeFile(path.join(tempDir, "a.html"), "{% include 'b.html' %}");
    await fs.writeFile(path.join(tempDir, "b.html"), "{% include 'a.html' %}");

    await expect(engine.renderFile("a.html")).rejects.toThrow(
      "Circular include detected",
    );
  });

  it("throws IncludeError for missing file", async () => {
    await expect(engine.renderFile("missing.html")).rejects.toThrow(
      "Failed to include",
    );
  });
});
