import { afterEach, describe, expect, it, vi } from "vitest";
import { POST, scrubDetail } from "@/app/api/app/diagnostics/route";

const URL_ = "https://www.celestialatlas.app/api/app/diagnostics";
const post = (body: unknown, origin = "https://www.celestialatlas.app") =>
  POST(
    new Request(URL_, {
      method: "POST",
      headers: { "content-type": "application/json", origin },
      body: typeof body === "string" ? body : JSON.stringify(body),
    }),
  );

afterEach(() => vi.restoreAllMocks());

describe("POST /api/app/diagnostics", () => {
  it("logs a sign-in problem without personal data", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const res = await post({
      event: "google_sign_in",
      stage: "native",
      code: "NO_ACCOUNT",
      type: "android.credentials.GetCredentialException.TYPE_NO_CREDENTIAL",
      detail:
        "No credentials for someone@example.com, token eyJhbGciOiJIUzI1NiJ9.abc.def",
      fallback: true,
      nativeVersion: "1.2 (6)",
    });
    expect(res.status).toBe(204);
    expect(res.headers.get("cache-control")).toContain("no-store");
    const line = String(warn.mock.calls[0][1]);
    expect(line).toContain("TYPE_NO_CREDENTIAL");
    expect(line).not.toContain("someone@example.com");
    expect(line).not.toContain("eyJhbGci");
  });

  it("rejects other origins, unknown fields and oversized bodies", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const ok = { event: "google_sign_in", stage: "native", code: "FAILED" };
    expect((await post(ok, "https://evil.example")).status).toBe(403);
    expect((await post({ ...ok, email: "a@b.co" })).status).toBe(400);
    expect((await post({ ...ok, code: "SOMETHING" })).status).toBe(400);
    expect((await post({ ...ok, detail: "x".repeat(3000) })).status).toBe(400);
    expect((await post("not json")).status).toBe(400);
    expect(warn).not.toHaveBeenCalled();
  });

  it("scrubs emails, tokens and line breaks", () => {
    expect(scrubDetail("a@b.com\nfailed")).toBe("[email] failed");
  });

  it("records what the app's web view offers for sharing, and nothing else", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const share = {
      event: "badge_share",
      webShare: true,
      canShareFiles: true,
      plugin: false,
      route: "web_share",
      nativeVersion: "1.2 (5)",
    };
    expect((await post(share)).status).toBe(204);
    expect(String(warn.mock.calls[0][1])).toContain('"route":"web_share"');
    expect(
      (await post({ ...share, card: "data:image/png;base64,AAAA" })).status,
    ).toBe(400);
    expect((await post({ ...share, route: "email" })).status).toBe(400);
  });
});
