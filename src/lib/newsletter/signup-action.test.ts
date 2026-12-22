import { beforeEach, describe, expect, it, vi } from "vitest";
import { signUpForNewsletter } from "./signup-action";

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({
  headers: async () => new Headers({ "x-real-ip": "203.0.113.7" }),
}));

// The whole sign-up, from the form to the two services, with fetch replaced:
// no test calls the real ones, and a request nobody expects fails.
const TURNSTILE = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
const BUTTONDOWN = "https://api.buttondown.com/v1/subscribers";
const EMAIL = "reader@example.com";

type Answer = () => Response | Promise<Response>;

const PERSON: Answer = () => Response.json({ success: true });
const BOT: Answer = () =>
  Response.json({ success: false, "error-codes": ["invalid-input-response"] });
const CREATED: Answer = () => Response.json({}, { status: 201 });

function mockServices({ turnstile, buttondown }: { turnstile?: Answer; buttondown?: Answer[] }) {
  const requests: { url: string; body: unknown }[] = [];
  const buttondownAnswers = [...(buttondown ?? [])];

  vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
    requests.push({ url, body: init.body ? JSON.parse(String(init.body)) : undefined });
    const answer = url === TURNSTILE ? turnstile : buttondownAnswers.shift();
    if (!answer || !(url === TURNSTILE || url.startsWith(BUTTONDOWN))) {
      throw new Error("Unexpected request.");
    }
    return answer();
  });

  return requests;
}

function form(fields: Record<string, string> = {}) {
  const formData = new FormData();
  const values = { email: EMAIL, locale: "en", "cf-turnstile-response": "fake-token", ...fields };
  for (const [name, value] of Object.entries(values)) {
    formData.set(name, value);
  }
  return formData;
}

beforeEach(() => {
  vi.unstubAllGlobals();
  vi.stubEnv("VERCEL_ENV", undefined);
  vi.stubEnv("BUTTONDOWN_API_KEY", "fake-buttondown-key");
  vi.stubEnv("TURNSTILE_SECRET_KEY", "fake-turnstile-secret");
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("signUpForNewsletter", () => {
  it("signs up a new address, after checking that it comes from a person", async () => {
    const requests = mockServices({ turnstile: PERSON, buttondown: [CREATED] });

    expect(await signUpForNewsletter(null, form())).toEqual({ status: "success" });
    expect(requests.map(({ url }) => url)).toEqual([TURNSTILE, BUTTONDOWN]);
    expect(requests[1].body).toEqual({
      email_address: EMAIL,
      metadata: { locale: "en" },
      ip_address: "203.0.113.7",
    });
  });

  it("answers a repeated address exactly as a new one", async () => {
    mockServices({ turnstile: PERSON, buttondown: [CREATED] });
    const newAddress = await signUpForNewsletter(null, form());

    mockServices({
      turnstile: PERSON,
      buttondown: [
        () => Response.json({ code: "email_already_exists" }, { status: 400 }),
        () => Response.json({ code: "subscriber_type_invalid" }, { status: 400 }),
        () => new Response(null, { status: 200 }),
      ],
    });
    const repeatedAddress = await signUpForNewsletter(null, form());

    expect(repeatedAddress).toEqual(newAddress);
  });

  it("calls nobody when the address is not valid, and keeps it in the field", async () => {
    const requests = mockServices({});

    expect(await signUpForNewsletter(null, form({ email: "reader@" }))).toEqual({
      status: "error",
      error: "emailInvalid",
      email: "reader@",
    });
    expect(requests).toEqual([]);
  });

  it("calls nobody when the trap is filled in, and says that all went well", async () => {
    const requests = mockServices({});

    expect(await signUpForNewsletter(null, form({ website: "https://spam.example" }))).toEqual({
      status: "success",
    });
    expect(requests).toEqual([]);
  });

  it("does not reach Buttondown when Turnstile rejects the token", async () => {
    const requests = mockServices({ turnstile: BOT });

    expect(await signUpForNewsletter(null, form())).toEqual({
      status: "error",
      error: "verification",
      email: EMAIL,
    });
    expect(requests.map(({ url }) => url)).toEqual([TURNSTILE]);
  });

  it("does not reach Buttondown when Turnstile is down", async () => {
    const requests = mockServices({ turnstile: () => new Response("", { status: 503 }) });

    expect(await signUpForNewsletter(null, form())).toMatchObject({ error: "unavailable" });
    expect(requests).toHaveLength(1);
  });

  it.each([
    { error: "emailInvalid", status: 400, code: "email_invalid" },
    { error: "rejected", status: 400, code: "email_blocked" },
    { error: "rateLimited", status: 429, code: "rate_limited" },
    { error: "closed", status: 400, code: "newsletter_not_accepting_subscribers" },
    { error: "unavailable", status: 500, code: "server_error" },
  ])("shows $error when Buttondown answers $status $code", async ({ error, status, code }) => {
    mockServices({
      turnstile: PERSON,
      buttondown: [() => Response.json({ code }, { status })],
    });

    expect(await signUpForNewsletter(null, form())).toEqual({
      status: "error",
      error,
      email: EMAIL,
    });
  });
});
