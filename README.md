# Talaria — Frontend (Next.js iskelet tohumu)

Bu dizin, `frontend-generator` (Faz 4) tarafından tohumlanmış **tasarım sistemi + örnek
bileşen/sayfa** katmanıdır. Marka token'ları (`../BRAND_KIT.md`, `../artifacts/brand-tokens.json`)
koda dökülmüştür. Tam Next.js kurulumunu tamamlamak için:

## 1. Projeyi bootstrap et

```bash
# Bu dizinin bir üstünde:
npx create-next-app@latest talaria-app --ts --tailwind --app --eslint --src-dir --use-npm --no-turbopack
# create-next-app mevcut dosyaları sorarsa, aşağıdaki tohum dosyalarını KORU/üzerine yaz.
```

> Not: Bu ortamda `create-next-app` ağ/izin gerektirdiği için çalıştırılmadı; tasarım sistemi
> ve örnek bileşenler elle tohumlandı. Yukarıdaki komut kalan Next.js iskeletini (package.json,
> tsconfig, next.config) üretir; ardından aşağıdaki tohum dosyaları yerinde kalır.

## 2. Tohumlanan dosyalar

```
tailwind.config.ts                     # Tema: brand token'ları + 8-sistemi spacing/radius
src/app/globals.css                    # CSS değişkenleri (dark default + light)
src/app/layout.tsx                     # Playfair Display + Inter fontları, dark html
src/app/page.tsx                        # Landing (Words to Gold hero + guided önizleme)
src/components/ui/Button.tsx            # Altın buton (AA/AAA kontrast)
src/components/ui/Card.tsx              # Derin Kozmos yüzey + altın hairline/glow
src/components/studio/StepProgress.tsx  # 8-nokta guided ilerleme
src/lib/utils.ts                        # cn() className birleştirici
```

## 3. Çalıştır

```bash
npm run dev   # http://localhost:3000
```

## 4. Sıradaki (aynı token/pattern ile üretilir)

- `OptionCard` / `OptionCardGrid` (radiogroup, klavye erişimi) → widget adımları W1–W3.
- `src/app/embed/[merchantId]/` → guided stepper + render + galeri + lead.
- `src/app/(app)/` → Merchant Console ekranları (M1–M8), grafikler için **dataviz** rehberi.
- shadcn/ui entegrasyonu (enterprise erişilebilirlik/tutarlılık).

Detay: `../artifacts/frontend-spec.md`.
