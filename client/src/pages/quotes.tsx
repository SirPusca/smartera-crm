import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/data-table";
import { QuoteForm } from "@/components/quote-form";
import { StatusBadge, CategoryBadge } from "@/components/status-badge";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/lib/auth";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Plus, FileText, User } from "lucide-react";
import { format } from "date-fns";
import { it } from "date-fns/locale";
import type { Quote, Client } from "@shared/schema";

type QuoteWithUsername = Quote & { username?: string };
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Edit, Trash2, Euro, Calendar, Building2 } from "lucide-react";

export default function Quotes() {
  const { toast } = useToast();
  const { isAdmin } = useAuth();
  const [formOpen, setFormOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [selectedQuote, setSelectedQuote] = useState<QuoteWithUsername | null>(null);

  const { data: quotes = [], isLoading } = useQuery<QuoteWithUsername[]>({
    queryKey: ["/api/quotes"],
  });

  const { data: clients = [] } = useQuery<Client[]>({
    queryKey: ["/api/clients"],
  });

  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      return apiRequest("POST", "/api/quotes", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/quotes"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
      setFormOpen(false);
      toast({
        title: "Preventivo creato",
        description: "Il nuovo preventivo è stato aggiunto con successo.",
      });
    },
    onError: () => {
      toast({
        title: "Errore",
        description: "Si è verificato un errore durante la creazione.",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (data: any) => {
      return apiRequest("PATCH", `/api/quotes/${selectedQuote?.id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/quotes"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
      setFormOpen(false);
      setSelectedQuote(null);
      toast({
        title: "Preventivo aggiornato",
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
      return apiRequest("DELETE", `/api/quotes/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/quotes"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
      setDetailOpen(false);
      setSelectedQuote(null);
      toast({
        title: "Preventivo eliminato",
        description: "Il preventivo è stato eliminato con successo.",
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
    if (selectedQuote) {
      await updateMutation.mutateAsync(data);
    } else {
      await createMutation.mutateAsync(data);
    }
  };

  const handleView = (quote: Quote) => {
    setSelectedQuote(quote);
    setDetailOpen(true);
  };

  const handleEdit = (quote?: Quote) => {
    if (quote) {
      setSelectedQuote(quote);
    }
    setDetailOpen(false);
    setFormOpen(true);
  };

  const handleDelete = (quote?: Quote) => {
    const toDelete = quote || selectedQuote;
    if (toDelete && confirm(`Sei sicuro di voler eliminare il preventivo ${toDelete.quoteNumber}?`)) {
      deleteMutation.mutate(toDelete.id);
    }
  };

  const getClientName = (clientId: string) => {
    const client = clients.find((c) => c.id === clientId);
    return client ? client.companyName : "Cliente sconosciuto";
  };

  const formatCurrency = (amount: string) => {
    return new Intl.NumberFormat("it-IT", {
      style: "currency",
      currency: "EUR",
      minimumFractionDigits: 0,
    }).format(parseFloat(amount));
  };

  const nextQuoteNumber = `PRE-${String(quotes.length + 1).padStart(3, "0")}`;

  const baseColumns = [
    {
      key: "quoteNumber",
      header: "N. Preventivo",
      render: (quote: QuoteWithUsername) => (
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-md bg-amber-500/10">
            <FileText className="h-4 w-4 text-amber-600 dark:text-amber-400" />
          </div>
          <div>
            <p className="font-medium">{quote.quoteNumber}</p>
            <p className="text-xs text-muted-foreground truncate max-w-[150px]">
              {quote.title}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: "clientId",
      header: "Cliente",
      render: (quote: QuoteWithUsername) => (
        <span className="text-sm">{getClientName(quote.clientId)}</span>
      ),
    },
    {
      key: "category",
      header: "Categoria",
      render: (quote: QuoteWithUsername) => <CategoryBadge category={quote.category} />,
    },
    {
      key: "amount",
      header: "Importo",
      className: "text-right",
      render: (quote: QuoteWithUsername) => (
        <span className="font-mono font-semibold">
          {formatCurrency(quote.amount)}
        </span>
      ),
    },
    {
      key: "status",
      header: "Stato",
      render: (quote: QuoteWithUsername) => <StatusBadge status={quote.status as any} />,
    },
    {
      key: "createdAt",
      header: "Data",
      render: (quote: QuoteWithUsername) => (
        <span className="text-sm text-muted-foreground">
          {format(new Date(quote.createdAt), "d MMM yyyy", { locale: it })}
        </span>
      ),
    },
  ];

  const venditorColumn = {
    key: "username",
    header: "Venditore",
    render: (quote: QuoteWithUsername) => (
      <div className="flex items-center gap-2">
        <User className="h-4 w-4 text-muted-foreground" />
        <span className="text-sm">{quote.username || "-"}</span>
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
          <h1 className="text-3xl font-semibold" data-testid="text-quotes-title">
            Preventivi
          </h1>
          <p className="text-muted-foreground mt-1">
            Gestisci i preventivi e le offerte commerciali
          </p>
        </div>
        <Button
          onClick={() => {
            setSelectedQuote(null);
            setFormOpen(true);
          }}
          data-testid="button-new-quote"
        >
          <Plus className="h-4 w-4 mr-2" />
          Nuovo Preventivo
        </Button>
      </div>

      <DataTable
        title="Elenco Preventivi"
        icon={<FileText className="h-5 w-5 text-primary" />}
        data={quotes}
        columns={columns}
        isLoading={isLoading}
        searchPlaceholder="Cerca preventivi..."
        onView={handleView}
        onEdit={handleEdit}
        onDelete={handleDelete}
        emptyMessage="Nessun preventivo trovato"
        emptyIcon={<FileText className="h-12 w-12 text-muted-foreground/50" />}
      />

      <QuoteForm
        open={formOpen}
        onOpenChange={(open) => {
          setFormOpen(open);
          if (!open) setSelectedQuote(null);
        }}
        quote={selectedQuote}
        clients={clients}
        onSubmit={handleSubmit}
        isSubmitting={createMutation.isPending || updateMutation.isPending}
        nextQuoteNumber={nextQuoteNumber}
      />

      {/* Quote Detail Dialog */}
      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-md bg-amber-500/10">
                  <FileText className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                </div>
                <div>
                  <DialogTitle>{selectedQuote?.quoteNumber}</DialogTitle>
                  <DialogDescription className="mt-1">
                    {selectedQuote?.title}
                  </DialogDescription>
                </div>
              </div>
            </div>
          </DialogHeader>

          {selectedQuote && (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                <CategoryBadge category={selectedQuote.category} />
                <StatusBadge status={selectedQuote.status as any} />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-md bg-muted">
                    <Building2 className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Cliente</p>
                    <p className="text-sm font-medium">
                      {getClientName(selectedQuote.clientId)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-md bg-muted">
                    <Euro className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Importo</p>
                    <p className="text-sm font-bold font-mono">
                      {formatCurrency(selectedQuote.amount)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-md bg-muted">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Data Creazione</p>
                    <p className="text-sm font-medium">
                      {format(new Date(selectedQuote.createdAt), "d MMMM yyyy", {
                        locale: it,
                      })}
                    </p>
                  </div>
                </div>

                {selectedQuote.validUntil && (
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-md bg-muted">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Valido Fino Al</p>
                      <p className="text-sm font-medium">
                        {format(new Date(selectedQuote.validUntil), "d MMMM yyyy", {
                          locale: it,
                        })}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {selectedQuote.description && (
                <>
                  <Separator />
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Descrizione</p>
                    <p className="text-sm whitespace-pre-wrap">
                      {selectedQuote.description}
                    </p>
                  </div>
                </>
              )}

              {selectedQuote.notes && (
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Note</p>
                  <p className="text-sm whitespace-pre-wrap">{selectedQuote.notes}</p>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-4 border-t">
                <Button
                  variant="outline"
                  onClick={() => handleDelete()}
                  className="text-destructive hover:text-destructive"
                  data-testid="button-delete-quote"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Elimina
                </Button>
                <Button onClick={() => handleEdit()} data-testid="button-edit-quote">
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
