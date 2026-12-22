import { beforeEach, describe, expect, it, vi } from "vitest";
import { verifyTurnstileToken } from "./turnstile";

vi.mock("server-only", () => ({}));

const TOKEN = "fake-token";
const SECRET = "fake-turnstile-secret";

function mockTurnstile(answer: () => Response | Promise<Response>) {
  const fetchMock = vi.fn<(url: string, init: RequestInit) => Promise<Response>>(async () =>
    answer(),
  );
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

beforeEach(() => {
  vi.unstubAllGlobals();
  vi.stubEnv("VERCEL_ENV", undefined);
  vi.stubEnv("TURNSTILE_SECRET_KEY", SECRET);
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("verifyTurnstileToken", () => {
  it("accepts a token that Cloudflare confirms", async () => {
    const fetchMock = mockTurnstile(() => Response.json({ success: true, "error-codes": [] }));

    expect(await verifyTurnstileToken(TOKEN)).toBe("valid");

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("https://challenges.cloudflare.com/turnstile/v0/siteverify");
    expect(JSON.parse(String(init.body))).toEqual({ secret: SECRET, response: TOKEN });
  });

  it.each(["missing-input-response", "invalid-input-response", "timeout-or-duplicate"])(
    "rejects a token with %s",
    async (code) => {
      mockTurnstile(() => Response.json({ success: false, "error-codes": [code] }));

      expect(await verifyTurnstileToken(TOKEN)).toBe("invalid");
    },
  );

  it("does not blame the visitor for a wrong secret key", async () => {
    mockTurnstile(() => Response.json({ success: false, "error-codes": ["invalid-input-secret"] }));

    expect(await verifyTurnstileToken(TOKEN)).toBe("unavailable");
  });

  it.each([
    { failure: "is down", answer: () => new Response("<html>", { status: 503 }) },
    { failure: "cannot be reached", answer: () => Promise.reject(new TypeError("fetch failed")) },
  ])("lets nobody through when Cloudflare $failure", async ({ answer }) => {
    mockTurnstile(answer);

    expect(await verifyTurnstileToken(TOKEN)).toBe("unavailable");
  });
});
