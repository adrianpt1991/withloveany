"use client";

import { useTranslations } from "next-intl";
import { useActionState, useEffect, useState } from "react";
import { FieldError } from "@/components/studio/field-error";
import { Button } from "@/components/studio/ui/button";
import { Card, CardContent, CardHeader } from "@/components/studio/ui/card";
import { NativeSelect, NativeSelectOption } from "@/components/studio/ui/native-select";
import { useToastManager } from "@/components/studio/ui/toast";
import type { PostStatus } from "@/lib/content/types";
import type { StudioImage } from "@/lib/studio/media-list";
import { savePostSettings, type SavePostSettingsState } from "@/lib/studio/post-actions";
import type { PostSettingsValues } from "@/lib/studio/post-settings";
import type { TaxonomyOption, TaxonomyOptions } from "@/lib/studio/taxonomy";
import type { ValidationError } from "@/lib/validation/errors";
import { NewTagDialog } from "./new-tag-dialog";
import { PostCoverField } from "./post-cover-field";

type PostSettingsFormProps = {
  postId: string;
  status: PostStatus;
  // The saved cover, or null.
  cover: StudioImage | null;
  // Every term, named in the studio's language.
  options: TaxonomyOptions;
  // The article's saved settings.
  defaults: PostSettingsValues;
};

