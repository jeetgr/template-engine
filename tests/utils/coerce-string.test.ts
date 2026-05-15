import { describe, expect, test } from "vitest";

import { coerceToString } from "../../src/utils/coerce-string";

describe("utils: coerceToString", () => {
  test("coerces null to 'null' and undefined to empty string", () => {
    expect(coerceToString(null)).toBe("null");
    expect(coerceToString(undefined)).toBe("");
  });

  test("returns string as is", () => {
    expect(coerceToString("hello")).toBe("hello");
  });

  test("coerces numbers and booleans", () => {
    expect(coerceToString(42)).toBe("42");
    expect(coerceToString(true)).toBe("true");
    expect(coerceToString(false)).toBe("false");
  });

  test("coerces arrays to comma-separated strings", () => {
    expect(coerceToString([1, 2, 3])).toBe("1,2,3");
    expect(coerceToString(["a", "b", "c"])).toBe("a,b,c");
  });

  test("handles nested arrays", () => {
    expect(coerceToString([1, [2, 3], 4])).toBe("1,2,3,4");
  });
});
