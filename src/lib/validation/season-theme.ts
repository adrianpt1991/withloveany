import * as z from "zod";

// A season's color: "#" and six hexadecimal digits, in lowercase once parsed.
//
// The only format allowed, on purpose. The colors are written inside a
// <style> tag (src/components/layout/season-styles.tsx), and any other text
// could close the rule and add its own: "red} body{display:none". Six digits
// have no room for that. Names ("red"), short forms ("#abc") and transparency
// ("#aabbcc80") are valid CSS, but not here.
export const hexColorSchema = z
  .string()
  .regex(/^#[0-9a-f]{6}$/i, "colorInvalid")
  .toLowerCase();
