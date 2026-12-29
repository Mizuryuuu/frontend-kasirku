import {
  Apple,
  Baby,
  Cookie,
  CupSoda,
  Milk,
  Package,
  PencilLine,
  Pill,
  Snowflake,
  SprayCan,
  Wheat,
  type LucideIcon,
} from 'lucide-react'

const POLA: [RegExp, LucideIcon][] = [
  [/minum|kopi|teh|jus/i, CupSoda],
  [/susu|dairy/i, Milk],
  [/snack|camilan|ringan|roti|kue|mie|makan/i, Cookie],
  [/sembako|beras|tepung|gula|curah|bumbu|pokok/i, Wheat],
  [/buah|sayur|segar/i, Apple],
  [/beku|es krim|frozen/i, Snowflake],
  [/sabun|bersih|rumah|deterjen|mandi|rawat|kosmetik/i, SprayCan],
  [/obat|sehat/i, Pill],
  [/bayi|anak/i, Baby],
  [/tulis|atk|kantor/i, PencilLine],
]

export const ikonKategori = (nama: string): LucideIcon =>
  POLA.find(([p]) => p.test(nama))?.[1] ?? Package
