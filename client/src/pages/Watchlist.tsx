import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Eye, Trash2, TrendingUp, TrendingDown } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { toast } from "sonner";

export default function Watchlist() {
  const { user, isAuthenticated } = useAuth();
  const [selectedStock, setSelectedStock] = useState<any>(null);

  // Fetch watchlist
  const watchlistQuery = trpc.watchlist.list.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  // Remove from watchlist
  const removeFromWatchlist = trpc.watchlist.remove.useMutation({
    onSuccess: () => {
      toast.success("Rimosso dalla watchlist");
      watchlistQuery.refetch();
    },
    onError: () => {
      toast.error("Errore nella rimozione");
    },
  });

  // Fetch stock quote when selected
  const quoteQuery = trpc.stocks.getQuote.useQuery(
    { symbol: selectedStock?.symbol || "" },
    { enabled: !!selectedStock }
  );

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="p-8 text-center border border-border">
          <p className="text-muted-foreground">Accedi per visualizzare la tua watchlist</p>
        </Card>
      </div>
    );
  }

  const watchlistItems = watchlistQuery.data || [];
  const isLoading = watchlistQuery.isLoading;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b border-border bg-card">
        <div className="container py-6">
          <h1 className="text-3xl font-bold text-foreground mb-2">La Mia Watchlist</h1>
          <p className="text-muted-foreground font-light">
            Monitora i tuoi titoli preferiti e le loro performance
          </p>
        </div>
      </div>

      <div className="container py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Watchlist Items */}
          <div className="lg:col-span-2">
            {isLoading ? (
              <Card className="p-12 text-center border border-border">
                <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
                <p className="text-muted-foreground">Caricamento watchlist...</p>
              </Card>
            ) : watchlistItems.length > 0 ? (
              <div className="space-y-4">
                {watchlistItems.map((item: any) => (
                  <Card
                    key={item.id}
                    className={`p-4 border cursor-pointer transition-all ${
                      selectedStock?.id === item.id
                        ? "border-primary bg-primary bg-opacity-5"
                        : "border-border hover:border-primary"
                    }`}
                    onClick={() => setSelectedStock(item)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-lg font-bold text-foreground">
                            {item.symbol || "N/A"}
                          </h3>
                          <span className="text-sm text-muted-foreground">
                            {item.name || "Stock"}
                          </span>
                        </div>
                        {item.notes && (
                          <p className="text-sm text-muted-foreground">{item.notes}</p>
                        )}
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={(e) => {
                          e.stopPropagation();
                          removeFromWatchlist.mutate({ stockId: item.stockId });
                        }}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="p-12 text-center border border-border">
                <Eye className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
                <p className="text-muted-foreground">La tua watchlist è vuota</p>
                <p className="text-sm text-muted-foreground mt-2">
                  Aggiungi titoli dalla pagina di screening per monitorarli
                </p>
              </Card>
            )}
          </div>

          {/* Stock Details */}
          <div className="lg:col-span-1">
            {selectedStock ? (
              <Card className="p-6 border border-border sticky top-8">
                <h2 className="text-xl font-bold text-foreground mb-4">
                  {selectedStock.symbol}
                </h2>

                {quoteQuery.isLoading ? (
                  <div className="text-center py-8">
                    <div className="animate-spin w-6 h-6 border-4 border-primary border-t-transparent rounded-full mx-auto"></div>
                  </div>
                ) : quoteQuery.data ? (
                  <div className="space-y-4">
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Prezzo Attuale</p>
                      <p className="text-2xl font-bold text-foreground">
                        €{quoteQuery.data.price?.toFixed(2) || "N/A"}
                      </p>
                    </div>

                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Variazione</p>
                      <div
                        className={`flex items-center gap-2 ${
                          quoteQuery.data.change >= 0 ? "text-green-600" : "text-red-600"
                        }`}
                      >
                        {quoteQuery.data.change >= 0 ? (
                          <TrendingUp className="w-4 h-4" />
                        ) : (
                          <TrendingDown className="w-4 h-4" />
                        )}
                        <span className="font-bold">
                          {quoteQuery.data.change >= 0 ? "+" : ""}
                          {quoteQuery.data.change?.toFixed(2) || "N/A"} (
                          {quoteQuery.data.changePercent?.toFixed(2) || "N/A"}%)
                        </span>
                      </div>
                    </div>

                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Volume</p>
                      <p className="font-medium text-foreground">
                        {quoteQuery.data.volume?.toLocaleString() || "N/A"}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-border">
                      <Button className="w-full">
                        Visualizza Grafici
                      </Button>
                    </div>
                  </div>
                ) : (
                  <p className="text-muted-foreground text-center py-8">
                    Dati non disponibili
                  </p>
                )}
              </Card>
            ) : (
              <Card className="p-6 border border-border text-center">
                <Eye className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
                <p className="text-muted-foreground">
                  Seleziona un titolo per visualizzare i dettagli
                </p>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
