import { describe, expect, it } from "vitest";
import { deleteDraftSchema, postIdSchema } from "./post";

const ID = "9a66c7a1-71b0-4e6c-bcc1-379a33f2b7bf";

describe("postIdSchema", () => {
  it("accepts a uuid", () => {
    expect(postIdSchema.safeParse(ID).success).toBe(true);
  });

  it("accepts a uuid in capitals, as Postgres does", () => {
    expect(postIdSchema.safeParse(ID.toUpperCase()).success).toBe(true);
  });

  it.each(["", "abc", `${ID}0`, ID.slice(1), ID.replaceAll("-", ""), `{${ID}}`, " " + ID])(
    "rejects %j",
    (value) => {
      expect(postIdSchema.safeParse(value).success).toBe(false);
    },
  );

  it.each([null, undefined, 42])("rejects %j, which is not text", (value) => {
    expect(postIdSchema.safeParse(value).success).toBe(false);
  });
});

describe("deleteDraftSchema", () => {
  it("reads the post's id", () => {
    expect(deleteDraftSchema.parse({ postId: ID })).toEqual({ postId: ID });
  });

  it("rejects a form without an id", () => {
    // What formData.get() returns for a missing field.
    expect(deleteDraftSchema.safeParse({ postId: null }).success).toBe(false);
  });

  it("drops fields it does not know", () => {
    expect(deleteDraftSchema.parse({ postId: ID, status: "published" })).toEqual({ postId: ID });
  });
});
