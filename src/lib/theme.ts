/**
 * White-label tema — merchant paletinden (4 renk) tüm widget tasarım sistemini türetir.
 * Client-safe (server-only DEĞİL): hem embed page (server) hem console önizleme (client) kullanır.
 */

export interface Branding {
  accent: string;   // birincil / buton rengi
  bg: string;       // arka plan
  surface: string;  // kart / panel yüzeyi
  text: string;     // gövde metni
  logoUrl: string;  // marka logosu (URL / data URI) — boşsa ad metni
  whiteLabel: boolean; // true → "Talaria ile" ibaresi gizlenir
}

export const DEFAULT_BRANDING: Branding = {
  accent: "#D4AF37",
  bg: "#090A0F",
  surface: "#131520",
  text: "#F5F3EC",
  logoUrl: "",
  whiteLabel: false,
};

export const HEX_RE = /^#[0-9a-fA-F]{6}$/;

function toRgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}
function toHex(r: number, g: number, b: number): string {
  const c = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, "0");
  return `#${c(r)}${c(g)}${c(b)}`;
}

/** İki rengi t oranında karıştır (0..1 → b'ye doğru). */
export function mixHex(a: string, b: string, t: number): string {
  if (!HEX_RE.test(a) || !HEX_RE.test(b)) return a;
  const [r1, g1, b1] = toRgb(a);
  const [r2, g2, b2] = toRgb(b);
  return toHex(r1 + (r2 - r1) * t, g1 + (g2 - g1) * t, b1 + (b2 - b1) * t);
}

/** Renk üstünde okunur mürekkep (koyu/açık). */
export function contrastInk(hex: string): string {
  if (!HEX_RE.test(hex)) return "#090A0F";
  const [r, g, b] = toRgb(hex);
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum > 0.6 ? "#090A0F" : "#F5F3EC";
}

/** Paletten tüm --color-* rollerini türet (globals.css ile aynı roller). */
export function deriveVars(b: Branding): Record<string, string> {
  return {
    "--color-background": b.bg,
    "--color-surface": b.surface,
    "--color-surface-2": mixHex(b.surface, b.text, 0.08),
    "--color-primary": b.accent,
    "--color-accent": mixHex(b.accent, "#ffffff", 0.15),
    "--color-secondary": mixHex(b.surface, b.text, 0.12),
    "--color-text": b.text,
    "--color-muted": mixHex(b.text, b.bg, 0.45),
    "--color-border": mixHex(b.surface, b.text, 0.16),
    "--color-on-primary": contrastInk(b.accent),
  };
}
