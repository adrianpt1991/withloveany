import { describe, expect, it } from "vitest";
import { parseYoutubeUrl, youtubeThumbnailUrl } from "./youtube";

const ID = "DG5SSlNQHTc";

describe("parseYoutubeUrl", () => {
  it.each([
    [`https://www.youtube.com/watch?v=${ID}`, "the address bar"],
    [`https://www.youtube.com/watch?v=${ID}&t=42s`, "the address bar, with a time"],
    [`https://www.youtube.com/watch?list=PL123&v=${ID}&index=2`, "a video in a playlist"],
    [`https://m.youtube.com/watch?v=${ID}`, "the mobile site"],
    [`https://youtube.com/watch?v=${ID}`, "the host without www."],
    [`http://www.youtube.com/watch?v=${ID}`, "http"],
    [`https://youtu.be/${ID}`, "the Share button"],
    [`https://youtu.be/${ID}?si=AbCdEf123&t=10`, "the Share button, with its parameters"],
    [`https://www.youtube.com/shorts/${ID}`, "a Short"],
    [`https://youtube.com/shorts/${ID}?feature=share`, "a Short, shared"],
    [`https://www.youtube.com/embed/${ID}`, "an embed code"],
    [`https://www.youtube-nocookie.com/embed/${ID}?rel=0`, "a privacy-enhanced embed code"],
    [`https://www.youtube.com/live/${ID}`, "a live stream"],
    [`www.youtube.com/watch?v=${ID}`, "an address without https://"],
    [`youtu.be/${ID}`, "a short address without https://"],
    [`  https://youtu.be/${ID}  `, "spaces around the address"],
    [`HTTPS://WWW.YOUTUBE.COM/watch?v=${ID}`, "a host in capitals"],
    [`https://www.youtube.com/shorts/${ID}/`, "a trailing slash"],
  ])("finds the id in %j (%s)", (input) => {
    expect(parseYoutubeUrl(input)).toBe(ID);
  });

  it.each([
    ["", "is empty"],
    [ID, "is only an id"],
    [`https://www.youtube.com.evil.com/watch?v=${ID}`, "is another site"],
    [`https://notyoutube.com/watch?v=${ID}`, "is another site"],
    [`https://youtube.com@evil.com/watch?v=${ID}`, "is another site, behind a user name"],
    [`https://vimeo.com/${ID}`, "is another video site"],
    [`https://www.youtube.com:8080/watch?v=${ID}`, "has a port"],
    [`ftp://www.youtube.com/watch?v=${ID}`, "has another protocol"],
    [`javascript:alert("${ID}")`, "runs code"],
    ["https://www.youtube.com/watch?v=DG5SSlNQHT", "has an id that is too short"],
    [`https://www.youtube.com/watch?v=${ID}x`, "has an id that is too long"],
    ["https://www.youtube.com/watch?v=DG5SSlNQ%3Cc", "has an id with other characters"],
    ["https://www.youtube.com/watch", "has no id"],
    ["https://www.youtube.com/@withloveany", "is a channel"],
    ["https://www.youtube.com/playlist?list=PL1234567890", "is a playlist"],
    [`https://www.youtube.com/${ID}`, "has the id where YouTube never puts it"],
    [`https://www.youtube-nocookie.com/watch?v=${ID}`, "is not an embed on the privacy host"],
    ["https://youtu.be/", "has no id"],
  ])("rejects %j, which %s", (input) => {
    expect(parseYoutubeUrl(input)).toBeNull();
  });
});

describe("youtubeThumbnailUrl", () => {
  it("points at YouTube's image server", () => {
    expect(youtubeThumbnailUrl(ID, "maxres")).toBe(
      `https://i.ytimg.com/vi/${ID}/maxresdefault.jpg`,
    );
    expect(youtubeThumbnailUrl(ID, "hq")).toBe(`https://i.ytimg.com/vi/${ID}/hqdefault.jpg`);
  });
});
