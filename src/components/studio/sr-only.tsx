import type { ReactNode } from "react";

// The part of a text that only screen readers get. For controls repeated on
// a page, such as one "Guardar" per season: "Guardar<sr> los colores de
// Otoño</sr>". Pass it as a tag to t.rich: t.rich("save", { name, sr: srOnly }).
export function srOnly(chunks: ReactNode) {
  return <span className="sr-only">{chunks}</span>;
}
