"use client";

import { useState, type ChangeEvent } from "react";
import { eyebrowStyles } from "@/components/ui/eyebrow";
import { usePathname, useRouter } from "@/i18n/navigation";

type FilterSelectProps = {
  name: string;
  label: string;
  // The first option, which clears this filter.
  allLabel: string;
  options: { value: string; label: string }[];
  // The value in the URL, or "" when the filter is not set.
  value: string;
};

// A select inside the filter form (see FilterBar). A change applies at once:
// it navigates to the journal with the values of every field in the form.
export function FilterSelect({ name, label, allLabel, options, value }: FilterSelectProps) {
  const router = useRouter();
  const pathname = usePathname();

  // The user's choice shows at once, while the filtered page loads. When the
  // URL changes some other way (a season pill, the Back button), the value
  // from the server wins. Adjusting state during render, instead of in an
  // effect, avoids painting the old value first.
  const [selected, setSelected] = useState(value);
  const [prevValue, setPrevValue] = useState(value);
  if (value !== prevValue) {
    setPrevValue(value);
    setSelected(value);
  }

  function handleChange(event: ChangeEvent<HTMLSelectElement>) {
    const select = event.currentTarget;
    setSelected(select.value);

    if (!select.form) return;

    // Every field of the form (both selects and the season), without the
    // empty ones, so the URL stays clean: ?room=kitchen, not ?room=kitchen&category=.
    const query: Record<string, string> = {};
    for (const [key, entry] of new FormData(select.form)) {
      if (typeof entry === "string" && entry !== "") {
        query[key] = entry;
      }
    }

    router.push({ pathname, query }, { scroll: false });
  }

  return (
    <label className="flex flex-col gap-2 md:flex-row md:items-center md:gap-3">
      <span className={eyebrowStyles("muted", "text-[0.6875rem]")}>{label}</span>

      <span className="relative">
        {/* A native select is as wide as its longest option, whichever is
            selected. Cormorant, as in the mockup, keeps both selects narrow
            enough to share a row with the season pills. */}
        <select
          name={name}
          value={selected}
          onChange={handleChange}
          className="min-h-11 w-full appearance-none border border-brass/50 bg-ivory py-2 pr-8 pl-4 font-display text-base text-espresso transition-colors hover:border-espresso md:w-auto"
        >
          <option value="">{allLabel}</option>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>

        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.25}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-espresso"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </span>
    </label>
  );
}
