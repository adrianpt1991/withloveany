import { describe, expect, it } from "vitest";
import { defaultSiteSettings } from "@/config/site";
import { VALIDATION_ERRORS } from "./errors";
import {
  readSiteSettingsForm,
  siteSettingsErrors,
  siteSettingsSchema,
  siteSettingsValues,
  type SiteSettingsValues,
} from "./site-settings";

// The form as the browser sends it, every field valid.
const FORM: SiteSettingsValues = {
  activeSeason: "winter",
  activeSeasonYear: "2027",
  youtubeUrl: "https://www.youtube.com/@withloveany",
  instagramUrl: "https://www.instagram.com/withlovee.any/",
  pinterestUrl: "",
  featuredVideoUrl: "https://youtu.be/tBnpcFHDqdI?si=abc",
  spanishPublished: true,
};

function errorsOf(input: SiteSettingsValues) {
  const result = siteSettingsSchema.safeParse(input);
  return result.success ? {} : siteSettingsErrors(result.error);
}

describe("readSiteSettingsForm", () => {
  it("reads every field, and the switch as a boolean", () => {
    const data = new FormData();
    data.set("activeSeason", "winter");
    data.set("activeSeasonYear", "2027");
    data.set("youtubeUrl", "https://www.youtube.com/@withloveany");
    data.set("featuredVideoUrl", "https://youtu.be/tBnpcFHDqdI");
    data.set("spanishPublished", "on");

    expect(readSiteSettingsForm(data)).toEqual({
      activeSeason: "winter",
      activeSeasonYear: "2027",
      youtubeUrl: "https://www.youtube.com/@withloveany",
      instagramUrl: "",
      pinterestUrl: "",
      featuredVideoUrl: "https://youtu.be/tBnpcFHDqdI",
      spanishPublished: true,
    });
  });

  it("reads an unchecked switch, which the browser does not send, as false", () => {
    expect(readSiteSettingsForm(new FormData()).spanishPublished).toBe(false);
  });
});

describe("siteSettingsValues", () => {
  it("round-trips the defaults through the form", () => {
    const values = siteSettingsValues(defaultSiteSettings);

    expect(values.pinterestUrl).toBe("");
    expect(values.featuredVideoUrl).toBe("https://www.youtube.com/watch?v=tBnpcFHDqdI");
    expect(siteSettingsSchema.parse(values)).toEqual(defaultSiteSettings);
  });
});

describe("siteSettingsSchema", () => {
  it("turns the form into settings: the video's id, and null for an empty link", () => {
    expect(siteSettingsSchema.parse(FORM)).toEqual({
      activeSeason: "winter",
      activeSeasonYear: 2027,
      spanishPublished: true,
      featuredVideoId: "tBnpcFHDqdI",
      social: {
        youtube: "https://www.youtube.com/@withloveany",
        instagram: "https://www.instagram.com/withlovee.any/",
        pinterest: null,
      },
    });
  });

  it("trims the links and writes their host in lowercase", () => {
    const settings = siteSettingsSchema.parse({
      ...FORM,
      instagramUrl: "  https://Instagram.com/withlovee.any  ",
      pinterestUrl: " ",
    });

    expect(settings.social.instagram).toBe("https://instagram.com/withlovee.any");
    expect(settings.social.pinterest).toBeNull();
  });

  it("rejects a season that does not exist", () => {
    expect(errorsOf({ ...FORM, activeSeason: "monsoon" })).toEqual({
      activeSeason: "invalidOption",
    });
  });

  it.each(["", "abc", "2027.5", "-2027", "1999", "2101"])("rejects %j as the year", (year) => {
    expect(errorsOf({ ...FORM, activeSeasonYear: year })).toEqual({
      activeSeasonYear: "yearInvalid",
    });
  });

  it.each(["2000", "2100", " 2027 "])("accepts %j as the year", (year) => {
    expect(errorsOf({ ...FORM, activeSeasonYear: year })).toEqual({});
  });

  it.each([
    ["not a URL", "withloveany"],
    ["http", "http://www.youtube.com/@withloveany"],
    ["no protocol", "www.youtube.com/@withloveany"],
    ["a port", "https://www.youtube.com:8080/@withloveany"],
    ["credentials", "https://any@www.youtube.com/@withloveany"],
  ])("rejects a link with %s as invalid", (_, url) => {
    expect(errorsOf({ ...FORM, youtubeUrl: url })).toEqual({ youtubeUrl: "urlInvalid" });
  });

  it.each([
    ["youtubeUrl", "https://vimeo.com/withloveany"],
    ["youtubeUrl", "https://www.youtube.com/"],
    ["youtubeUrl", "https://youtube.com.example.com/@withloveany"],
    ["instagramUrl", "https://www.youtube.com/@withloveany"],
    ["instagramUrl", "https://instagram.com"],
    ["pinterestUrl", "https://notpinterest.com/withloveany"],
  ] as const)("rejects %s %s as another site or no profile", (field, url) => {
    expect(errorsOf({ ...FORM, [field]: url })).toEqual({ [field]: "urlWrongSite" });
  });

  it.each([
    ["youtubeUrl", "https://m.youtube.com/@withloveany"],
    ["youtubeUrl", "https://youtube.com/channel/UC123"],
    ["instagramUrl", "https://instagram.com/withlovee.any"],
    ["pinterestUrl", "https://www.pinterest.com/withloveany/"],
    ["pinterestUrl", "https://es.pinterest.com/withloveany/"],
    ["pinterestUrl", "https://pinterest.com/withloveany"],
  ] as const)("accepts %s %s", (field, url) => {
    expect(errorsOf({ ...FORM, [field]: url })).toEqual({});
  });

  it.each(["", "https://vimeo.com/123", "https://www.youtube.com/@withloveany"])(
    "rejects %j as the featured video",
    (url) => {
      expect(errorsOf({ ...FORM, featuredVideoUrl: url })).toEqual({
        featuredVideoUrl: "videoUrlInvalid",
      });
    },
  );

  it("reports one error per field, each a validation code", () => {
    const errors = errorsOf({
      activeSeason: "",
      activeSeasonYear: "",
      youtubeUrl: "http://youtube.com/@withloveany",
      instagramUrl: "https://pinterest.com/withloveany",
      pinterestUrl: "nope",
      featuredVideoUrl: "",
      spanishPublished: false,
    });

    expect(Object.keys(errors).sort()).toEqual([
      "activeSeason",
      "activeSeasonYear",
      "featuredVideoUrl",
      "instagramUrl",
      "pinterestUrl",
      "youtubeUrl",
    ]);
    for (const code of Object.values(errors)) {
      expect(VALIDATION_ERRORS).toContain(code);
    }
  });
});
