import { describe, expect, it } from "vitest";
import { checkAccess, hasRole, isAdminEmail, toRole } from "./roles";

describe("toRole", () => {
  it("keeps the three known roles", () => {
    expect(toRole("reader")).toBe("reader");
    expect(toRole("editor")).toBe("editor");
    expect(toRole("admin")).toBe("admin");
  });

  it("gives the least access to anything else", () => {
    expect(toRole(null)).toBe("reader");
    expect(toRole(undefined)).toBe("reader");
    expect(toRole("")).toBe("reader");
    expect(toRole("Admin")).toBe("reader");
    expect(toRole("superadmin")).toBe("reader");
    expect(toRole("editor,admin")).toBe("reader");
  });
});

describe("hasRole", () => {
  it("lets each role reach its own level and the levels below", () => {
    expect(hasRole("reader", "reader")).toBe(true);
    expect(hasRole("editor", "reader")).toBe(true);
    expect(hasRole("editor", "editor")).toBe(true);
    expect(hasRole("admin", "reader")).toBe(true);
    expect(hasRole("admin", "editor")).toBe(true);
    expect(hasRole("admin", "admin")).toBe(true);
  });

  it("stops each role below the levels above it", () => {
    expect(hasRole("reader", "editor")).toBe(false);
    expect(hasRole("reader", "admin")).toBe(false);
    expect(hasRole("editor", "admin")).toBe(false);
  });
});

describe("checkAccess", () => {
  it("sends a visitor without a session to sign in, whatever the page", () => {
    expect(checkAccess(null, "reader")).toBe("sign-in");
    expect(checkAccess(null, "editor")).toBe("sign-in");
    expect(checkAccess(null, "admin")).toBe("sign-in");
  });

  it("lets in the account page any signed-in user", () => {
    expect(checkAccess("reader", "reader")).toBe("allowed");
    expect(checkAccess("editor", "reader")).toBe("allowed");
    expect(checkAccess("admin", "reader")).toBe("allowed");
  });

  it("lets editors and admins into the studio, and hides it from readers", () => {
    expect(checkAccess("reader", "editor")).toBe("not-found");
    expect(checkAccess("editor", "editor")).toBe("allowed");
    expect(checkAccess("admin", "editor")).toBe("allowed");
  });

  it("keeps admin pages for admins", () => {
    expect(checkAccess("reader", "admin")).toBe("not-found");
    expect(checkAccess("editor", "admin")).toBe("not-found");
    expect(checkAccess("admin", "admin")).toBe("allowed");
  });
});

describe("isAdminEmail", () => {
  const adminEmails = ["any@example.com", "adrian@example.com"];

  it("finds a listed email, whatever its case or spaces", () => {
    expect(isAdminEmail("any@example.com", adminEmails)).toBe(true);
    expect(isAdminEmail("Any@Example.COM", adminEmails)).toBe(true);
    expect(isAdminEmail("  adrian@example.com ", adminEmails)).toBe(true);
  });

  it("rejects an email that is not listed", () => {
    expect(isAdminEmail("reader@example.com", adminEmails)).toBe(false);
    expect(isAdminEmail("any@example.com.evil", adminEmails)).toBe(false);
    expect(isAdminEmail("", adminEmails)).toBe(false);
  });

  it("finds nothing in an empty list", () => {
    expect(isAdminEmail("any@example.com", [])).toBe(false);
  });
});
