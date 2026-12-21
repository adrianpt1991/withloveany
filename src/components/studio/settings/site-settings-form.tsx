"use client";

import { useTranslations } from "next-intl";
import { type ReactNode, useActionState, useEffect, useId } from "react";
import { FieldError } from "@/components/studio/field-error";
import { Button } from "@/components/studio/ui/button";
import { Card, CardContent, CardDescription, CardHeader } from "@/components/studio/ui/card";
import { Input } from "@/components/studio/ui/input";
import { useToastManager } from "@/components/studio/ui/toast";
import { SOCIAL_PLATFORMS } from "@/config/site";
import { saveSiteSettings } from "@/lib/studio/settings-actions";
import { SOCIAL_FIELDS, type SiteSettingsValues } from "@/lib/validation/site-settings";
import { FeaturedVideoField } from "./featured-video-field";
import { type SeasonOption, SeasonField } from "./season-field";

type SiteSettingsFormProps = {
  // The saved settings, or the defaults while there are none.
  defaults: SiteSettingsValues;
  seasons: SeasonOption[];
};

// The site settings, saved together with the saveSiteSettings Server Action.
//
// As in an article's settings, the fields are native and uncontrolled: the
// form posts to the action as soon as the HTML arrives, even before React
// has loaded. After each action, React resets the form to its defaults, so
// the defaults are what the action returned (the values just sent, saved or
// rejected), or else the saved settings. Only the video's address is
// controlled, for its preview.
export function SiteSettingsForm({ defaults, seasons }: SiteSettingsFormProps) {
  const t = useTranslations("Studio.siteSettings");
  const [state, formAction, pending] = useActionState(saveSiteSettings, null);
  const { add } = useToastManager();
  const savedMessage = t("saved");
  const id = useId();

  // Each answer from the action is a new object: one toast per save. An
  // effect, because the toast belongs to the browser and comes after the
  // render. On the first render state is null: no toast.
  useEffect(() => {
    if (state?.saved) {
      add({ title: savedMessage });
    }
  }, [state, add, savedMessage]);

  const values = state?.values ?? defaults;
  const errors = state?.fieldErrors ?? {};

  return (
    <form action={formAction} className="flex flex-col gap-6">
      <SettingsSection title={t("season.title")} description={t("season.description")}>
        <SeasonField
          id={`${id}-season`}
          seasons={seasons}
          season={values.activeSeason}
          year={values.activeSeasonYear}
          errors={errors}
        />
      </SettingsSection>

      <SettingsSection title={t("social.title")} description={t("social.description")}>
        <div className="flex flex-col gap-5">
          <p id={`${id}-social-hint`} className="text-sm text-muted-foreground">
            {t("social.hint")}
          </p>
          {SOCIAL_PLATFORMS.map((platform) => {
            const field = SOCIAL_FIELDS[platform];
            const error = errors[field];
            return (
              <div key={platform} className="flex flex-col gap-2">
                <label htmlFor={`${id}-${field}`} className="text-sm font-medium">
                  {t(`social.${platform}`)}
                </label>
                {/* Text, not type="url": the browser would check the address
                    with its own message, in its own language. */}
                <Input
                  id={`${id}-${field}`}
                  name={field}
                  defaultValue={values[field]}
                  placeholder={t(`social.placeholders.${platform}`)}
                  inputMode="url"
                  autoComplete="off"
                  spellCheck={false}
                  aria-invalid={error ? true : undefined}
                  aria-describedby={[`${id}-social-hint`, error && `${id}-${field}-error`]
                    .filter(Boolean)
                    .join(" ")}
                />
                <FieldError id={`${id}-${field}-error`} error={error} />
              </div>
            );
          })}
        </div>
      </SettingsSection>

      <SettingsSection title={t("video.title")} description={t("video.description")}>
        <FeaturedVideoField
          id={`${id}-video`}
          defaultUrl={values.featuredVideoUrl}
          error={errors.featuredVideoUrl}
        />
      </SettingsSection>

      <SettingsSection title={t("spanish.title")} description={t("spanish.description")}>
        <div className="flex flex-col gap-3">
          {/* A native checkbox, announced as a switch (on, off). The input
              is hidden and the track drawn after it follows its state
              through Tailwind's peer-* variants. The browser sends
              spanishPublished=on only while it is on. */}
          <label className="flex cursor-pointer items-center gap-3 self-start">
            <input
              type="checkbox"
              role="switch"
              name="spanishPublished"
              defaultChecked={values.spanishPublished}
              aria-describedby={`${id}-spanish-note`}
              className="peer sr-only"
            />
            <span
              aria-hidden="true"
              className="relative inline-flex h-5 w-9 shrink-0 rounded-full bg-input transition-colors peer-checked:bg-primary peer-focus-visible:ring-[3px] peer-focus-visible:ring-ring/50 after:absolute after:top-0.5 after:left-0.5 after:size-4 after:rounded-full after:bg-background after:shadow-sm after:transition-transform peer-checked:after:translate-x-4"
            />
            <span className="text-sm font-medium">{t("spanish.label")}</span>
          </label>
          <p id={`${id}-spanish-note`} className="text-sm text-muted-foreground">
            {t("spanish.note")}
          </p>
        </div>
      </SettingsSection>

      {state?.error && (
        <p role="alert" className="text-sm text-destructive">
          {t(`errors.${state.error}`)}
        </p>
      )}

      <Button type="submit" disabled={pending} className="self-start">
        {pending ? t("pending") : t("save")}
      </Button>
    </form>
  );
}

function SettingsSection({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <Card>
      <CardHeader>
        <h2 className="text-base">{title}</h2>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}
