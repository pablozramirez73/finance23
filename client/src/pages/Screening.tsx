import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Filter, Save, Plus } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { toast } from "sonner";

interface FilterState {
  keyword: string;
  sector: string;
  minPrice: string;
  maxPrice: string;
  minVolume: string;
}

export default function Screening() {
  const { user } = useAuth();
  const [filters, setFilters] = useState<FilterState>({
    keyword: "",
    sector: "",
    minPrice: "",
    maxPrice: "",
    minVolume: "",
  });

  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [showResults, setShowResults] = useState(false);

  // Search stocks
  const searchQuery = trpc.stocks.search.useQuery(
    { keywords: filters.keyword },
    { enabled: filters.keyword.length > 1 && showResults }
  );

  // Add to watchlist mutation
  const addToWatchlist = trpc.watchlist.add.useMutation({
    onSuccess: () => {
      toast.success("Aggiunto alla watchlist!");
    },
    onError: () => {
      toast.error("Errore nell'aggiunta alla watchlist");
    },
  });

  // Save screening result
  const saveScreening = trpc.screening.save.useMutation({
    onSuccess: () => {
      toast.success("Screening salvato!");
    },
    onError: () => {
      toast.error("Errore nel salvataggio");
    },
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setShowResults(true);
  };

  const handleFilterChange = (key: keyof FilterState, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const handleSaveScreening = () => {
    if (!user) return;
    saveScreening.mutate({
      name: `Screening ${new Date().toLocaleDateString()}`,
      filters: filters as unknown as Record<string, unknown>,
      resultCount: searchResults.length,
    });
  };

  const handleAddToWatchlist = (stockId: number) => {
    addToWatchlist.mutate({ stockId });
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b border-border bg-card">
        <div className="container py-6">
          <h1 className="text-3xl font-bold text-foreground mb-2">Stock Screening</h1>
          <p className="text-muted-foreground font-light">
            Filtra e scopri titoli che corrispondono ai tuoi criteri di investimento
          </p>
        </div>
      </div>

      <div className="container py-8">
        <div className="grid lg:grid-cols-4 gap-8">
          {/* Filters Sidebar */}
          <div className="lg:col-span-1">
            <Card className="p-6 border border-border sticky top-8">
              <h2 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2">
                <Filter className="w-5 h-5" />
                Filtri
              </h2>

              <form onSubmit={handleSearch} className="space-y-4">
                {/* Keyword Search */}
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Ricerca Titolo
                  </label>
                  <Input
                    type="text"
                    placeholder="es. AAPL, MSFT"
                    value={filters.keyword}
                    onChange={(e) => handleFilterChange("keyword", e.target.value)}
                    className="w-full"
                  />
                </div>

                {/* Sector Filter */}
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Settore
                  </label>
                  <Select value={filters.sector} onValueChange={(value) => handleFilterChange("sector", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Seleziona settore" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">Tutti i settori</SelectItem>
                      <SelectItem value="technology">Tecnologia</SelectItem>
                      <SelectItem value="finance">Finanza</SelectItem>
                      <SelectItem value="healthcare">Sanità</SelectItem>
                      <SelectItem value="energy">Energia</SelectItem>
                      <SelectItem value="consumer">Consumo</SelectItem>
                      <SelectItem value="industrial">Industria</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Price Range */}
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Prezzo (€)
                  </label>
                  <div className="flex gap-2">
                    <Input
                      type="number"
                      placeholder="Min"
                      value={filters.minPrice}
                      onChange={(e) => handleFilterChange("minPrice", e.target.value)}
                      className="flex-1"
                    />
                    <Input
                      type="number"
                      placeholder="Max"
                      value={filters.maxPrice}
                      onChange={(e) => handleFilterChange("maxPrice", e.target.value)}
                      className="flex-1"
                    />
                  </div>
                </div>

                {/* Volume Filter */}
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Volume Minimo
                  </label>
                  <Input
                    type="number"
                    placeholder="es. 1000000"
                    value={filters.minVolume}
                    onChange={(e) => handleFilterChange("minVolume", e.target.value)}
                    className="w-full"
                  />
                </div>

                {/* Action Buttons */}
                <div className="pt-4 space-y-2">
                  <Button type="submit" className="w-full">
                    <Search className="w-4 h-4 mr-2" />
                    Cerca
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full"
                    onClick={handleSaveScreening}
                  >
                    <Save className="w-4 h-4 mr-2" />
                    Salva Screening
                  </Button>
                </div>
              </form>
            </Card>
          </div>

          {/* Results */}
          <div className="lg:col-span-3">
            {showResults && searchQuery.isLoading ? (
              <Card className="p-12 text-center border border-border">
                <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
                <p className="text-muted-foreground">Ricerca in corso...</p>
              </Card>
            ) : showResults && searchQuery.data && searchQuery.data.length > 0 ? (
              <Card className="border border-border overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="table-minimal">
                    <thead>
                      <tr>
                        <th>Simbolo</th>
                        <th>Nome</th>
                        <th>Tipo</th>
                        <th>Regione</th>
                        <th>Match</th>
                        <th>Azioni</th>
                      </tr>
                    </thead>
                    <tbody>
                      {searchQuery.data.map((stock: any) => (
                        <tr key={stock.symbol}>
                          <td className="font-bold text-primary">{stock.symbol}</td>
                          <td>{stock.name}</td>
                          <td>
                            <span className="badge-minimal">{stock.type}</span>
                          </td>
                          <td>{stock.region}</td>
                          <td>
                            <span className="badge-secondary">{stock.matchScore}</span>
                          </td>
                          <td>
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleAddToWatchlist(stock.symbol)}
                              >
                                <Plus className="w-4 h-4" />
                              </Button>
                              <Button size="sm" variant="outline">
                                Dettagli
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            ) : showResults ? (
              <Card className="p-12 text-center border border-border">
                <Search className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
                <p className="text-muted-foreground">Nessun risultato trovato</p>
                <p className="text-sm text-muted-foreground mt-2">
                  Prova a modificare i filtri e ricerca di nuovo
                </p>
              </Card>
            ) : (
              <Card className="p-12 text-center border border-border">
                <Filter className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
                <p className="text-muted-foreground">Imposta i filtri e avvia la ricerca</p>
                <p className="text-sm text-muted-foreground mt-2">
                  Usa i filtri a sinistra per trovare titoli che corrispondono ai tuoi criteri
                </p>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
