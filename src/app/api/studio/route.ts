import { NextRequest, NextResponse } from "next/server";
import {
  getMerchant, getOptionSets, toggleOption, addCustomOption, type OptionKey,
} from "@/lib/server/store";

const KEYS: OptionKey[] = ["metal", "style", "stone"];

/** Studio Ayarları (M3): seçenek aç/kapat + özel seçenek ekle. Prod'da merchant auth arkasında. */
export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const { action, merchantId, key } = body;
  if (!merchantId || !getMerchant(merchantId)) {
    return NextResponse.json({ ok: false, error: "Merchant bulunamadı." }, { status: 404 });
  }
  if (!KEYS.includes(key)) {
    return NextResponse.json({ ok: false, error: "Geçersiz set." }, { status: 400 });
  }

  if (action === "toggle") {
    const ok = toggleOption(merchantId, key, body.optionId, !!body.enabled);
    if (!ok) return NextResponse.json({ ok: false, error: "Seçenek bulunamadı." }, { status: 404 });
    // En az bir seçenek açık kalmalı (widget boş kalmasın)
    const remaining = getOptionSets(merchantId)?.find((s) => s.key === key)?.options.filter((o) => o.enabled).length ?? 0;
    if (remaining === 0) {
      toggleOption(merchantId, key, body.optionId, true); // geri al
      return NextResponse.json({ ok: false, error: "Her sette en az bir seçenek açık olmalı." }, { status: 400 });
    }
  } else if (action === "add") {
    if (!body.label) return NextResponse.json({ ok: false, error: "Etiket gerekli." }, { status: 400 });
    addCustomOption(merchantId, key, { label: body.label, hint: body.hint, emoji: body.emoji });
  } else {
    return NextResponse.json({ ok: false, error: "Geçersiz işlem." }, { status: 400 });
  }

  return NextResponse.json({ ok: true, optionSets: getOptionSets(merchantId) });
}
