import "server-only";
import { listEvents, type EventType } from "./store";
import { CATALOG } from "@/lib/catalog";
import { variableCostPerRequest } from "./costs";

/**
 * Analytics aggregation (product-spec.md M6). Gerçek event'leri (store) 30-günlük
 * sentetik baseline üstüne ekler; böylece ekran ilk açılışta anlamlı, kullanımla canlanır.
 * PRODÜKSİYON: event-tabanlı warehouse / funnel (playbook observability).
 */

export interface FunnelStage { key: string; label: string; count: number }
export interface ChoiceBar { id: string; label: string; count: number }
export interface Analytics {
  funnel: FunnelStage[];
  choices: { metal: ChoiceBar[]; style: ChoiceBar[]; stone: ChoiceBar[] };
  cost: { renders: number; totalCost: number; costPerLead: number; leads: number };
}

// Sentetik baseline (son 30 gün) — funnel aşamaları azalan.
const BASELINE_FUNNEL: Record<string, number> = {
  chatbox_open: 1180, widget_open: 1000, step_type: 910, step_metal: 820, step_style: 690,
  step_stone: 610, render_done: 540, lead_created: 74,
};

// Baseline seçim dağılımları (render_done bazında ~540).
const BASELINE_CHOICES: Record<string, Record<string, number>> = {
  metal: { "rose-gold": 227, "yellow-gold": 151, "white-gold": 108, platinum: 54 },
  style: { vintage: 205, solitaire: 178, minimal: 92, statement: 65 },
  stone: { emerald: 157, diamond: 189, sapphire: 118, ruby: 76 },
};

const FUNNEL_LABELS: { key: EventType; label: string }[] = [
  { key: "chatbox_open", label: "Baloncuk" },
  { key: "widget_open", label: "Açılış" },
  { key: "step_type", label: "Tür" },
  { key: "step_metal", label: "Metal" },
  { key: "step_style", label: "Stil" },
  { key: "step_stone", label: "Taş" },
  { key: "render_done", label: "Render" },
  { key: "lead_created", label: "Lead" },
];

export function getAnalytics(merchantId: string): Analytics {
  const events = listEvents(merchantId);

  // Funnel: baseline + gerçek
  const funnel = FUNNEL_LABELS.map(({ key, label }) => ({
    key,
    label,
    count: BASELINE_FUNNEL[key] + events.filter((e) => e.type === key).length,
  }));

  // Seçim dağılımı: baseline + render_done meta
  const choices = (["metal", "style", "stone"] as const).reduce(
    (acc, dim) => {
      const set = CATALOG.find((s) => s.key === dim)!;
      acc[dim] = set.options.map((o) => ({
        id: o.id,
        label: o.label,
        count:
          (BASELINE_CHOICES[dim][o.id] ?? 0) +
          events.filter((e) => e.type === "render_done" && e.meta?.[dim] === o.id).length,
      })).sort((a, b) => b.count - a.count);
      return acc;
    },
    {} as Analytics["choices"],
  );

  const renders = funnel.find((f) => f.key === "render_done")!.count;
  const leads = funnel.find((f) => f.key === "lead_created")!.count;
  // EUR, GCP dahil: Gemini render (~2 varyasyon) + Cloud Run + egress. Bkz. costs.ts.
  const AVG_RENDER_COST = variableCostPerRequest(2);
  const totalCost = Number((renders * AVG_RENDER_COST).toFixed(2));
  const costPerLead = leads > 0 ? Number((totalCost / leads).toFixed(2)) : 0;

  return { funnel, choices, cost: { renders, totalCost, costPerLead, leads } };
}
