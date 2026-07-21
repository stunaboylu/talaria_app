import "server-only";
import type { Selections } from "@/lib/types";
import { CATALOG } from "@/lib/catalog";
import { hashPassword, type Role } from "./auth";
import { DEFAULT_BRANDING, HEX_RE, type Branding } from "@/lib/theme";
import { chunkText } from "@/lib/rag";
import { embedTexts } from "./embed";

/**
 * MOCK in-memory veri deposu — geliştirme/demo için.
 * PRODÜKSİYON: serverless Postgres (Neon vb.) ile değiştirilecek (product-spec + playbook).
 * Not: Serverless'ta süreçler arası paylaşılmaz; tek dev süreçte tutarlıdır.
 */

export type OptionKey = "type" | "metal" | "style" | "stone";

/** Bütünüyle kapatılabilen (opsiyonel) setler — çekirdek setler her zaman açık. */
export const OPTIONAL_SET_KEYS: OptionKey[] = ["type"];

export interface MerchantOption {
  id: string;
  label: string;
  hint: string; // enrich prompt'una geçen İngilizce betimleme
  emoji: string;
  enabled: boolean;
  custom?: boolean;
}
export interface MerchantOptionSet {
  key: OptionKey;
  title: string;
  subtitle: string;
  enabled: boolean; // set-level: kapalıysa adım widget'ta hiç gösterilmez (yalnızca opsiyonel setler kapatılabilir)
  options: MerchantOption[];
}

export interface Merchant {
  id: string;
  name: string;
  plan: "standart" | "premium" | "enterprise";
  apiKey: string;
  allowedDomains: string[]; // domain allowlist (frame-ancestors + origin doğrulama)
  credits: number;
  onboarded: boolean;
  activeLoraId: string | null;
  branding: Branding; // white-label: palet + logo + attribution
  guidelines: { text: string; chunks: string[]; embeddings: number[][]; updatedAt: string | null }; // Brand Guidelines (RAG)
  optionSets: MerchantOptionSet[]; // Studio Ayarları (M3) — merchant'a özel seçenek setleri
}

/** Varsayılan option setleri (statik CATALOG'dan; set ve seçenekler açık). */
function defaultOptionSets(): MerchantOptionSet[] {
  return CATALOG.map((s) => ({
    key: s.key,
    title: s.title,
    subtitle: s.subtitle,
    enabled: true,
    options: s.options.map((o) => ({ ...o, enabled: true })),
  }));
}

export interface User {
  id: string;
  merchantId: string;
  email: string;
  name: string;
  role: Role;
  passwordHash: string;
}

export interface Lead {
  id: string;
  merchantId: string;
  name: string;
  contact: string;
  spec: Selections;
  renderUrl?: string;
  createdAt: string;
  status: "new" | "contacted" | "archived";
}

export interface LoraJob {
  id: string;
  merchantId: string;
  label: string;
  status: "queued" | "training" | "ready" | "failed";
  imageCount: number;
  loraId?: string;
  createdAt: string;
  progress: number; // 0-100
}

export type EventType =
  | "chatbox_open" | "widget_open" | "step_type" | "step_metal" | "step_style" | "step_stone"
  | "step_wish" | "render_done" | "lead_created";

export interface TrackEvent {
  merchantId: string;
  type: EventType;
  meta?: Record<string, string>;
  at: string;
}

interface DB {
  merchants: Map<string, Merchant>;
  users: User[];
  leads: Lead[];
  loraJobs: LoraJob[];
  events: TrackEvent[];
  seq: number;
}

// globalThis'e iliştir — Next dev hot-reload'da sıfırlanmasın.
const g = globalThis as unknown as { __talariaDB?: DB };

function seed(): DB {
  const demo: Merchant = {
    id: "demo",
    name: "Demo Kuyumcu",
    plan: "premium",
    apiKey: "tal_demo_5f3a9c8b",
    allowedDomains: ["localhost", "demo-kuyumcu.com"],
    credits: 820,
    onboarded: true,
    activeLoraId: null,
    branding: { ...DEFAULT_BRANDING },
    guidelines: { text: "", chunks: [], embeddings: [], updatedAt: null },
    optionSets: defaultOptionSets(),
  };
  return {
    merchants: new Map([[demo.id, demo]]),
    users: [
      {
        id: "user_1", merchantId: "demo",
        email: "demo@talaria.studio", name: "Demo Sahibi",
        role: "owner", passwordHash: hashPassword("demo1234"),
      },
    ],
    leads: [
      {
        id: "lead_1",
        merchantId: "demo",
        name: "Zeynep A.",
        contact: "ze***ep@example.com",
        spec: { type: "ring", metal: "rose-gold", style: "vintage", stone: "emerald", freeText: "annemin yüzüğüne benzesin" },
        createdAt: "2026-07-14T10:20:00Z",
        status: "new",
      },
      {
        id: "lead_2",
        merchantId: "demo",
        name: "Mert K.",
        contact: "me***@example.com",
        spec: { type: "ring", metal: "white-gold", style: "solitaire", stone: "diamond", freeText: "" },
        createdAt: "2026-07-13T16:05:00Z",
        status: "contacted",
      },
    ],
    loraJobs: [],
    events: [],
    seq: 100,
  };
}