// An article's settings: its cover, saved on its own as soon as it is chosen
// (PostCoverField), then season, rooms, category and tags, saved with the
// savePostSettings Server Action.
//
// Only native fields (<select>, <input type="checkbox">): they work as soon
// as the HTML arrives, before React has loaded. The form posts to the
// action even then, and without JavaScript at all.
//
// The fields are uncontrolled: the browser keeps their value, and React only
// gives them a default. After each action, React resets the form to those
// defaults, so the defaults are what the action returned (the choices just
// sent, saved or rejected), or else the saved settings.
export function PostSettingsForm({
  postId,
  status,
  cover,
  options,
  defaults,
}: PostSettingsFormProps) {
  const t = useTranslations("Studio.posts");
  const [state, formAction, pending] = useActionState(savePostSettings, null);
  const { add } = useToastManager();
  const savedMessage = t("settings.saved");

  // Each answer from the action is a new object: one toast per save. An
  // effect, because the toast belongs to the browser and comes after the
  // render. On the first render state is null: no toast.
  useEffect(() => {
    if (state?.saved) {
      add({ title: savedMessage });
    }
  }, [state, add, savedMessage]);

  // The tags created here with "Nueva etiqueta", checked from the start, as
  // long as the form has not been saved since: then the saved choices are
  // the defaults again (state.values). Kept with the state they follow,
  // rather than reset in an effect after a save, so no render shows them
  // checked once the form is saved without them.
  const [created, setCreated] = useState<{ after: SavePostSettingsState; keys: string[] }>({
    after: null,
    keys: [],
  });
  const createdTagKeys = created.after === state ? created.keys : [];

  const values = state?.values ?? defaults;
  const errors = state?.fieldErrors ?? {};

  return (
    <Card>
      <CardHeader>
        <h3 className="text-base">{t("settings.title")}</h3>
      </CardHeader>

      <CardContent className="flex flex-col gap-6">
        {/* Outside the form: the cover needs JavaScript (the picker), and
            "Guardar ajustes" does not wait for it. */}
        <PostCoverField postId={postId} status={status} cover={cover} />

        <form action={formAction} className="flex flex-col gap-6">
          <input type="hidden" name="postId" value={postId} />

          <div className="flex flex-col gap-2">
            <label htmlFor="settings-season" className="text-sm font-medium">
              {t("settings.season")}
            </label>
            {/* The key: React applies a <select>'s defaultValue only when it
                mounts, so a new default needs a new <select>. Checkboxes
                take a new defaultChecked without it. */}
            <NativeSelect
              key={values.season}
              id="settings-season"
              name="season"
              defaultValue={values.season}
              aria-invalid={errors.season ? true : undefined}
              aria-describedby={errors.season ? "settings-season-error" : undefined}
              className="w-full"
            >
              {options.seasons.map((season) => (
                <NativeSelectOption key={season.key} value={season.key}>
                  {season.name}
                </NativeSelectOption>
              ))}
              <NativeSelectOption value="">{t("allYear")}</NativeSelectOption>
            </NativeSelect>
            <FieldError id="settings-season-error" error={errors.season} />
          </div>

          <CheckboxGroup
            id="settings-rooms"
            legend={t("settings.rooms")}
            hint={t("settings.roomsHint")}
            name="roomKeys"
            options={options.rooms}
            checked={values.roomKeys}
            error={errors.roomKeys}
          />

          <div className="flex flex-col gap-2">
            <label htmlFor="settings-category" className="text-sm font-medium">
              {t("settings.category")}
            </label>
            <NativeSelect
              key={values.categoryKey}
              id="settings-category"
              name="categoryKey"
              defaultValue={values.categoryKey}
              aria-invalid={errors.categoryKey ? true : undefined}
              aria-describedby={errors.categoryKey ? "settings-category-error" : undefined}
              className="w-full"
            >
              {/* Shown while the article has no category; it cannot be
                  chosen again. */}
              <NativeSelectOption value="" disabled>
                {t("settings.categoryPlaceholder")}
              </NativeSelectOption>
              {options.categories.map((category) => (
                <NativeSelectOption key={category.key} value={category.key}>
                  {category.name}
                </NativeSelectOption>
              ))}
            </NativeSelect>
            <FieldError id="settings-category-error" error={errors.categoryKey} />
          </div>

          <div className="flex flex-col gap-3">
            {options.tags.length > 0 ? (
              <CheckboxGroup
                id="settings-tags"
                legend={t("settings.tags")}
                name="tagKeys"
                options={options.tags}
                checked={[...values.tagKeys, ...createdTagKeys]}
                error={errors.tagKeys}
              />
            ) : (
              <div className="flex flex-col gap-2">
                <p className="text-sm font-medium">{t("settings.tags")}</p>
                <p className="text-sm text-muted-foreground">{t("settings.noTags")}</p>
              </div>
            )}
            {/* The new tag arrives with the page the action renders again,
                as a new checkbox: it mounts checked. The boxes already
                there keep what Any checked, saved or not. */}
            <div>
              <NewTagDialog
                onCreated={(key) => setCreated({ after: state, keys: [...createdTagKeys, key] })}
              />
            </div>
          </div>

          {state?.error && (
            <p role="alert" className="text-sm text-destructive">
              {t(`settings.errors.${state.error}`)}
            </p>
          )}

          <Button type="submit" disabled={pending} className="self-start">
            {pending ? t("settings.pending") : t("settings.save")}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

type CheckboxGroupProps = {
  id: string;
  legend: string;
  hint?: string;
  // The form field: every checked box sends its key under this name.
  name: string;
  options: TaxonomyOption[];
  checked: string[];
  error?: ValidationError;
};

// A list of checkboxes in a <fieldset>, whose <legend> names the group for
// screen readers. The hint and the error are linked to the group.
function CheckboxGroup({ id, legend, hint, name, options, checked, error }: CheckboxGroupProps) {
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ");

  return (
    <fieldset aria-describedby={describedBy || undefined} className="flex flex-col gap-2">
      <legend className="mb-2 text-sm font-medium">{legend}</legend>
      {hint && (
        <p id={`${id}-hint`} className="-mt-1 text-sm text-muted-foreground">
          {hint}
        </p>
      )}
      <div className="grid grid-cols-2 gap-x-4 gap-y-2">
        {options.map((option) => (
          <label key={option.key} className="flex items-center gap-2 text-sm">
            {/* Espresso, the studio's primary color, when checked. */}
            <input
              type="checkbox"
              name={name}
              value={option.key}
              defaultChecked={checked.includes(option.key)}
              className="size-4 shrink-0 accent-primary"
            />
            {option.name}
          </label>
        ))}
      </div>
      <FieldError id={`${id}-error`} error={error} />
    </fieldset>
  );
}
