"use client";

import { useTranslations } from "next-intl";
import { useActionState, useEffect, useId, useRef, useState } from "react";
import { srOnly } from "@/components/studio/sr-only";
import { Button } from "@/components/studio/ui/button";
import { useToastManager } from "@/components/studio/ui/toast";
import { defaultSeasonThemes, type Season, type SeasonTheme } from "@/config/site";
import { saveSeasonColors } from "@/lib/studio/settings-actions";
import { seasonColorError } from "@/lib/validation/season-theme";
import { ColorField, type ColorDraft, toColorDraft } from "./color-field";
import { RestoreSeasonColorsButton } from "./restore-season-colors-button";
import { SeasonColorsPreview } from "./season-colors-preview";

type SeasonColorsFormProps = {
  season: Season;
  // Its name, in the studio's language.
  name: string;
  // The colors the site uses now: the saved ones, or the defaults.
  saved: SeasonTheme;
  // Whether they are its own, saved here: only then there is something to
  // restore.
  customized: boolean;
};

// The two colors of a season, with a live preview, saved with the
// saveSeasonColors Server Action.
//
// The colors being edited live here, in one place, because three children
// need them: the two fields, which change them, and the preview, which shows
// them. Nothing outside this form sees them until they are saved.
export function SeasonColorsForm({ season, name, saved, customized }: SeasonColorsFormProps) {
  const t = useTranslations("Studio.siteSettings.colors");
  const [state, formAction, pending] = useActionState(saveSeasonColors, null);
  const [accent, setAccent] = useState<ColorDraft>(() =>
    toColorDraft(state?.values.accent ?? saved.accent, saved.accent),
  );
  const [accentSoft, setAccentSoft] = useState<ColorDraft>(() =>
    toColorDraft(state?.values.accentSoft ?? saved.accentSoft, saved.accentSoft),
  );
  const accentInputRef = useRef<HTMLInputElement>(null);
  const { add } = useToastManager();
  const savedMessage = t("saved", { name });
  const formId = useId();

  // One toast per save, as in SiteSettingsForm.
  useEffect(() => {
    if (state?.saved) {
      add({ title: savedMessage });
    }
  }, [state, add, savedMessage]);

  // The same check as the action's, on every key stroke: with an error, the
  // colors cannot be sent.
  const accentError = seasonColorError("accent", accent.text);
  const accentSoftError = seasonColorError("accentSoft", accentSoft.text);

  return (
    // On a phone: the fields, the preview and the buttons, one under the
    // other. From md on, the preview takes the second column, beside both.
    <div className="grid gap-x-6 gap-y-5 md:grid-cols-2 md:grid-rows-[auto_1fr]">
      <form id={formId} action={formAction} className="flex flex-col gap-5">
        <input type="hidden" name="season" value={season} />
        <ColorField
          name="accent"
          label={t.rich("accent.label", { name, sr: srOnly })}
          pickerLabel={t("accent.picker", { name })}
          hint={t("accent.hint")}
          draft={accent}
          onChange={setAccent}
          error={accentError}
          inputRef={accentInputRef}
        />
        <ColorField
          name="accentSoft"
          label={t.rich("accentSoft.label", { name, sr: srOnly })}
          pickerLabel={t("accentSoft.picker", { name })}
          hint={t("accentSoft.hint")}
          draft={accentSoft}
          onChange={setAccentSoft}
          error={accentSoftError}
        />
      </form>

      <SeasonColorsPreview accent={accent.color} className="md:row-span-2" />

      <div className="flex flex-col gap-3">
        {state?.error && (
          <p role="alert" className="text-sm text-destructive">
            {t(`errors.${state.error}`)}
          </p>
        )}
        <div className="flex flex-wrap gap-2">
          {/* Outside its <form>, and tied to it by form={formId}, to sit next
              to the restore button, whose dialog has a form of its own. */}
          <Button
            type="submit"
            form={formId}
            disabled={pending || accentError !== undefined || accentSoftError !== undefined}
          >
            {pending ? t("pending") : t.rich("save", { name, sr: srOnly })}
          </Button>
          <RestoreSeasonColorsButton
            season={season}
            name={name}
            customized={customized}
            focusAfterRef={accentInputRef}
            onRestored={() => {
              const { accent, accentSoft } = defaultSeasonThemes[season];
              setAccent(toColorDraft(accent));
              setAccentSoft(toColorDraft(accentSoft));
            }}
          />
        </div>
      </div>
    </div>
  );
}
