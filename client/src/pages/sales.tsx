import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/data-table";
import { SaleForm } from "@/components/sale-form";
import { CategoryBadge } from "@/components/status-badge";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/lib/auth";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Plus, TrendingUp, Euro, Calendar, Building2, FileText, User } from "lucide-react";
import { format } from "date-fns";
import { it } from "date-fns/locale";
import type { Sale, Client, Quote } from "@shared/schema";

type SaleWithUsername = Sale & { username?: string };
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Edit, Trash2 } from "lucide-react";

export default function Sales() {
  const { toast } = useToast();
  const { isAdmin } = useAuth();
  const [formOpen, setFormOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [selectedSale, setSelectedSale] = useState<SaleWithUsername | null>(null);

  const { data: sales = [], isLoading } = useQuery<SaleWithUsername[]>({
    queryKey: ["/api/sales"],
  });

  const { data: clients = [] } = useQuery<Client[]>({
    queryKey: ["/api/clients"],
  });

  const { data: quotes = [] } = useQuery<Quote[]>({
    queryKey: ["/api/quotes"],
  });

  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      return apiRequest("POST", "/api/sales", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sales"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
      setFormOpen(false);
      toast({
        title: "Vendita registrata",
        description: "La vendita è stata registrata con successo.",
      });
    },
    onError: () => {
      toast({
        title: "Errore",
        description: "Si è verificato un errore durante la registrazione.",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (data: any) => {
      return apiRequest("PATCH", `/api/sales/${selectedSale?.id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sales"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
      setFormOpen(false);
      setSelectedSale(null);
      toast({
        title: "Vendita aggiornata",
        description: "Le modifiche sono state salvate con successo.",
      });
    },
    onError: () => {
      toast({
        title: "Errore",
        description: "Si è verificato un errore durante l'aggiornamento.",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("DELETE", `/api/sales/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sales"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
      setDetailOpen(false);
      setSelectedSale(null);
      toast({
        title: "Vendita eliminata",
        description: "La vendita è stata eliminata con successo.",
      });
    },
    onError: () => {
      toast({
        title: "Errore",
        description: "Si è verificato un errore durante l'eliminazione.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = async (data: any) => {
    if (selectedSale) {
      await updateMutation.mutateAsync(data);
    } else {
      await createMutation.mutateAsync(data);
    }
  };

  const handleView = (sale: Sale) => {
    setSelectedSale(sale);
    setDetailOpen(true);
  };

  const handleEdit = (sale?: Sale) => {
    if (sale) {
      setSelectedSale(sale);
    }
    setDetailOpen(false);
    setFormOpen(true);
  };

  const handleDelete = (sale?: Sale) => {
    const toDelete = sale || selectedSale;
    if (toDelete && confirm(`Sei sicuro di voler eliminare la vendita ${toDelete.saleNumber}?`)) {
      deleteMutation.mutate(toDelete.id);
    }
  };

  const getClientName = (clientId: string) => {
    const client = clients.find((c) => c.id === clientId);
    return client ? client.companyName : "Cliente sconosciuto";
  };

  const getQuoteNumber = (quoteId: string | null) => {
    if (!quoteId) return null;
    const quote = quotes.find((q) => q.id === quoteId);
    return quote ? quote.quoteNumber : null;
  };

  const formatCurrency = (amount: string | null) => {
    if (!amount) return "-";
    return new Intl.NumberFormat("it-IT", {
      style: "currency",
      currency: "EUR",
      minimumFractionDigits: 0,
    }).format(parseFloat(amount));
  };

  const nextSaleNumber = `VEN-${String(sales.length + 1).padStart(3, "0")}`;

  // Calculate totals
  const totalSales = sales.reduce((sum, sale) => sum + parseFloat(sale.amount), 0);
  const totalCommissions = sales.reduce(
    (sum, sale) => sum + (sale.commission ? parseFloat(sale.commission) : 0),
    0
  );

  const baseColumns = [
    {
      key: "saleNumber",
      header: "N. Vendita",
      render: (sale: SaleWithUsername) => (
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-md bg-green-500/10">
            <TrendingUp className="h-4 w-4 text-green-600 dark:text-green-400" />
          </div>
          <div>
            <p className="font-medium">{sale.saleNumber}</p>
            <p className="text-xs text-muted-foreground truncate max-w-[150px]">
              {sale.title}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: "clientId",
      header: "Cliente",
      render: (sale: SaleWithUsername) => (
        <span className="text-sm">{getClientName(sale.clientId)}</span>
      ),
    },
    {
      key: "category",
      header: "Categoria",
      render: (sale: SaleWithUsername) => <CategoryBadge category={sale.category} />,
    },
    {
      key: "amount",
      header: "Importo",
      className: "text-right",
      render: (sale: SaleWithUsername) => (
        <span className="font-mono font-semibold text-green-600 dark:text-green-400">
          {formatCurrency(sale.amount)}
        </span>
      ),
    },
    {
      key: "commission",
      header: "Commissione",
      className: "text-right",
      render: (sale: SaleWithUsername) => (
        <span className="font-mono text-sm">
          {formatCurrency(sale.commission)}
        </span>
      ),
    },
    {
      key: "saleDate",
      header: "Data",
      render: (sale: SaleWithUsername) => (
        <span className="text-sm text-muted-foreground">
          {format(new Date(sale.saleDate), "d MMM yyyy", { locale: it })}
        </span>
      ),
    },
  ];

  const venditorColumn = {
    key: "username",
    header: "Venditore",
    render: (sale: SaleWithUsername) => (
      <div className="flex items-center gap-2">
        <User className="h-4 w-4 text-muted-foreground" />
        <span className="text-sm">{sale.username || "-"}</span>
      </div>
    ),
  };

  const columns = isAdmin 
    ? [...baseColumns.slice(0, 2), venditorColumn, ...baseColumns.slice(2)]
    : baseColumns;

  return (
    <div className="p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-semibold" data-testid="text-sales-title">
            Vendite
          </h1>
          <p className="text-muted-foreground mt-1">
            Registra e monitora le vendite concluse
          </p>
        </div>
        <Button
          onClick={() => {
            setSelectedSale(null);
            setFormOpen(true);
          }}
          data-testid="button-new-sale"
        >
          <Plus className="h-4 w-4 mr-2" />
          Nuova Vendita
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="rounded-lg border bg-card p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-500/10">
              <TrendingUp className="h-5 w-5 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Totale Vendite</p>
              <p className="text-xl font-bold font-mono text-green-600 dark:text-green-400">
                {formatCurrency(totalSales.toString())}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-lg border bg-card p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-500/10">
              <Euro className="h-5 w-5 text-amber-600 dark:text-amber-400" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Commissioni Totali</p>
              <p className="text-xl font-bold font-mono text-amber-600 dark:text-amber-400">
                {formatCurrency(totalCommissions.toString())}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-lg border bg-card p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-500/10">
              <FileText className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Numero Vendite</p>
              <p className="text-xl font-bold font-mono">{sales.length}</p>
            </div>
          </div>
        </div>
      </div>

      <DataTable
        title="Elenco Vendite"
        icon={<TrendingUp className="h-5 w-5 text-primary" />}
        data={sales}
        columns={columns}
        isLoading={isLoading}
        searchPlaceholder="Cerca vendite..."
        onView={handleView}
        onEdit={handleEdit}
        onDelete={handleDelete}
        emptyMessage="Nessuna vendita registrata"
        emptyIcon={<TrendingUp className="h-12 w-12 text-muted-foreground/50" />}
      />

      <SaleForm
        open={formOpen}
        onOpenChange={(open) => {
          setFormOpen(open);
          if (!open) setSelectedSale(null);
        }}
        sale={selectedSale}
        clients={clients}
        quotes={quotes}
        onSubmit={handleSubmit}
        isSubmitting={createMutation.isPending || updateMutation.isPending}
        nextSaleNumber={nextSaleNumber}
      />

      {/* Sale Detail Dialog */}
      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-md bg-green-500/10">
                  <TrendingUp className="h-5 w-5 text-green-600 dark:text-green-400" />
                </div>
                <div>
                  <DialogTitle>{selectedSale?.saleNumber}</DialogTitle>
                  <DialogDescription className="mt-1">
                    {selectedSale?.title}
                  </DialogDescription>
                </div>
              </div>
            </div>
          </DialogHeader>

          {selectedSale && (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                <CategoryBadge category={selectedSale.category} />
                {selectedSale.quoteId && (
                  <Badge variant="outline">
                    Da: {getQuoteNumber(selectedSale.quoteId)}
                  </Badge>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-md bg-muted">
                    <Building2 className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Cliente</p>
                    <p className="text-sm font-medium">
                      {getClientName(selectedSale.clientId)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-md bg-muted">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Data Vendita</p>
                    <p className="text-sm font-medium">
                      {format(new Date(selectedSale.saleDate), "d MMMM yyyy", {
                        locale: it,
                      })}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-md bg-green-500/10">
                    <Euro className="h-4 w-4 text-green-600" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Importo Vendita</p>
                    <p className="text-sm font-bold font-mono text-green-600 dark:text-green-400">
                      {formatCurrency(selectedSale.amount)}
                    </p>
                  </div>
                </div>

                {selectedSale.commission && (
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-md bg-amber-500/10">
                      <Euro className="h-4 w-4 text-amber-600" />
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Commissione</p>
                      <p className="text-sm font-bold font-mono text-amber-600 dark:text-amber-400">
                        {formatCurrency(selectedSale.commission)}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {selectedSale.description && (
                <>
                  <Separator />
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Descrizione</p>
                    <p className="text-sm whitespace-pre-wrap">
                      {selectedSale.description}
                    </p>
                  </div>
                </>
              )}

              {selectedSale.notes && (
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Note</p>
                  <p className="text-sm whitespace-pre-wrap">{selectedSale.notes}</p>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-4 border-t">
                <Button
                  variant="outline"
                  onClick={() => handleDelete()}
                  className="text-destructive hover:text-destructive"
                  data-testid="button-delete-sale"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Elimina
                </Button>
                <Button onClick={() => handleEdit()} data-testid="button-edit-sale">
                  <Edit className="h-4 w-4 mr-2" />
                  Modifica
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