function db(): DB {
  if (!g.__talariaDB) g.__talariaDB = seed();
  return g.__talariaDB;
}

function nextId(prefix: string): string {
  const d = db();
  d.seq += 1;
  return `${prefix}_${d.seq}`;
}

// ---- Merchants ----
export function getMerchant(id: string): Merchant | undefined {
  return db().merchants.get(id);
}
export function updateMerchant(id: string, patch: Partial<Merchant>): Merchant | undefined {
  const m = db().merchants.get(id);
  if (!m) return undefined;
  Object.assign(m, patch);
  return m;
}

// ---- Branding (white-label) ----
export function setBranding(merchantId: string, patch: Partial<Branding>): Branding | undefined {
  const m = getMerchant(merchantId);
  if (!m) return undefined;
  const b = m.branding;
  for (const key of ["accent", "bg", "surface", "text"] as const) {
    if (typeof patch[key] === "string" && HEX_RE.test(patch[key] as string)) b[key] = patch[key] as string;
  }
  if (typeof patch.logoUrl === "string") b.logoUrl = patch.logoUrl.slice(0, 200000); // URL veya küçük data URI
  if (typeof patch.whiteLabel === "boolean") b.whiteLabel = patch.whiteLabel;
  return b;
}

// ---- Domains (allowlist) ----
export function addDomain(merchantId: string, domain: string): string[] | undefined {
  const m = getMerchant(merchantId);
  if (!m) return undefined;
  const clean = normalizeDomain(domain);
  if (clean && !m.allowedDomains.includes(clean)) m.allowedDomains.push(clean);
  return m.allowedDomains;
}
export function removeDomain(merchantId: string, domain: string): string[] | undefined {
  const m = getMerchant(merchantId);
  if (!m) return undefined;
  m.allowedDomains = m.allowedDomains.filter((d) => d !== domain);
  return m.allowedDomains;
}
export function normalizeDomain(input: string): string {
  return input.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/\/.*$/, "");
}
export function isDomainAllowed(merchantId: string, hostname: string | null): boolean {
  const m = getMerchant(merchantId);
  if (!m) return false;
  if (!hostname) return true; // origin yoksa (server-server) engelleme
  const host = hostname.toLowerCase();
  // localhost her zaman izinli (demo/geliştirme)
  if (host === "localhost" || host === "127.0.0.1") return true;
  return m.allowedDomains.some((d) => host === d || host.endsWith("." + d));
}

// ---- Leads ----
export function addLead(l: Omit<Lead, "id" | "createdAt" | "status">): Lead {
  const lead: Lead = {
    ...l,
    id: nextId("lead"),
    createdAt: new Date().toISOString(),
    status: "new",
  };
  db().leads.unshift(lead);
  return lead;
}
export function listLeads(merchantId: string): Lead[] {
  return db().leads.filter((l) => l.merchantId === merchantId);
}

// ---- LoRA jobs ----
export function addLoraJob(merchantId: string, label: string, imageCount: number): LoraJob {
  const job: LoraJob = {
    id: nextId("lora"),
    merchantId,
    label,
    status: "queued",
    imageCount,
    createdAt: new Date().toISOString(),
    progress: 0,
  };
  db().loraJobs.unshift(job);
  return job;
}
export function getLoraJob(id: string): LoraJob | undefined {
  return db().loraJobs.find((j) => j.id === id);
}
export function listLoraJobs(merchantId: string): LoraJob[] {
  return db().loraJobs.filter((j) => j.merchantId === merchantId);
}

