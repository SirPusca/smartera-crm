import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/data-table";
import { ClientForm } from "@/components/client-form";
import { ClientDetail } from "@/components/client-detail";
import { StatusBadge } from "@/components/status-badge";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/lib/auth";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Plus, Users, Building2, User } from "lucide-react";
import { format } from "date-fns";
import { it } from "date-fns/locale";
import type { Client, Appointment, Quote, Sale, Contact } from "@shared/schema";

type ClientWithUsername = Client & { username?: string };

export default function Clients() {
  const { toast } = useToast();
  const { isAdmin } = useAuth();
  const [formOpen, setFormOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);

  const { data: clients = [], isLoading } = useQuery<ClientWithUsername[]>({
    queryKey: ["/api/clients"],
  });

  const { data: clientAppointments = [] } = useQuery<Appointment[]>({
    queryKey: ["/api/appointments"],
    enabled: detailOpen && !!selectedClient,
  });

  const { data: clientQuotes = [] } = useQuery<Quote[]>({
    queryKey: ["/api/quotes"],
    enabled: detailOpen && !!selectedClient,
  });

  const { data: clientSales = [] } = useQuery<Sale[]>({
    queryKey: ["/api/sales"],
    enabled: detailOpen && !!selectedClient,
  });

  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      return apiRequest("POST", "/api/clients", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/clients"] });
      setFormOpen(false);
      toast({
        title: "Cliente creato",
        description: "Il nuovo cliente è stato aggiunto con successo.",
      });
    },
    onError: () => {
      toast({
        title: "Errore",
        description: "Si è verificato un errore durante la creazione del cliente.",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (data: any) => {
      return apiRequest("PATCH", `/api/clients/${selectedClient?.id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/clients"] });
      setFormOpen(false);
      setSelectedClient(null);
      toast({
        title: "Cliente aggiornato",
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
      return apiRequest("DELETE", `/api/clients/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/clients"] });
      toast({
        title: "Cliente eliminato",
        description: "Il cliente è stato eliminato con successo.",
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
    if (selectedClient) {
      await updateMutation.mutateAsync(data);
    } else {
      await createMutation.mutateAsync(data);
    }
  };

  const handleView = (client: Client) => {
    setSelectedClient(client);
    setDetailOpen(true);
  };

  const handleEdit = (client: Client) => {
    setSelectedClient(client);
    setDetailOpen(false);
    setFormOpen(true);
  };

  const handleDelete = (client: Client) => {
    if (confirm(`Sei sicuro di voler eliminare ${client.companyName}?`)) {
      deleteMutation.mutate(client.id);
    }
  };

  const handleQuickCall = (client: Client) => {
    if (client.phone) {
      window.open(`tel:${client.phone}`, "_blank");
    } else {
      toast({
        title: "Telefono non disponibile",
        description: "Il cliente non ha un numero di telefono registrato.",
        variant: "destructive",
      });
    }
  };

  const handleQuickEmail = (client: Client) => {
    if (client.email) {
      window.open(`mailto:${client.email}`, "_blank");
    } else {
      toast({
        title: "Email non disponibile",
        description: "Il cliente non ha un indirizzo email registrato.",
        variant: "destructive",
      });
    }
  };

  const baseColumns = [
    {
      key: "companyName",
      header: "Azienda",
      render: (client: ClientWithUsername) => (
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary/10">
            <Building2 className="h-4 w-4 text-primary" />
          </div>
          <div>
            <p className="font-medium">{client.companyName}</p>
            <p className="text-xs text-muted-foreground">{client.contactName}</p>
          </div>
        </div>
      ),
    },
    {
      key: "phone",
      header: "Telefono",
      render: (client: ClientWithUsername) => (
        <span className="text-sm">{client.phone || "-"}</span>
      ),
    },
    {
      key: "email",
      header: "Email",
      render: (client: ClientWithUsername) => (
        <span className="text-sm truncate max-w-[200px] block">
          {client.email || "-"}
        </span>
      ),
    },
    {
      key: "city",
      header: "Città",
      render: (client: ClientWithUsername) => (
        <span className="text-sm">{client.city || "-"}</span>
      ),
    },
    {
      key: "status",
      header: "Stato",
      render: (client: ClientWithUsername) => (
        <StatusBadge status={client.status as any} />
      ),
    },
    {
      key: "createdAt",
      header: "Data Creazione",
      render: (client: ClientWithUsername) => (
        <span className="text-sm text-muted-foreground">
          {format(new Date(client.createdAt), "d MMM yyyy", { locale: it })}
        </span>
      ),
    },
  ];

  const venditorColumn = {
    key: "username",
    header: "Venditore",
    render: (client: ClientWithUsername) => (
      <div className="flex items-center gap-2">
        <User className="h-4 w-4 text-muted-foreground" />
        <span className="text-sm">{client.username || "-"}</span>
      </div>
    ),
  };

  const columns = isAdmin 
    ? [...baseColumns.slice(0, 1), venditorColumn, ...baseColumns.slice(1)]
    : baseColumns;

  const filteredAppointments = selectedClient
    ? clientAppointments.filter((a) => a.clientId === selectedClient.id)
    : [];

  const filteredQuotes = selectedClient
    ? clientQuotes.filter((q) => q.clientId === selectedClient.id)
    : [];

  const filteredSales = selectedClient
    ? clientSales.filter((s) => s.clientId === selectedClient.id)
    : [];

  return (
    <div className="p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-semibold" data-testid="text-clients-title">
            Clienti / Aziende
          </h1>
          <p className="text-muted-foreground mt-1">
            Gestisci l'anagrafica dei tuoi clienti
          </p>
        </div>
        <Button
          onClick={() => {
            setSelectedClient(null);
            setFormOpen(true);
          }}
          data-testid="button-new-client"
        >
          <Plus className="h-4 w-4 mr-2" />
          Nuovo Cliente
        </Button>
      </div>

      <DataTable
        title="Elenco Clienti"
        icon={<Users className="h-5 w-5 text-primary" />}
        data={clients}
        columns={columns}
        isLoading={isLoading}
        searchPlaceholder="Cerca clienti..."
        onView={handleView}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onQuickCall={handleQuickCall}
        onQuickEmail={handleQuickEmail}
        emptyMessage="Nessun cliente trovato"
      />

      <ClientForm
        open={formOpen}
        onOpenChange={setFormOpen}
        client={selectedClient}
        onSubmit={handleSubmit}
        isSubmitting={createMutation.isPending || updateMutation.isPending}
      />

      <ClientDetail
        open={detailOpen}
        onOpenChange={setDetailOpen}
        client={selectedClient}
        appointments={filteredAppointments}
        quotes={filteredQuotes}
        sales={filteredSales}
        onEdit={handleEdit}
      />
    </div>
  );
}
