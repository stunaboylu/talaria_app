/** Basit className birleştirici (clsx yerine bağımlılıksız). */
export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}
