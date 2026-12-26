import { describe, it, expect } from "vitest";
import { engineStatus, sidebarPill, type EngineState } from "./engine-status";

const READY: EngineState = {
  initialized: true,
  isLoading: false,
  serverMode: false,
  serverStatus: "unknown",
  serverFallback: true,
  currentModel: "large-v3",
};

const say = (patch: Partial<EngineState>) => engineStatus({ ...READY, ...patch })?.key ?? null;

describe("engineStatus", () => {
  it("says nothing before the launch has tried to load a model, and when all is well", () => {
    expect(say({ initialized: false, currentModel: null })).toBeNull();
    expect(say({})).toBeNull();
    expect(say({ serverMode: true, serverStatus: "online" })).toBeNull();
  });

  it("explains the wait of the launch itself", () => {
    expect(say({ initialized: false, isLoading: true, currentModel: null })).toBe("loadingModel");
  });

  describe("in local mode", () => {
    it("names a missing model and a model on its way", () => {
      expect(say({ currentModel: null })).toBe("noModel");
      expect(say({ currentModel: null, isLoading: true })).toBe("loadingModel");
    });
  });

  describe("in server mode", () => {
    const server = { serverMode: true };

    it("puts a refused token before anything else", () => {
      expect(say({ ...server, serverStatus: "unauthorized", currentModel: null, isLoading: true })).toBe("tokenRefused");
    });

    it("says the server is unreachable when there is no fallback to run on", () => {
      expect(say({ ...server, serverStatus: "offline", serverFallback: false })).toBe("serverUnreachable");
    });

    it("says it is falling back when the local model is there", () => {
      expect(say({ ...server, serverStatus: "offline" })).toBe("fallingBack");
    });

    it("tells a server that answers with an error from one that does not answer", () => {
      expect(say({ ...server, serverStatus: "timeout", serverFallback: false })).toBe("serverUnreachable");
      expect(say({ ...server, serverStatus: "rate_limited", serverFallback: false })).toBe("serverFailing");
      expect(say({ ...server, serverStatus: "failing", currentModel: null })).toBe("serverFailing");
      expect(say({ ...server, serverStatus: "timeout" })).toBe("fallingBack");
    });

    it("keeps unreachable first when the fallback has no model either", () => {
      expect(say({ ...server, serverStatus: "offline", currentModel: null })).toBe("serverUnreachable");
      expect(say({ ...server, serverStatus: "offline", currentModel: null, isLoading: true })).toBe("serverUnreachable");
    });

    it("says the fallback has no model while the server is fine", () => {
      expect(say({ ...server, serverStatus: "online", currentModel: null })).toBe("noFallbackModel");
      expect(say({ ...server, serverStatus: "unknown", currentModel: null })).toBe("noFallbackModel");
    });

    it("lets a model on its way come before the missing one", () => {
      expect(say({ ...server, serverStatus: "online", currentModel: null, isLoading: true })).toBe("loadingModel");
    });

    it("has nothing to say about a model nobody needs", () => {
      expect(say({ ...server, serverStatus: "online", serverFallback: false, currentModel: null })).toBeNull();
    });

    it("carries the tone, and the pulse only while loading", () => {
      expect(engineStatus({ ...READY, ...server, serverStatus: "offline", currentModel: null })?.tone).toBe("bad");
      expect(engineStatus({ ...READY, ...server, serverStatus: "online", currentModel: null })?.tone).toBe("warn");
      expect(engineStatus({ ...READY, currentModel: null, isLoading: true })?.busy).toBe(true);
    });
  });
});

describe("sidebarPill", () => {
  const quiet = { syncFailed: false, updateReady: false };
  const pill = (patch: Partial<EngineState>, other = quiet) => sidebarPill({ ...READY, ...patch }, other);

  it("says nothing when all is well", () => {
    expect(pill({})).toBeNull();
  });

  it("opens the page that can mend what it names", () => {
    expect(pill({ currentModel: null })).toMatchObject({ key: "noModel", page: "engine" });
    expect(pill({}, { ...quiet, syncFailed: true })).toMatchObject({ key: "syncFailed", tone: "warn", page: "account" });
    expect(pill({}, { ...quiet, updateReady: true })).toMatchObject({ key: "updateReady", tone: "accent", page: "settings" });
  });

  it("puts the engine before a failed sync, and a failed sync before an update", () => {
    const both = { syncFailed: true, updateReady: true };
    expect(pill({ currentModel: null }, both)?.key).toBe("noModel");
    expect(pill({}, both)?.key).toBe("syncFailed");
  });
});
