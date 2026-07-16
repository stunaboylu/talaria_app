/**
 * DEMO — sahte bir kuyumcu sitesi. Talaria'nın parçası DEĞİL; chatbox launcher'ın
 * üçüncü-parti bir sitede nasıl göründüğünü test etmek için. Sayfanın sonundaki tek
 * satır <script>, gerçek bir kuyumcunun sitesine ekleyeceği kodun aynısıdır.
 */
export const metadata = { title: "Élégance Kuyumcu — Demo" };

const PRODUCTS = [
  { name: "Solitaire Yüzük", price: "₺48.000", emoji: "💍" },
  { name: "Zümrüt Kolye", price: "₺72.500", emoji: "💚" },
  { name: "Pırlanta Küpe", price: "₺36.900", emoji: "💎" },
  { name: "Altın Bileklik", price: "₺29.000", emoji: "✨" },
];

export default function DemoSite() {
  return (
    <div style={{ minHeight: "100vh", background: "#faf7f2", color: "#1a1a1a", fontFamily: "Georgia, serif" }}>
      {/* Header */}
      <header style={{ borderBottom: "1px solid #e6e0d4", padding: "20px 24px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ fontSize: 24, letterSpacing: 2 }}>ÉLÉGANCE</span>
        <nav style={{ display: "flex", gap: 24, fontFamily: "system-ui, sans-serif", fontSize: 14, color: "#555" }}>
          <span>Koleksiyonlar</span><span>Nişan</span><span>Hakkımızda</span><span>İletişim</span>
        </nav>
      </header>

      {/* Hero */}
      <section style={{ textAlign: "center", padding: "72px 24px 48px" }}>
        <p style={{ fontFamily: "system-ui, sans-serif", fontSize: 13, letterSpacing: 3, color: "#a08a3c", textTransform: "uppercase" }}>1968'den beri</p>
        <h1 style={{ fontSize: 44, margin: "12px 0", fontWeight: 400 }}>Zarafetin Zaman Ötesi Hâli</h1>
        <p style={{ fontFamily: "system-ui, sans-serif", color: "#666", maxWidth: 520, margin: "0 auto" }}>
          El işçiliğiyle üretilen özel tasarım mücevherler. Aklınızdaki tasarımı mı arıyorsunuz?
          Sağ alttaki <strong>Talaria</strong> balonundan hayalinizi tasarlayın.
        </p>
      </section>

      {/* Ürünler */}
      <section style={{ maxWidth: 960, margin: "0 auto", padding: "0 24px 80px", display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 24 }}>
        {PRODUCTS.map((p) => (
          <div key={p.name} style={{ background: "#fff", border: "1px solid #ece6da", borderRadius: 12, padding: 24, textAlign: "center" }}>
            <div style={{ fontSize: 48 }}>{p.emoji}</div>
            <h3 style={{ margin: "12px 0 4px", fontWeight: 400, fontSize: 18 }}>{p.name}</h3>
            <p style={{ fontFamily: "system-ui, sans-serif", color: "#a08a3c" }}>{p.price}</p>
          </div>
        ))}
      </section>

      <footer style={{ borderTop: "1px solid #e6e0d4", padding: "24px", textAlign: "center", fontFamily: "system-ui, sans-serif", fontSize: 13, color: "#888" }}>
        © 2026 Élégance Kuyumcu — Demo site (Talaria chatbox entegrasyonu)
      </footer>

      {/* ↓↓↓ Kuyumcunun sitesine eklediği TEK SATIR — Talaria chatbox launcher ↓↓↓ */}
      <script
        async
        src="/embed.js"
        data-merchant="demo"
        data-position="right"
        data-label="Hayalindeki takıyı tasarla ✨"
      />
    </div>
  );
}
