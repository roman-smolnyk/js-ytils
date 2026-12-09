import { afterEach, describe, expect, it, vi } from "vitest";
import { assert, msToHhMmSs, randint, suppress } from "./ytils.js";

describe("ytils", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("asserts conditions with an optional message", () => {
    expect(() => assert(true)).not.toThrow();
    expect(() => assert(false)).toThrow("Assertion failed");
    expect(() => assert(false, "Missing value")).toThrow("Missing value");
  });

  it("formats milliseconds as HH:MM:SS", () => {
    expect(msToHhMmSs(3_661_000)).toBe("01:01:01");
  });

  it("returns an integer within the inclusive bounds", () => {
    vi.spyOn(Math, "random").mockReturnValue(0.999);

    expect(randint(2, 11)).toBe(11);
  });

  it("runs callbacks and suppresses thrown errors", () => {
    const callback = vi.fn();

    suppress(callback);
    expect(callback).toHaveBeenCalledOnce();
    expect(() =>
      suppress(() => {
        throw new Error("ignored");
      }),
    ).not.toThrow();
  });
});
