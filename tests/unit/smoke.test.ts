import { describe, it, expect } from "vitest";

describe("bootstrap smoke test", () => {
  it("runs vitest cleanly", () => {
    expect("TEAM BIRYANI".toUpperCase()).toBe("TEAM BIRYANI");
    expect(1 + 1).toBe(2);
  });
});
