import { getTranslations } from "next-intl/server";
import { eyebrowStyles } from "@/components/ui/eyebrow";
import { socialLinks } from "@/config/site";
import { getSiteSettings } from "@/lib/site-settings";
import { cn } from "@/lib/utils";

// Links to Any's profiles (the site settings), in the accent color: in the
// author box of every article and on the About page. min-h-11 gives each one
// a 44 px touch target.
export async function SocialLinks({ className }: { className?: string }) {
  const [t, { social }] = await Promise.all([getTranslations("Footer"), getSiteSettings()]);
  const links = socialLinks(social);

  if (links.length === 0) {
    return null;
  }

  return (
    <ul className={cn("flex flex-wrap gap-x-6", className)}>
      {links.map(({ platform, url }) => (
        <li key={platform}>
          <a
            href={url}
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
