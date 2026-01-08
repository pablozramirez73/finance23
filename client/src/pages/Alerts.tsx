import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Bell, Plus, Trash2, Check } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { toast } from "sonner";

export default function Alerts() {
  const { user, isAuthenticated } = useAuth();
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    symbol: "",
    alertType: "price_above" as const,
    targetValue: "",
  });

  // Fetch alerts
  const alertsQuery = trpc.alerts.list.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  // Create alert
  const createAlert = trpc.alerts.create.useMutation({
    onSuccess: () => {
      toast.success("Alert creato!");
      setFormData({ symbol: "", alertType: "price_above", targetValue: "" });
      setShowForm(false);
      alertsQuery.refetch();
    },
    onError: () => {
      toast.error("Errore nella creazione dell'alert");
    },
  });

  // Update alert
  const updateAlert = trpc.alerts.update.useMutation({
    onSuccess: () => {
      toast.success("Alert aggiornato!");
      alertsQuery.refetch();
    },
    onError: () => {
      toast.error("Errore nell'aggiornamento");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.symbol || !formData.targetValue) {
      toast.error("Compila tutti i campi");
      return;
    }
    createAlert.mutate({
      stockId: parseInt(formData.symbol) || 0,
      alertType: formData.alertType,
      targetValue: parseFloat(formData.targetValue),
    });
  };

  const handleToggleAlert = (alertId: number, isActive: number) => {
    updateAlert.mutate({
      alertId,
      isActive: isActive === 1 ? 0 : 1,
    });
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="p-8 text-center border border-border">
          <p className="text-muted-foreground">Accedi per gestire i tuoi alert</p>
        </Card>
      </div>
    );
  }

  const alerts = alertsQuery.data || [];
  const isLoading = alertsQuery.isLoading;

  const getAlertTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      price_above: "Prezzo sopra",
      price_below: "Prezzo sotto",
      volume_spike: "Picco di volume",
      pe_ratio: "PE Ratio",
    };
    return labels[type] || type;
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b border-border bg-card">
        <div className="container py-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground mb-2">I Miei Alert</h1>
            <p className="text-muted-foreground font-light">
              Ricevi notifiche quando le condizioni di mercato corrispondono ai tuoi criteri
            </p>
          </div>
          <Button onClick={() => setShowForm(!showForm)}>
            <Plus className="w-4 h-4 mr-2" />
            Nuovo Alert
          </Button>
        </div>
      </div>

      <div className="container py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Create Alert Form */}
          {showForm && (
            <div className="lg:col-span-1">
              <Card className="p-6 border border-border sticky top-8">
                <h2 className="text-lg font-bold text-foreground mb-4">Crea Nuovo Alert</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      Simbolo Titolo
                    </label>
                    <Input
                      type="text"
                      placeholder="es. AAPL"
                      value={formData.symbol}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, symbol: e.target.value }))
                      }
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      Tipo di Alert
                    </label>
                    <Select
                      value={formData.alertType}
                      onValueChange={(value: any) =>
                        setFormData((prev) => ({ ...prev, alertType: value }))
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="price_above">Prezzo sopra</SelectItem>
                        <SelectItem value="price_below">Prezzo sotto</SelectItem>
                        <SelectItem value="volume_spike">Picco di volume</SelectItem>
                        <SelectItem value="pe_ratio">PE Ratio</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      Valore Target
                    </label>
                    <Input
                      type="number"
                      step="0.01"
                      placeholder="es. 150.50"
                      value={formData.targetValue}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, targetValue: e.target.value }))
                      }
                    />
                  </div>

                  <div className="flex gap-2 pt-4">
                    <Button type="submit" className="flex-1">
                      Crea Alert
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      className="flex-1"
                      onClick={() => setShowForm(false)}
                    >
                      Annulla
                    </Button>
                  </div>
                </form>
              </Card>
            </div>
          )}

          {/* Alerts List */}
          <div className={showForm ? "lg:col-span-2" : "lg:col-span-3"}>
            {isLoading ? (
              <Card className="p-12 text-center border border-border">
                <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
                <p className="text-muted-foreground">Caricamento alert...</p>
              </Card>
            ) : alerts.length > 0 ? (
              <div className="space-y-4">
                {alerts.map((alert: any) => (
                  <Card
                    key={alert.id}
                    className="p-4 border border-border hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <div className="w-10 h-10 rounded-lg bg-primary bg-opacity-20 flex items-center justify-center">
                            <Bell className="w-5 h-5 text-primary" />
                          </div>
                          <div>
                            <h3 className="font-bold text-foreground">
                              {getAlertTypeLabel(alert.alertType)}
                            </h3>
                            <p className="text-sm text-muted-foreground">
                              {alert.targetValue && `Valore: €${alert.targetValue}`}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {alert.triggered ? (
                          <span className="badge-secondary flex items-center gap-1">
                            <Check className="w-3 h-3" />
                            Attivato
                          </span>
                        ) : (
                          <span className="badge-minimal">Attivo</span>
                        )}

                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            handleToggleAlert(alert.id, alert.isActive)
                          }
                        >
                          {alert.isActive ? "Disattiva" : "Attiva"}
                        </Button>

                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            // TODO: Implement delete
                          }}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="p-12 text-center border border-border">
                <Bell className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
                <p className="text-muted-foreground">Non hai ancora creato alert</p>
                <p className="text-sm text-muted-foreground mt-2">
                  Crea il tuo primo alert per ricevere notifiche su condizioni di mercato specifiche
                </p>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
