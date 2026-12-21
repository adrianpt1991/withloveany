import type { Locale } from "next-intl";
import * as z from "zod";
import { toValidationError, type ValidationError } from "./errors";
import { imageIdSchema } from "./media";
import { SLUG_MAX_LENGTH, SLUG_PATTERN, slugSchema } from "./slug";

// Zod schemas for what the studio sends about the taxonomy: rooms,
// categories and tags. Seasons are fixed in the code (SEASONS) and are not
// edited. As in ./post.ts, the error messages are codes from ./errors.

// The kinds of term the studio edits, named as their tables. They are also
// the tabs of /studio/taxonomy (?tab=rooms).
export const TERM_KINDS = ["rooms", "categories", "tags"] as const;

export type TermKind = (typeof TERM_KINDS)[number];

// The kinds the site lists in an order chosen in the studio (sort_order).
// Tags have no natural order: they are listed alphabetically.
export const ORDERED_TERM_KINDS = ["rooms", "categories"] as const satisfies TermKind[];

export type OrderedTermKind = (typeof ORDERED_TERM_KINDS)[number];

export function isOrderedKind(kind: TermKind): kind is OrderedTermKind {
  return ORDERED_TERM_KINDS.some((ordered) => ordered === kind);
}

// Whether a kind needs its name and slug in every language of the site.
// Rooms and categories have pages, filters and hreflang links in each
// language, and the site stops with an error when one of them lacks a
// translation (toTerm in src/lib/content/localize-post.ts). Tags have no
// page yet, and the site leaves out a tag without a name in the page's
// language (src/lib/posts.ts): their Spanish is optional.
export function requiresAllLocales(kind: TermKind): boolean {
  return kind !== "tags";
}

// The message for nameTooLong repeats this number.
export const NAME_MAX_LENGTH = 60;

// The key of an existing room, category or tag, such as "living-room": it
// names the term in the code and in requests. Keys look like slugs. Zod only
// checks that it looks like one: whether it exists is up to the Server
// Action, which looks it up.
export const termKeySchema = z
  .string({ error: "invalidOption" })
  .max(SLUG_MAX_LENGTH)
  .regex(SLUG_PATTERN);

// A term's name in one language. Spaces around it are dropped.
const nameSchema = z
  .string({ error: "nameRequired" })
  .trim()
  .min(1, { error: "nameRequired" })
  .max(NAME_MAX_LENGTH, { error: "nameTooLong" });

// The term form's fields, as the browser sends them: text, with "" for an
// empty field. readTermForm() reads them from the FormData.
export type TermFormFields = {
  kind: string;
  key: string;
  nameEn: string;
  slugEn: string;
  nameEs: string;
  slugEs: string;
  // A room's photo: an image of the library, or "" for none.
  coverMediaId: string;
};

export type TermField = Exclude<keyof TermFormFields, "kind">;

// The name and slug fields of each language. A Record, so that adding a
// locale fails to compile until the form has fields for it.
export const TRANSLATION_FIELDS: Record<Locale, { name: TermField; slug: TermField }> = {
  en: { name: "nameEn", slug: "slugEn" },
  es: { name: "nameEs", slug: "slugEs" },
};

// A missing field, or a file instead of text, reads as "". The schema then
// rejects it where it is required.
export function readTermForm(formData: FormData): TermFormFields {
  const text = (name: string) => {
    const value = formData.get(name);
    return typeof value === "string" ? value : "";
  };
  return {
    kind: text("kind"),
    key: text("key"),
    nameEn: text("nameEn"),
    slugEn: text("slugEn"),
    nameEs: text("nameEs"),
    slugEs: text("slugEs"),
    coverMediaId: text("coverMediaId"),
  };
}

// A term's name and slug in one language.
export type TermTranslation = { name: string; slug: string };

// A term's translations: English always, Spanish when it has one.
export type TermTranslations = { en: TermTranslation } & Partial<Record<Locale, TermTranslation>>;

// A valid term, ready to save. Spanish is left out when it was left empty,
// which only a tag may do.
export type TermInput = {
  kind: TermKind;
  key: string;
  translations: TermTranslations;
  // Always null but for rooms.
  coverMediaId: number | null;
};

