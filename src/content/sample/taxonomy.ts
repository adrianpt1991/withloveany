import type { Category, Room, SeasonTerm, Tag } from "@/lib/content/types";

// Sample taxonomy for phase 1. In phase 2 these values move to the database
// and become editable from /studio.

// In calendar order, the order of the journal's season filter.
export const seasons: SeasonTerm[] = [
  {
    key: "spring",
    translations: {
      en: { name: "Spring", slug: "spring" },
      es: { name: "Primavera", slug: "primavera" },
    },
  },
  {
    key: "summer",
    translations: {
      en: { name: "Summer", slug: "summer" },
      es: { name: "Verano", slug: "verano" },
    },
  },
  {
    key: "autumn",
    translations: {
      en: { name: "Autumn", slug: "autumn" },
      es: { name: "Otoño", slug: "otono" },
    },
  },
  {
    key: "winter",
    translations: {
      en: { name: "Winter & Holidays", slug: "winter-and-holidays" },
      es: { name: "Invierno y fiestas", slug: "invierno-y-fiestas" },
    },
  },
];

export const rooms: Room[] = [
  {
    key: "living-room",
    translations: {
      en: { name: "Living room", slug: "living-room" },
      es: { name: "Salón", slug: "salon" },
    },
  },
  {
    key: "kitchen",
    translations: {
      en: { name: "Kitchen", slug: "kitchen" },
      es: { name: "Cocina", slug: "cocina" },
    },
  },
  {
    key: "dining",
    translations: {
      en: { name: "Dining", slug: "dining" },
      es: { name: "Comedor", slug: "comedor" },
    },
  },
  {
    key: "bedroom",
    translations: {
      en: { name: "Bedroom", slug: "bedroom" },
      es: { name: "Dormitorio", slug: "dormitorio" },
    },
  },
  {
    key: "entryway",
    translations: {
      en: { name: "Entryway", slug: "entryway" },
      es: { name: "Recibidor", slug: "recibidor" },
    },
  },
  {
    key: "outdoor",
    translations: {
      en: { name: "Outdoor", slug: "outdoor" },
      es: { name: "Exterior", slug: "exterior" },
    },
  },
];

export const categories: Category[] = [
  {
    key: "seasonal-styling",
    translations: {
      en: { name: "Seasonal styling", slug: "seasonal-styling" },
      es: { name: "Decoración de temporada", slug: "decoracion-de-temporada" },
    },
  },
  {
    key: "tablescapes",
    translations: {
      en: { name: "Tablescapes", slug: "tablescapes" },
      es: { name: "Mesas puestas", slug: "mesas-puestas" },
    },
  },
  {
    key: "organization",
    translations: {
      en: { name: "Organization", slug: "organization" },
      es: { name: "Organización", slug: "organizacion" },
    },
  },
  {
    key: "timeless-finds",
    translations: {
      en: { name: "Timeless finds", slug: "timeless-finds" },
      es: { name: "Piezas atemporales", slug: "piezas-atemporales" },
    },
  },
  {
    key: "room-refresh",
    translations: {
      en: { name: "Room refresh", slug: "room-refresh" },
      es: { name: "Renovar un espacio", slug: "renovar-un-espacio" },
    },
  },
];

export const tags: Tag[] = [
  {
    key: "candles",
    translations: {
      en: { name: "Candles", slug: "candles" },
      es: { name: "Velas", slug: "velas" },
    },
  },
  {
    key: "hydrangeas",
    translations: {
      en: { name: "Hydrangeas", slug: "hydrangeas" },
      es: { name: "Hortensias", slug: "hortensias" },
    },
  },
  {
    key: "dried-flowers",
    translations: {
      en: { name: "Dried flowers", slug: "dried-flowers" },
      es: { name: "Flores secas", slug: "flores-secas" },
    },
  },
  {
    key: "pumpkins",
    translations: {
      en: { name: "Pumpkins", slug: "pumpkins" },
      es: { name: "Calabazas", slug: "calabazas" },
    },
  },
  {
    key: "eucalyptus",
    translations: {
      en: { name: "Eucalyptus", slug: "eucalyptus" },
      es: { name: "Eucalipto", slug: "eucalipto" },
    },
  },
  {
    key: "brass",
    translations: {
      en: { name: "Brass", slug: "brass" },
      es: { name: "Latón", slug: "laton" },
    },
  },
  {
    key: "linen",
    translations: {
      en: { name: "Linen", slug: "linen" },
      es: { name: "Lino", slug: "lino" },
    },
  },
  {
    key: "wood",
    translations: {
      en: { name: "Wood", slug: "wood" },
      es: { name: "Madera", slug: "madera" },
    },
  },
  {
    key: "lighting",
    translations: {
      en: { name: "Lighting", slug: "lighting" },
      es: { name: "Iluminación", slug: "iluminacion" },
    },
  },
  {
    key: "jars",
    translations: {
      en: { name: "Jars", slug: "jars" },
      es: { name: "Tarros", slug: "tarros" },
    },
  },
];
