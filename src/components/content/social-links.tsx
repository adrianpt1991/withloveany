import { useTranslations } from "next-intl";
import { eyebrowStyles } from "@/components/ui/eyebrow";
import { activeSocialPlatforms, siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

// Links to Any's profiles, in the accent color: in the author box of every
// article and on the About page. min-h-11 gives each one a 44 px touch target.
export function SocialLinks({ className }: { className?: string }) {
  const t = useTranslations("Footer");

  if (activeSocialPlatforms.length === 0) {
    return null;
  }

  return (
    <ul className={cn("flex flex-wrap gap-x-6", className)}>
      {activeSocialPlatforms.map((platform) => (
        <li key={platform}>
          <a
            href={siteConfig.social[platform]}
            target="_blank"
            rel="noopener noreferrer"
            className={eyebrowStyles(
              "accent",
              "inline-flex min-h-11 items-center transition-colors hover:text-espresso",
            )}
          >
            {t(platform)}
          </a>
        </li>
      ))}
    </ul>
  );
}