// ---- Users / Team (M7) ----
export function getUserByEmail(email: string): User | undefined {
  const e = email.trim().toLowerCase();
  return db().users.find((u) => u.email.toLowerCase() === e);
}
export function listUsers(merchantId: string): User[] {
  return db().users.filter((u) => u.merchantId === merchantId);
}
export function addUser(
  merchantId: string,
  data: { email: string; name: string; role: Role; password: string },
): { ok: boolean; user?: User; error?: string } {
  if (getUserByEmail(data.email)) return { ok: false, error: "Bu e-posta zaten kayıtlı." };
  const user: User = {
    id: `user_${(db().seq += 1)}`,
    merchantId,
    email: data.email.trim().toLowerCase(),
    name: data.name.slice(0, 80),
    role: data.role,
    passwordHash: hashPassword(data.password),
  };
  db().users.push(user);
  return { ok: true, user };
}
export function updateUserRole(merchantId: string, userId: string, role: Role): boolean {
  const u = db().users.find((x) => x.id === userId && x.merchantId === merchantId);
  if (!u || u.role === "owner") return false; // owner rolü değiştirilemez
  u.role = role;
  return true;
}
export function removeUser(merchantId: string, userId: string): boolean {
  const d = db();
  const u = d.users.find((x) => x.id === userId && x.merchantId === merchantId);
  if (!u || u.role === "owner") return false; // owner silinemez
  d.users = d.users.filter((x) => x.id !== userId);
  return true;
}

// ---- Brand Guidelines (RAG) ----
export async function setGuidelines(
  merchantId: string, text: string,
): Promise<{ chunks: number; embedded: boolean } | undefined> {
  const m = getMerchant(merchantId);
  if (!m) return undefined;
  const clean = text.slice(0, 60000); // üst sınır
  const chunks = clean.trim() ? chunkText(clean) : [];
  // Semantik retrieval için chunk embeddings (anahtar yoksa boş → lexical fallback)
  const embeddings = chunks.length ? (await embedTexts(chunks)) ?? [] : [];
  m.guidelines = { text: clean, chunks, embeddings, updatedAt: new Date().toISOString() };
  return { chunks: chunks.length, embedded: embeddings.length === chunks.length && chunks.length > 0 };
}
export function getGuidelines(merchantId: string) {
  return getMerchant(merchantId)?.guidelines;
}

// ---- Studio option sets (M3) ----
export function getOptionSets(merchantId: string): MerchantOptionSet[] | undefined {
  return getMerchant(merchantId)?.optionSets;
}
/** Widget için: yalnızca açık setler ve içlerindeki açık seçenekler. */
export function enabledOptionSets(merchantId: string): MerchantOptionSet[] {
  const sets = getOptionSets(merchantId) ?? [];
  return sets
    .filter((s) => s.enabled)
    .map((s) => ({ ...s, options: s.options.filter((o) => o.enabled) }))
    .filter((s) => s.options.length > 0);
}
/** Set-level aç/kapat — yalnızca opsiyonel setlerde (çekirdek setler her zaman açık kalır). */
export function toggleSet(merchantId: string, key: OptionKey, enabled: boolean): boolean {
  if (!OPTIONAL_SET_KEYS.includes(key)) return false;
  const set = getOptionSets(merchantId)?.find((s) => s.key === key);
  if (!set) return false;
  set.enabled = enabled;
  return true;
}
export function toggleOption(merchantId: string, key: OptionKey, optionId: string, enabled: boolean): boolean {
  const set = getOptionSets(merchantId)?.find((s) => s.key === key);
  const opt = set?.options.find((o) => o.id === optionId);
  if (!opt) return false;
  opt.enabled = enabled;
  return true;
}
export function addCustomOption(
  merchantId: string, key: OptionKey,
  data: { label: string; hint: string; emoji?: string },
): MerchantOption | undefined {
  const set = getOptionSets(merchantId)?.find((s) => s.key === key);
  if (!set) return undefined;
  const id = `custom-${slug(data.label)}-${db().seq += 1}`;
  const opt: MerchantOption = {
    id, label: data.label.slice(0, 40),
    hint: (data.hint || data.label).slice(0, 120),
    emoji: data.emoji?.slice(0, 4) || "◆",
    enabled: true, custom: true,
  };
  set.options.push(opt);
  return opt;
}
function slug(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 24) || "opt";
}
/** id → hint (enrich için); custom seçenekler dahil. */
export function resolveHint(merchantId: string, key: OptionKey, id: string | null): string {
  if (!id) return "";
  const opt = getOptionSets(merchantId)?.find((s) => s.key === key)?.options.find((o) => o.id === id);
  return opt?.hint ?? id;
}
/** id → label (galeri/lead gösterimi için). */
export function resolveLabel(merchantId: string, key: OptionKey, id: string | null): string {
  if (!id) return "—";
  const opt = getOptionSets(merchantId)?.find((s) => s.key === key)?.options.find((o) => o.id === id);
  return opt?.label ?? id;
}

// ---- Analytics events ----
export function addEvent(merchantId: string, type: EventType, meta?: Record<string, string>): void {
  db().events.push({ merchantId, type, meta, at: new Date().toISOString() });
}
export function listEvents(merchantId: string): TrackEvent[] {
  return db().events.filter((e) => e.merchantId === merchantId);
}
