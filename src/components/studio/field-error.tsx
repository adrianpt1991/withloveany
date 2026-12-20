import { useTranslations } from "next-intl";
import type { ValidationError } from "@/lib/validation/errors";

// A form field's error, translated from its code (Studio.validation). The
// field points to it with aria-describedby={id}, so a screen reader reads it
// along with the field.
export function FieldError({ id, error }: { id: string; error?: ValidationError }) {
  const t = useTranslations("Studio.validation");
  if (!error) {
    return null;
  }

  return (
    <p id={id} className="text-sm text-destructive">
      {t(error)}
    </p>
  );
}
