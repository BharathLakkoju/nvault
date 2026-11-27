import { stripAnsi } from "./table";

describe("stripAnsi", () => {
  it("removes simple color codes for width math", () => {
    expect(stripAnsi("\x1b[1mhello\x1b[0m")).toBe("hello");
  });
});