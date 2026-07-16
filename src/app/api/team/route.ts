import { NextRequest, NextResponse } from "next/server";
import {
  listUsers, addUser, updateUserRole, removeUser, type User,
} from "@/lib/server/store";
import { getSession, type Role } from "@/lib/server/auth";

/** passwordHash'i sızdırmadan dışa açık kullanıcı görünümü. */
function publicUser(u: User) {
  return { id: u.id, email: u.email, name: u.name, role: u.role };
}

const ASSIGNABLE: Role[] = ["admin", "member"]; // owner davet/atama ile verilmez

/**
 * Team & Roles (M7). Yalnızca owner/admin. merchantId session'dan alınır (body'den DEĞİL).
 * Guardrail'ler: owner değiştirilemez/silinemez (store), kendini silme engeli, rol whitelist.
 */
export async function POST(req: NextRequest) {
  const session = getSession();
  if (!session) return NextResponse.json({ ok: false, error: "Oturum yok." }, { status: 401 });
  if (session.role === "member") {
    return NextResponse.json({ ok: false, error: "Bu işlem için yetkiniz yok." }, { status: 403 });
  }

  const merchantId = session.mid; // güvenlik: her zaman kendi merchant'ı
  const body = await req.json().catch(() => ({}));
  const { action } = body;

  if (action === "invite") {
    const role: Role = ASSIGNABLE.includes(body.role) ? body.role : "member";
    if (!body.email || !body.name || !body.password) {
      return NextResponse.json({ ok: false, error: "E-posta, isim ve şifre gerekli." }, { status: 400 });
    }
    if (String(body.password).length < 8) {
      return NextResponse.json({ ok: false, error: "Şifre en az 8 karakter olmalı." }, { status: 400 });
    }
    const res = addUser(merchantId, { email: body.email, name: body.name, role, password: body.password });
    if (!res.ok) return NextResponse.json(res, { status: 409 });
  } else if (action === "role") {
    const role: Role = ASSIGNABLE.includes(body.role) ? body.role : "member";
    if (body.userId === session.uid) {
      return NextResponse.json({ ok: false, error: "Kendi rolünüzü değiştiremezsiniz." }, { status: 400 });
    }
    if (!updateUserRole(merchantId, body.userId, role)) {
      return NextResponse.json({ ok: false, error: "Rol güncellenemedi (owner değiştirilemez)." }, { status: 400 });
    }
  } else if (action === "remove") {
    if (body.userId === session.uid) {
      return NextResponse.json({ ok: false, error: "Kendinizi kaldıramazsınız." }, { status: 400 });
    }
    if (!removeUser(merchantId, body.userId)) {
      return NextResponse.json({ ok: false, error: "Kullanıcı kaldırılamadı (owner silinemez)." }, { status: 400 });
    }
  } else {
    return NextResponse.json({ ok: false, error: "Geçersiz işlem." }, { status: 400 });
  }

  return NextResponse.json({ ok: true, users: listUsers(merchantId).map(publicUser) });
}
