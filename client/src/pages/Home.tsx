import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { TrendingUp, Search, Zap, Eye, Bell, BarChart3 } from "lucide-react";
import { getLoginUrl } from "@/const";
import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";

export default function Home() {
  const { user, isAuthenticated } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [, navigate] = useLocation();

  const searchStocks = trpc.stocks.search.useQuery(
    { keywords: searchQuery },
    { enabled: searchQuery.length > 0 }
  );

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/screening?search=${encodeURIComponent(searchQuery)}`);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background">
        {/* Navigation */}
        <nav className="border-b border-border bg-card">
          <div className="container flex items-center justify-between py-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-primary-foreground" />
              </div>
              <span className="text-xl font-bold text-foreground">Finance Screener</span>
            </div>
            <Button onClick={() => (window.location.href = getLoginUrl())}>
              Accedi
            </Button>
          </div>
        </nav>

        {/* Hero Section */}
        <section className="py-20 md:py-32">
          <div className="container">
            <div className="max-w-2xl mx-auto text-center">
              <h1 className="text-5xl md:text-6xl font-bold text-foreground mb-6 leading-tight">
                Screening di Titoli di Borsa Intelligente
              </h1>
              <p className="text-xl text-muted-foreground mb-8 font-light">
                Scopri opportunità di investimento con filtri personalizzabili, analisi grafiche avanzate e notifiche in tempo reale.
              </p>

              {/* Search Bar */}
              <form onSubmit={handleSearch} className="mb-12">
                <div className="flex gap-2">
                  <div className="flex-1 relative">
                    <Search className="absolute left-4 top-3 w-5 h-5 text-muted-foreground" />
                    <Input
                      type="text"
                      placeholder="Cerca un titolo (es. AAPL, MSFT)..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-12 py-3 text-base"
                    />
                  </div>
                  <Button type="submit" className="px-8">
                    Cerca
                  </Button>
                </div>
              </form>

              {/* CTA Buttons */}
              <div className="flex gap-4 justify-center">
                <Button
                  onClick={() => (window.location.href = getLoginUrl())}
                  className="px-8 py-3 text-base"
                >
                  Inizia Gratis
                </Button>
                <Button variant="outline" className="px-8 py-3 text-base">
                  Scopri di Più
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-20 bg-card border-t border-border">
          <div className="container">
            <div className="section-header">
              <div>
                <h2 className="section-title">Caratteristiche Principali</h2>
                <p className="section-subtitle">Tutto ciò che serve per fare screening efficace</p>
              </div>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              {/* Feature 1 */}
              <Card className="p-6 border border-border hover:shadow-md transition-shadow">
                <div className="w-12 h-12 rounded-lg bg-primary bg-opacity-20 flex items-center justify-center mb-4">
                  <Search className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-lg font-bold text-foreground mb-2">Screening Avanzato</h3>
                <p className="text-muted-foreground font-light">
                  Filtra titoli per prezzo, volume, capitalizzazione di mercato, settore e altri parametri.
                </p>
              </Card>

              {/* Feature 2 */}
              <Card className="p-6 border border-border hover:shadow-md transition-shadow">
                <div className="w-12 h-12 rounded-lg bg-secondary bg-opacity-20 flex items-center justify-center mb-4">
                  <BarChart3 className="w-6 h-6 text-secondary" />
                </div>
                <h3 className="text-lg font-bold text-foreground mb-2">Grafici Interattivi</h3>
                <p className="text-muted-foreground font-light">
                  Visualizza dati con grafici a candele, linee e istogrammi per analisi tecnica completa.
                </p>
              </Card>

              {/* Feature 3 */}
              <Card className="p-6 border border-border hover:shadow-md transition-shadow">
                <div className="w-12 h-12 rounded-lg bg-primary bg-opacity-20 flex items-center justify-center mb-4">
                  <Eye className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-lg font-bold text-foreground mb-2">Watchlist Personale</h3>
                <p className="text-muted-foreground font-light">
                  Salva i tuoi titoli preferiti e monitora le loro performance in tempo reale.
                </p>
              </Card>

              {/* Feature 4 */}
              <Card className="p-6 border border-border hover:shadow-md transition-shadow">
                <div className="w-12 h-12 rounded-lg bg-secondary bg-opacity-20 flex items-center justify-center mb-4">
                  <Bell className="w-6 h-6 text-secondary" />
                </div>
                <h3 className="text-lg font-bold text-foreground mb-2">Notifiche Smart</h3>
                <p className="text-muted-foreground font-light">
                  Ricevi alert su variazioni di prezzo e condizioni di mercato che ti interessano.
                </p>
              </Card>

              {/* Feature 5 */}
              <Card className="p-6 border border-border hover:shadow-md transition-shadow">
                <div className="w-12 h-12 rounded-lg bg-primary bg-opacity-20 flex items-center justify-center mb-4">
                  <Zap className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-lg font-bold text-foreground mb-2">Dati in Tempo Reale</h3>
                <p className="text-muted-foreground font-light">
                  Accedi a dati finanziari aggiornati costantemente da fonti affidabili.
                </p>
              </Card>

              {/* Feature 6 */}
              <Card className="p-6 border border-border hover:shadow-md transition-shadow">
                <div className="w-12 h-12 rounded-lg bg-secondary bg-opacity-20 flex items-center justify-center mb-4">
                  <TrendingUp className="w-6 h-6 text-secondary" />
                </div>
                <h3 className="text-lg font-bold text-foreground mb-2">Analisi Storica</h3>
                <p className="text-muted-foreground font-light">
                  Studia i trend storici e identifica pattern di mercato significativi.
                </p>
              </Card>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20">
          <div className="container text-center">
            <h2 className="text-4xl font-bold text-foreground mb-4">Pronto a iniziare?</h2>
            <p className="text-xl text-muted-foreground mb-8 font-light">
              Unisciti a migliaia di investitori che usano Finance Screener per prendere decisioni migliori.
            </p>
            <Button
              onClick={() => (window.location.href = getLoginUrl())}
              className="px-8 py-3 text-base"
            >
              Accedi Gratuitamente
            </Button>
          </div>
        </section>

        {/* Footer */}
        <footer className="border-t border-border bg-card py-8">
          <div className="container text-center text-muted-foreground text-sm font-light">
            <p>&copy; 2026 Finance Screener. Tutti i diritti riservati.</p>
          </div>
        </footer>
      </div>
    );
  }

  // Authenticated view - Dashboard redirect
  return (
    <div className="min-h-screen bg-background">
      <div className="container py-20 text-center">
        <h1 className="text-4xl font-bold text-foreground mb-4">Benvenuto, {user?.name}!</h1>
        <p className="text-xl text-muted-foreground mb-8 font-light">
          Accedi al tuo dashboard per iniziare lo screening.
        </p>
        <Button onClick={() => navigate("/dashboard")} className="px-8 py-3 text-base">
          Vai al Dashboard
        </Button>
      </div>
    </div>
  );
}
