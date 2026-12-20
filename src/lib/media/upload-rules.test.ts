import { describe, expect, it } from "vitest";
import {
  blobStoreHostname,
  fitWithin,
  isImageType,
  isOwnBlobUrl,
  UPLOAD_PATHNAME_PATTERN,
  uploadPathname,
} from "./upload-rules";

describe("isImageType", () => {
  it.each(["image/jpeg", "image/png", "image/webp"])("accepts %s", (type) => {
    expect(isImageType(type)).toBe(true);
  });

  it.each(["image/gif", "image/heic", "image/svg+xml", "application/pdf", ""])(
    "rejects %j",
    (type) => {
      expect(isImageType(type)).toBe(false);
    },
  );
});

describe("fitWithin", () => {
  it("shrinks the longest side to the maximum, keeping the proportions", () => {
    expect(fitWithin(4800, 3200, 2400)).toEqual({ width: 2400, height: 1600 });
    expect(fitWithin(3000, 4000, 2400)).toEqual({ width: 1800, height: 2400 });
  });

  it("never enlarges a smaller image", () => {
    expect(fitWithin(800, 600, 2400)).toEqual({ width: 800, height: 600 });
    expect(fitWithin(2400, 2400, 2400)).toEqual({ width: 2400, height: 2400 });
  });

  it("keeps at least one pixel on each side", () => {
    expect(fitWithin(10000, 1, 2400)).toEqual({ width: 2400, height: 1 });
  });
});

describe("uploadPathname", () => {
  it("builds a lowercase name without accents, with the new format's extension", () => {
    expect(uploadPathname("Mesa de Otoño (2).JPG", "image/webp")).toBe(
      "media/mesa-de-otono-2.webp",
    );
    expect(uploadPathname("IMG_2041.png", "image/jpeg")).toBe("media/img-2041.jpg");
  });

  it("uses image when nothing of the name is usable", () => {
    expect(uploadPathname("🍂🍂.jpeg", "image/webp")).toBe("media/image.webp");
    expect(uploadPathname(".webp", "image/webp")).toBe("media/image.webp");
  });

  it("cuts long names to 60 characters, without a hyphen at the end", () => {
    const pathname = uploadPathname(`${"a".repeat(59)} b c d.jpg`, "image/webp");
    expect(pathname).toBe(`media/${"a".repeat(59)}.webp`);
  });

  it("always matches the pattern the upload route accepts", () => {
    for (const name of ["Mesa de Otoño (2).JPG", "--a--b--.png", "x", "Ünïcödé.webp"]) {
      expect(uploadPathname(name, "image/webp")).toMatch(UPLOAD_PATHNAME_PATTERN);
    }
  });
});

describe("blobStoreHostname", () => {
  it("reads the store ID from a read-write token, in lowercase", () => {
    expect(blobStoreHostname("vercel_blob_rw_AbC123xyz_secretPart")).toBe(
      "abc123xyz.public.blob.vercel-storage.com",
    );
  });

  it("rejects a token without a store ID, without repeating it", () => {
    expect(() => blobStoreHostname("not-a-token")).toThrow(
      "The Vercel Blob token does not contain a store ID.",
    );
  });
});

describe("isOwnBlobUrl", () => {
  const HOST = "abc123xyz.public.blob.vercel-storage.com";
  const BLOB_URL = `https://${HOST}/media/autumn-table-x8Kq2LmT0p.webp`;

  it("accepts an uploaded file in the media folder of the store", () => {
    expect(isOwnBlobUrl(BLOB_URL, HOST)).toBe(true);
  });

  it.each([
    ["another store", BLOB_URL.replace("abc123xyz", "other456")],
    ["another site", "https://example.com/media/autumn-table.webp"],
    ["http", BLOB_URL.replace("https:", "http:")],
    ["a port", BLOB_URL.replace(HOST, `${HOST}:8443`)],
    ["a user", BLOB_URL.replace("https://", "https://any@")],
    ["a query", `${BLOB_URL}?download=1`],
    ["a fragment", `${BLOB_URL}#top`],
    ["another folder", BLOB_URL.replace("/media/", "/private/")],
    ["a nested folder", BLOB_URL.replace("/media/", "/media/sub/")],
    ["a path that climbs", BLOB_URL.replace("/media/", "/media/%2e%2e/")],
    ["another format", BLOB_URL.replace(".webp", ".gif")],
    ["text that is not a URL", "media/autumn-table.webp"],
  ])("rejects %s", (_case, url) => {
    expect(isOwnBlobUrl(url, HOST)).toBe(false);
  });
});
