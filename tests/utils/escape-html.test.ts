import { describe, expect, test } from "vitest";

import { escapeHtml } from "../../src/utils/escape-html";

describe("utils: escapeHtml", () => {
  test("escapes special characters", () => {
    expect(escapeHtml("& < > \" '")).toBe("&amp; &lt; &gt; &quot; &#39;");
  });

  test("returns original string if no special characters", () => {
    expect(escapeHtml("hello world")).toBe("hello world");
  });

  test("escapes multiple occurrences", () => {
    expect(escapeHtml("<b>\"hello\" & 'world'</b>")).toBe(
      "&lt;b&gt;&quot;hello&quot; &amp; &#39;world&#39;&lt;/b&gt;",
    );
  });
});
