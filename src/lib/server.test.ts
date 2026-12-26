import { describe, it, expect } from "vitest";
import { isServerTrouble, statusFromCheck } from "./server";

describe("statusFromCheck", () => {
  it("shows a server that answered as connected", () => {
    expect(statusFromCheck("ok")).toBe("online");
  });

  it("keeps a refused token apart from a server that does not answer", () => {
    expect(statusFromCheck("unauthorized")).toBe("unauthorized");
    expect(statusFromCheck("unreachable")).toBe("offline");
  });

  it("keeps each reason a server cannot be used", () => {
    for (const reason of ["timeout", "not_found", "rate_limited", "failing"] as const) {
      expect(statusFromCheck(reason)).toBe(reason);
      expect(isServerTrouble(reason)).toBe(true);
    }
    expect(isServerTrouble("online")).toBe(false);
    expect(isServerTrouble("unauthorized")).toBe(false);
  });
});
