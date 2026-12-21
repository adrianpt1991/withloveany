import { describe, expect, it } from "vitest";
import { type RoleChange, roleChangeError } from "./user-rules";

const ANY = "11111111-1111-4111-8111-111111111111";
const ADRIAN = "22222222-2222-4222-8222-222222222222";
const READER = "33333333-3333-4333-8333-333333333333";

// Any, an admin, makes a reader an editor. Adrian is the admin of ADMIN_EMAILS.
const CHANGE: RoleChange = {
  actorId: ANY,
  adminIds: [ANY, ADRIAN],
  target: { id: READER, email: "reader@example.com" },
  newRole: "editor",
  adminEmails: ["adrian@example.com"],
};

describe("roleChangeError", () => {
  it("allows an admin to change another user's role", () => {
    expect(roleChangeError(CHANGE)).toBeNull();
  });

  it("allows promoting a user to admin, and demoting another admin", () => {
    expect(roleChangeError({ ...CHANGE, newRole: "admin" })).toBeNull();
    expect(
      roleChangeError({ ...CHANGE, adminIds: [ANY, ADRIAN, READER], newRole: "reader" }),
    ).toBeNull();
  });

  it("refuses an admin's own role, even to keep it", () => {
    for (const newRole of ["reader", "editor", "admin"] as const) {
      expect(
        roleChangeError({ ...CHANGE, target: { id: ANY, email: "any@example.com" }, newRole }),
      ).toBe("ownRole");
    }
  });

  it("refuses to change a user of ADMIN_EMAILS, whatever the case of their email", () => {
    expect(
      roleChangeError({
        ...CHANGE,
        target: { id: ADRIAN, email: "Adrian@Example.com" },
        newRole: "reader",
      }),
    ).toBe("configuredAdmin");
  });

  it("refuses the second of two admins demoting each other: no admin would be left", () => {
    // Any demoted the reader-turned-admin first; now that user, no longer an
    // admin, tries to demote Any, the only admin left.
    expect(
      roleChangeError({
        ...CHANGE,
        actorId: READER,
        adminIds: [ANY],
        target: { id: ANY, email: "any@example.com" },
        newRole: "editor",
      }),
    ).toBe("lastAdmin");
  });

  it("refuses a change from an admin who was demoted meanwhile", () => {
    expect(
      roleChangeError({
        ...CHANGE,
        actorId: READER,
        adminIds: [ANY],
        target: { id: ADRIAN, email: "someone@example.com" },
      }),
    ).toBe("notAllowed");
  });
});
