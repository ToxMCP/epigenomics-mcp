import { describe, expect, it } from "vitest";
import { applicationResults } from "../../scripts/check_protocol_compatibility.mjs";

const serverInfo = { name: "test", version: "1.0.0" };
const resource = "epimcp://example";

function modern(clientSDK: string) {
  return {
    clientSDK,
    protocol: "2026-07-28",
    serverInfo,
    results: {
      [resource]: {
        contents: [],
        _meta: { "io.modelcontextprotocol/serverInfo": serverInfo },
        ttlMs: 0,
        cacheScope: "private",
      },
    },
  };
}

describe("SDK compatibility reports", () => {
  it.each(["2.2.0", "2.3.0", "2.4.0"])("checks the modern envelope for SDK %s", (version) => {
    const report = modern(version);
    expect(applicationResults(report)).toEqual({ [resource]: { contents: [] } });
    report.results[resource].cacheScope = "public";
    expect(() => applicationResults(report)).toThrow();
  });

  it("preserves legacy payloads and rejects unknown clients", () => {
    const report = { clientSDK: "1.32.2", results: { [resource]: { contents: [] } } };
    expect(applicationResults(report)).toEqual(report.results);
    expect(() => applicationResults({ ...report, clientSDK: "3.0.0" })).toThrow();
  });
});
