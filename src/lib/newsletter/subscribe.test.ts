import { beforeEach, describe, expect, it, vi } from "vitest";
import { subscribe, type SubscribeResult } from "./subscribe";

// The package throws outside React's server build, which Vitest does not use.
vi.mock("server-only", () => ({}));

const EMAIL = "reader+letters@example.com";
const API_KEY = "fake-buttondown-key";
const SUBSCRIPTION = { email: EMAIL, locale: "es", ipAddress: "203.0.113.7" } as const;

const CREATE = "POST /v1/subscribers";
const UPDATE = "PATCH /v1/subscribers/reader%2Bletters%40example.com";
const REMIND = "POST /v1/subscribers/reader%2Bletters%40example.com/send-reminder";

const ALREADY_EXISTS = () => Response.json({ code: "email_already_exists" }, { status: 400 });
const NOT_UNSUBSCRIBED = () => Response.json({ code: "subscriber_type_invalid" }, { status: 400 });

// Replaces fetch, so that no test reaches Buttondown: each request gets the
// answer listed for its method and path, and any other request fails.
function mockButtondown(answers: Record<string, () => Response | Promise<Response>>) {
  const requests: { name: string; headers: Headers; body: unknown }[] = [];

  vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
    const { origin, pathname } = new URL(url);
    expect(origin).toBe("https://api.buttondown.com");

    const name = `${init.method} ${pathname}`;
    requests.push({
      name,
      headers: new Headers(init.headers),
      body: init.body === undefined ? undefined : JSON.parse(String(init.body)),
    });
    const answer = answers[name];
    if (!answer) {
      throw new Error(`Unexpected request: ${name}`);
    }
    return answer();
  });

  return requests;
}

// Everything the code under test logs, as one text.
function spyOnLogs() {
  const spies = (["log", "info", "warn", "error"] as const).map((method) =>
    vi.spyOn(console, method).mockImplementation(() => {}),
  );
  return () => JSON.stringify(spies.flatMap((spy) => spy.mock.calls));
}

let logs: () => string;

beforeEach(() => {
  vi.unstubAllGlobals();
  vi.stubEnv("VERCEL_ENV", undefined);
  vi.stubEnv("BUTTONDOWN_API_KEY", API_KEY);
  logs = spyOnLogs();
});

