import { NextRequest, NextResponse } from "next/server";
import { getUserByEmail } from "@/lib/server/store";
import {
  verifyPassword, createSessionToken, SESSION_COOKIE, SESSION_MAX_AGE,
} from "@/lib/server/auth";

export async function POST(req: NextRequest) {
  const { email, password } = await req.json().catch(() => ({}));
  if (!email || !password) {
    return NextResponse.json({ ok: false, error: "E-posta ve şifre gerekli." }, { status: 400 });
  }

  const user = getUserByEmail(email);
  // Kullanıcı yok / şifre yanlış → aynı mesaj (enumeration'ı önle).
  if (!user || !verifyPassword(password, user.passwordHash)) {
    return NextResponse.json({ ok: false, error: "E-posta veya şifre hatalı." }, { status: 401 });
  }

  const token = createSessionToken({
    uid: user.id, mid: user.merchantId, role: user.role,
    email: user.email, name: user.name,
  });

  const res = NextResponse.json({ ok: true, name: user.name, role: user.role });
  res.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
  return res;
}
