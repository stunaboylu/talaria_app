/**
 * Talaria — guided seçim kataloğu (varsayılan seçenek setleri).
 * Gerçek üründe bunlar merchant'a göre "Studio Ayarları"ndan (M3) gelir; burada
 * MVP için mantıklı varsayılanlar. Son tüketici PROMPT YAZMAZ — bunları seçer.
 */

export interface Option {
  id: string;
  label: string;
  hint: string; // enrich prompt'una geçen betimleme
  emoji: string; // görsel yerine hafif placeholder (gerçekte OptionCard image)
}

export interface OptionSet {
  key: "type" | "metal" | "style" | "stone";
  title: string;
  subtitle: string;
  options: Option[];
}

/** Taşsız seçeneğinin sabit id'si — prompt kurgusunda "taş yok" sinyali olarak kullanılır. */
export const STONELESS_ID = "none";

export const CATALOG: OptionSet[] = [
  {
    key: "type",
    title: "Tür",
    subtitle: "Hangi takıyı hayal ediyorsunuz?",
    options: [
      { id: "necklace", label: "Kolye", hint: "necklace", emoji: "📿" },
      { id: "ring", label: "Yüzük", hint: "ring", emoji: "💍" },
      { id: "earring", label: "Küpe", hint: "pair of matching earrings", emoji: "👂" },
      { id: "set", label: "Set", hint: "matching jewelry set — necklace, ring and earrings", emoji: "🎁" },
    ],
  },
  {
    key: "metal",
    title: "Metal",
    subtitle: "Takının rengi ve ruhu buradan başlar.",
    options: [
      { id: "yellow-gold", label: "Sarı Altın", hint: "warm 18k yellow gold", emoji: "🟡" },
      { id: "white-gold", label: "Beyaz Altın", hint: "polished white gold", emoji: "⚪" },
      { id: "rose-gold", label: "Rose Altın", hint: "soft rose gold", emoji: "🌸" },
      { id: "platinum", label: "Platin", hint: "bright platinum", emoji: "💠" },
    ],
  },
  {
    key: "style",
    title: "Stil",
    subtitle: "Hangi karakter size ait?",
    options: [
      { id: "solitaire", label: "Solitaire", hint: "classic solitaire setting", emoji: "💍" },
      { id: "vintage", label: "Vintage", hint: "vintage filigree, milgrain detail", emoji: "🕰️" },
      { id: "minimal", label: "Minimal", hint: "delicate minimal band", emoji: "➖" },
      { id: "statement", label: "Statement", hint: "bold statement piece", emoji: "✨" },
    ],
  },
  {
    key: "stone",
    title: "Taş",
    subtitle: "Işığı taşıyacak taşı seçin — ya da taşsız bırakın.",
    options: [
      { id: "diamond", label: "Pırlanta", hint: "brilliant-cut diamond", emoji: "💎" },
      { id: "emerald", label: "Zümrüt", hint: "emerald-cut green emerald", emoji: "🟢" },
      { id: "sapphire", label: "Safir", hint: "deep blue sapphire", emoji: "🔵" },
      { id: "ruby", label: "Yakut", hint: "vivid red ruby", emoji: "🔴" },
      { id: STONELESS_ID, label: "Taşsız", hint: "plain polished metal, no gemstone", emoji: "◻️" },
    ],
  },
];

/** id → hint çözümleyici (enrich için). */
export function hintFor(key: OptionSet["key"], id: string | null): string {
  if (!id) return "";
  const set = CATALOG.find((s) => s.key === key);
  return set?.options.find((o) => o.id === id)?.hint ?? id;
}

export function labelFor(key: OptionSet["key"], id: string | null): string {
  if (!id) return "—";
  const set = CATALOG.find((s) => s.key === key);
  return set?.options.find((o) => o.id === id)?.label ?? id;
}