describe("subscribe", () => {
  it("creates a subscriber who still has to confirm", async () => {
    const requests = mockButtondown({ [CREATE]: () => Response.json({}, { status: 201 }) });

    expect(await subscribe(SUBSCRIPTION)).toBe("pendingConfirmation");

    expect(requests).toHaveLength(1);
    // No `type`: Buttondown then asks for the confirmation.
    expect(requests[0].body).toEqual({
      email_address: EMAIL,
      metadata: { locale: "es" },
      ip_address: "203.0.113.7",
    });
    expect(requests[0].headers.get("Authorization")).toBe(`Token ${API_KEY}`);
    // Its "add" value could subscribe someone again without asking.
    expect(requests[0].headers.has("X-Buttondown-Collision-Behavior")).toBe(false);
  });

  it("leaves the IP address out when there is none", async () => {
    const requests = mockButtondown({ [CREATE]: () => Response.json({}, { status: 201 }) });

    await subscribe({ ...SUBSCRIPTION, ipAddress: undefined });

    expect(requests[0].body).not.toHaveProperty("ip_address");
  });

  describe("when the plan does not include metadata", () => {
    const FEATURE_DISABLED = () => Response.json({ code: "feature_disabled" }, { status: 403 });

    // Refuses the first request, the one with the metadata, and answers the
    // second.
    function refuseMetadata(second: () => Response) {
      const answers = [FEATURE_DISABLED, second];
      return () => answers.shift()!();
    }

    it("signs up without the language", async () => {
      const requests = mockButtondown({
        [CREATE]: refuseMetadata(() => Response.json({}, { status: 201 })),
      });

      expect(await subscribe(SUBSCRIPTION)).toBe("pendingConfirmation");
      expect(requests.map(({ body }) => body)).toEqual([
        { email_address: EMAIL, ip_address: "203.0.113.7", metadata: { locale: "es" } },
        // Still without a `type`: the confirmation is not skipped.
        { email_address: EMAIL, ip_address: "203.0.113.7" },
      ]);
      expect(logs()).toContain("without the language");
      expect(logs()).not.toContain(EMAIL);
    });

    it("still recognizes an address that is already on the list", async () => {
      const requests = mockButtondown({
        [CREATE]: refuseMetadata(ALREADY_EXISTS),
        [UPDATE]: () => Response.json({}),
      });

      expect(await subscribe(SUBSCRIPTION)).toBe("pendingConfirmation");
      expect(requests.map(({ name }) => name)).toEqual([CREATE, CREATE, UPDATE]);
    });

    it("tries only once more", async () => {
      const requests = mockButtondown({ [CREATE]: FEATURE_DISABLED });

      expect(await subscribe(SUBSCRIPTION)).toBe("unavailable");
      expect(requests).toHaveLength(2);
    });
  });

  it("does not repeat a sign-up refused for another reason", async () => {
    const requests = mockButtondown({
      [CREATE]: () => Response.json({ detail: "Not allowed" }, { status: 403 }),
    });

    expect(await subscribe(SUBSCRIPTION)).toBe("unavailable");
    expect(requests).toHaveLength(1);
  });

  it("asks someone who unsubscribed to confirm again", async () => {
    const requests = mockButtondown({
      [CREATE]: ALREADY_EXISTS,
      [UPDATE]: () => Response.json({}),
    });

    expect(await subscribe(SUBSCRIPTION)).toBe("pendingConfirmation");
    expect(requests.map(({ name }) => name)).toEqual([CREATE, UPDATE]);
    expect(requests[1].body).toEqual({ type: "unactivated" });
  });

  it.each([
    { reminder: "sent", answer: () => new Response(null, { status: 200 }) },
    { reminder: "refused", answer: () => Response.json({}, { status: 403 }) },
    { reminder: "not answered", answer: () => Promise.reject(new TypeError("fetch failed")) },
  ])("sends a reminder to anyone else on the list ($reminder)", async ({ answer }) => {
    const requests = mockButtondown({
      [CREATE]: ALREADY_EXISTS,
      [UPDATE]: NOT_UNSUBSCRIBED,
      [REMIND]: answer,
    });

    expect(await subscribe(SUBSCRIPTION)).toBe("alreadySubscribed");
    expect(requests.map(({ name }) => name)).toEqual([CREATE, UPDATE, REMIND]);
  });

  it("does not promise an email when the second request fails", async () => {
    mockButtondown({
      [CREATE]: ALREADY_EXISTS,
      [UPDATE]: () => new Response("Bad gateway", { status: 502 }),
    });

    expect(await subscribe(SUBSCRIPTION)).toBe("unavailable");
  });

  it.each<{ status: number; body: unknown; result: SubscribeResult }>([
    { status: 400, body: { code: "email_invalid" }, result: "invalidEmail" },
    {
      status: 422,
      body: { detail: [{ loc: ["body", "payload", "email_address"] }] },
      result: "invalidEmail",
    },
    {
      status: 422,
      body: { detail: [{ loc: ["body", "payload", "metadata"] }] },
      result: "unavailable",
    },
    { status: 400, body: { code: "email_blocked" }, result: "rejected" },
    { status: 400, body: { code: "ip_address_spammy" }, result: "rejected" },
    { status: 400, body: { code: "subscriber_blocked" }, result: "rejected" },
    { status: 429, body: { detail: "Slow down" }, result: "rateLimited" },
    { status: 400, body: { code: "rate_limited" }, result: "rateLimited" },
    // The daily limit: a 400 that points to the imports endpoint.
    { status: 400, body: { detail: "Use POST /v1/imports instead." }, result: "rateLimited" },
    { status: 400, body: { code: "newsletter_not_accepting_subscribers" }, result: "closed" },
    { status: 401, body: { detail: "Invalid token" }, result: "unavailable" },
    { status: 403, body: { detail: "Not allowed" }, result: "unavailable" },
    { status: 400, body: { code: "something_new" }, result: "unavailable" },
    { status: 500, body: "<html>", result: "unavailable" },
  ])("reads a $status with $body as $result", async ({ status, body, result }) => {
    mockButtondown({ [CREATE]: () => Response.json(body, { status }) });

    expect(await subscribe(SUBSCRIPTION)).toBe(result);
  });

  it("is unavailable when Buttondown's error is not JSON", async () => {
    mockButtondown({ [CREATE]: () => new Response("<html>", { status: 503 }) });

    expect(await subscribe(SUBSCRIPTION)).toBe("unavailable");
  });

  it("is unavailable when Buttondown cannot be reached", async () => {
    mockButtondown({ [CREATE]: () => Promise.reject(new TypeError("fetch failed")) });

    expect(await subscribe(SUBSCRIPTION)).toBe("unavailable");
  });

  it("gives up when Buttondown takes too long", async () => {
    // The time is up from the start, instead of waiting eight seconds.
    const timeout = vi
      .spyOn(AbortSignal, "timeout")
      .mockReturnValue(AbortSignal.abort(new DOMException("Timed out", "TimeoutError")));
    vi.stubGlobal("fetch", async (_url: string, init: RequestInit) => {
      init.signal?.throwIfAborted();
      throw new Error("The request had no time limit.");
    });

    expect(await subscribe(SUBSCRIPTION)).toBe("unavailable");
    expect(timeout).toHaveBeenCalledWith(8000);
    expect(logs()).toContain("TimeoutError");
  });

  it("never logs the address, the IP or the key", async () => {
    // Errors that repeat the address, as Buttondown's texts can.
    const detail = `${EMAIL} is already subscribed`;
    mockButtondown({
      [CREATE]: () => Response.json({ code: "email_already_exists", detail }, { status: 400 }),
      [UPDATE]: () => Response.json({ code: "subscriber_type_invalid", detail }, { status: 400 }),
      [REMIND]: () => Promise.reject(new TypeError(`Could not reach ${EMAIL}`)),
    });

    await subscribe(SUBSCRIPTION);

    expect(logs()).toContain("email_already_exists");
    expect(logs()).not.toMatch(/reader|example\.com|203\.0\.113\.7/);
    expect(logs()).not.toContain(API_KEY);
  });

  it("is simulated without an API key, and says so without the address", async () => {
    vi.stubEnv("BUTTONDOWN_API_KEY", "");
    const requests = mockButtondown({});

    expect(await subscribe(SUBSCRIPTION)).toBe("pendingConfirmation");
    expect(requests).toEqual([]);
    expect(logs()).toContain("simulated");
    expect(logs()).not.toContain(EMAIL);
  });
});