// The term form, with the schema of its key: one the editor typed for a new
// term, or the key of the term being edited, which never changes.
function termFormSchema(keySchema: z.ZodType<string>) {
  return z
    .object({
      kind: z.enum(TERM_KINDS, { error: "invalidOption" }),
      key: keySchema,
      nameEn: nameSchema,
      slugEn: slugSchema,
      // Checked below, with the kind: they may be empty.
      nameEs: z.string().trim().max(NAME_MAX_LENGTH, { error: "nameTooLong" }),
      slugEs: z.string(),
      coverMediaId: z.preprocess(
        (value) => (value === "" ? null : value),
        imageIdSchema.nullable(),
      ),
    })
    .superRefine((value, ctx) => {
      const addError = (path: TermField, message: ValidationError) =>
        ctx.addIssue({ code: "custom", path: [path], message });

      // Spanish: both fields, or neither for a tag. A slug follows its
      // name in the form, so a missing name is the one error to show.
      if (value.nameEs === "") {
        if (value.slugEs !== "" || requiresAllLocales(value.kind)) {
          addError("nameEs", "nameRequired");
        }
      } else {
        const slug = slugSchema.safeParse(value.slugEs);
        if (!slug.success) {
          addError("slugEs", toValidationError(slug.error.issues[0].message));
        }
      }

      // Only rooms have a photo. The form cannot send one for another
      // kind: a tampered request.
      if (value.coverMediaId !== null && value.kind !== "rooms") {
        addError("coverMediaId", "invalidOption");
      }
    })
    .transform((value): TermInput => ({
      kind: value.kind,
      key: value.key,
      translations: {
        en: { name: value.nameEn, slug: value.slugEn },
        ...(value.nameEs === "" ? {} : { es: { name: value.nameEs, slug: value.slugEs } }),
      },
      coverMediaId: value.coverMediaId,
    }));
}

// A new term. Its key is proposed from the English name and may be edited,
// so it gets the same rules and messages as a slug.
export const newTermSchema = termFormSchema(slugSchema);

// An existing term, named by its key.
export const termSchema = termFormSchema(termKeySchema);

// One error per field, shown next to it.
export type TermFormErrors = Partial<Record<TermField, ValidationError>>;

// The first error of each field that has one, as in settingsErrors()
// (src/lib/studio/post-settings.ts). An invalid kind, which the form cannot
// send, has no field: the action answers with a form error instead.
export function termErrors(error: z.ZodError): TermFormErrors {
  const { fieldErrors } = z.flattenError(error) as {
    fieldErrors: Partial<Record<string, string[]>>;
  };
  const errors: TermFormErrors = {};
  for (const field of ["key", "nameEn", "slugEn", "nameEs", "slugEs", "coverMediaId"] as const) {
    const message = fieldErrors[field]?.[0];
    if (message !== undefined) {
      errors[field] = toValidationError(message);
    }
  }
  return errors;
}

// Once a published article uses a term, its pages are on the site in each
// language it has, and links to them exist: the slugs it has can no longer
// change, and no language can be taken away. A new language may still be
// added. Returns an error for each slug field that breaks the rule.
export function lockedSlugErrors(
  current: Partial<Record<Locale, TermTranslation>>,
  next: TermTranslations,
): TermFormErrors {
  const errors: TermFormErrors = {};
  for (const [locale, fields] of Object.entries(TRANSLATION_FIELDS) as [
    Locale,
    (typeof TRANSLATION_FIELDS)[Locale],
  ][]) {
    const saved = current[locale];
    if (saved && next[locale]?.slug !== saved.slug) {
      errors[fields.slug] = "slugLocked";
    }
  }
  return errors;
}

// A term named in a request: "Eliminar", for instance.
export const termRefSchema = z.object({
  kind: z.enum(TERM_KINDS),
  key: termKeySchema,
});

// "Subir" and "Bajar" in the lists of rooms and categories.
export const moveTermSchema = z.object({
  kind: z.enum(ORDERED_TERM_KINDS),
  key: termKeySchema,
  direction: z.enum(["up", "down"]),
});

export type MoveDirection = z.infer<typeof moveTermSchema>["direction"];
