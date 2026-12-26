/** Why a server cannot be dictated through, its token aside. */
export type ServerTrouble = "offline" | "timeout" | "not_found" | "rate_limited" | "failing";

export type ServerStatus = "unknown" | "checking" | "online" | "unauthorized" | ServerTrouble;

/** What `test_server_connection` answers. */
export type ServerCheck = "ok" | "unauthorized" | "unreachable" | "timeout" | "not_found" | "rate_limited" | "failing";

export function statusFromCheck(check: ServerCheck): ServerStatus {
  switch (check) {
    case "ok":
      return "online";
    case "unauthorized":
    case "timeout":
    case "not_found":
    case "rate_limited":
    case "failing":
      return check;
    default:
      return "offline";
  }
}

const TROUBLES: ServerStatus[] = ["offline", "timeout", "not_found", "rate_limited", "failing"];

export function isServerTrouble(status: ServerStatus): status is ServerTrouble {
  return TROUBLES.includes(status);
}

/**
 * The server a URL names, the way the backend reads it (`normalize_base_url`): the full
 * transcription endpoint and a trailing `/v1` name the same server as the bare address.
 */
export function normalizeServerUrl(url: string): string {
  let base = url.trim().replace(/\/+$/, "");
  for (const suffix of ["/audio/transcriptions", "/v1"]) {
    if (base.toLowerCase().endsWith(suffix)) base = base.slice(0, -suffix.length).replace(/\/+$/, "");
  }
  return base.toLowerCase();
}

/** A Talk-Server announcing itself on the local network. */
export interface DiscoveredServer {
  id: string;
  name: string;
  url: string;
  version: string | null;
  model: string | null;
  pairing: boolean;
}

/** Why `pair_request` or `pair_confirm` refused. */
export type PairError = "not_supported" | "busy" | "wrong_code" | "expired" | "unreachable";

export interface PairRequest {
  request_id: string;
  expires_in: number;
}

export interface PairGrant {
  token: string;
  name: string;
}
