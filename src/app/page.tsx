import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { StepProgress } from "@/components/studio/StepProgress";

export default function Home() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-9">
      {/* Hero — Words to Gold */}
      <section className="text-center py-9">
        <p className="text-gold text-sm uppercase mb-3">Talaria</p>
        <h1 className="font-display text-5xl leading-tight mb-4">
          Words to <span className="text-gold">Gold</span>
        </h1>
        <p className="text-muted text-lg max-w-2xl mx-auto mb-6">
          Kuyumcular için gömülebilir AI tasarım motoru. Son tüketici prompt
          yazmadan, adım adım seçimlerle hayalindeki takıyı vitrin kalitesinde
          görür — markanızın tasarım genetiğiyle.
        </p>
        <div className="flex items-center justify-center gap-3">
          <a href="/embed/demo">
            <Button variant="primary" size="lg">Demoyu Dene</Button>
          </a>
          <a href="/pricing">
            <Button variant="secondary" size="lg">Markanı Bağla</Button>
          </a>
        </div>
      </section>

      {/* Nasıl çalışır — guided akış önizlemesi */}
      <section className="py-8">
        <div className="flex justify-center mb-6">
          <StepProgress
            steps={["Metal", "Stil", "Taş", "Dilek", "Render"]}
            current={2}
          />
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {[
            { t: "Adım adım seç", d: "Metal, stil ve taşı görsel kartlarla seç. Prompt yok." },
            { t: "Niyet altına dönüşür", d: "gpt-4o-mini seçimlerini zengin bir tasarım brief'ine çevirir." },
            { t: "Vitrin render'ı", d: "Flux.1 Dev ile saniyeler içinde vitrin kalitesinde görsel." },
          ].map((c) => (
            <Card key={c.t} elevated>
              <h3 className="font-display text-xl mb-2 text-gold">{c.t}</h3>
              <p className="text-muted">{c.d}</p>
            </Card>
          ))}
        </div>
      </section>
    </main>
  );
}
