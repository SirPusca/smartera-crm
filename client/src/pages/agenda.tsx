import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { WeeklyCalendar } from "@/components/weekly-calendar";
import { AppointmentForm } from "@/components/appointment-form";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/lib/auth";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Plus, Calendar, User } from "lucide-react";
import type { Appointment, Client } from "@shared/schema";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button as DialogButton } from "@/components/ui/button";
import { format } from "date-fns";
import { it } from "date-fns/locale";
import { StatusBadge } from "@/components/status-badge";
import { MapPin, Clock, Edit, Trash2 } from "lucide-react";

type AppointmentWithUsername = Appointment & { username?: string };

export default function Agenda() {
  const { toast } = useToast();
  const { isAdmin } = useAuth();
  const [formOpen, setFormOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState<AppointmentWithUsername | null>(null);
  const [defaultDate, setDefaultDate] = useState<Date | undefined>();

  const { data: appointments = [], isLoading: appointmentsLoading } = useQuery<AppointmentWithUsername[]>({
    queryKey: ["/api/appointments"],
  });

  const { data: clients = [] } = useQuery<Client[]>({
    queryKey: ["/api/clients"],
  });

  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      return apiRequest("POST", "/api/appointments", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/appointments"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
      setFormOpen(false);
      toast({
        title: "Appuntamento creato",
        description: "Il nuovo appuntamento è stato aggiunto con successo.",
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
      return apiRequest("PATCH", `/api/appointments/${selectedAppointment?.id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/appointments"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
      setFormOpen(false);
      setSelectedAppointment(null);
      toast({
        title: "Appuntamento aggiornato",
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
      return apiRequest("DELETE", `/api/appointments/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/appointments"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
      setDetailOpen(false);
      setSelectedAppointment(null);
      toast({
        title: "Appuntamento eliminato",
        description: "L'appuntamento è stato eliminato con successo.",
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
    if (selectedAppointment) {
      await updateMutation.mutateAsync(data);
    } else {
      await createMutation.mutateAsync(data);
    }
  };

  const handleAppointmentClick = (appointment: Appointment) => {
    setSelectedAppointment(appointment);
    setDetailOpen(true);
  };

  const handleAddAppointment = (date: Date) => {
    setSelectedAppointment(null);
    setDefaultDate(date);
    setFormOpen(true);
  };

  const handleEdit = () => {
    setDetailOpen(false);
    setFormOpen(true);
  };

  const handleDelete = () => {
    if (selectedAppointment && confirm("Sei sicuro di voler eliminare questo appuntamento?")) {
      deleteMutation.mutate(selectedAppointment.id);
    }
  };

  const getClientName = (clientId: string) => {
    const client = clients.find((c) => c.id === clientId);
    return client ? `${client.companyName} - ${client.contactName}` : "Cliente sconosciuto";
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case "telefonata":
        return "Telefonata";
      case "primo_appuntamento":
        return "Primo Appuntamento";
      case "secondo_appuntamento":
        return "Secondo Appuntamento";
      case "vendita":
        return "Appuntamento di Vendita";
      default:
        return type;
    }
  };

  return (
    <div className="p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-semibold" data-testid="text-agenda-title">
            Agenda
          </h1>
          <p className="text-muted-foreground mt-1">
            Gestisci i tuoi appuntamenti e incontri
          </p>
        </div>
        <Button
          onClick={() => {
            setSelectedAppointment(null);
            setDefaultDate(undefined);
            setFormOpen(true);
          }}
          data-testid="button-new-appointment"
        >
          <Plus className="h-4 w-4 mr-2" />
          Nuovo Appuntamento
        </Button>
      </div>

      <WeeklyCalendar
        appointments={appointments}
        onAppointmentClick={handleAppointmentClick}
        onAddAppointment={handleAddAppointment}
        isLoading={appointmentsLoading}
      />

      <AppointmentForm
        open={formOpen}
        onOpenChange={(open) => {
          setFormOpen(open);
          if (!open) {
            setSelectedAppointment(null);
            setDefaultDate(undefined);
          }
        }}
        appointment={selectedAppointment}
        clients={clients}
        onSubmit={handleSubmit}
        isSubmitting={createMutation.isPending || updateMutation.isPending}
        defaultDate={defaultDate}
      />

      {/* Appointment Detail Dialog */}
      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-md bg-primary/10">
                  <Calendar className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <DialogTitle>{selectedAppointment?.title}</DialogTitle>
                  <DialogDescription className="mt-1">
                    {selectedAppointment && getClientName(selectedAppointment.clientId)}
                  </DialogDescription>
                </div>
              </div>
            </div>
          </DialogHeader>

          {selectedAppointment && (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                <Badge variant="secondary">
                  {getTypeLabel(selectedAppointment.type)}
                </Badge>
                <StatusBadge status={selectedAppointment.status as any} />
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-md bg-muted">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Data e Ora</p>
                    <p className="text-sm font-medium">
                      {format(new Date(selectedAppointment.startTime), "EEEE d MMMM yyyy", { locale: it })}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {format(new Date(selectedAppointment.startTime), "HH:mm")} -{" "}
                      {format(new Date(selectedAppointment.endTime), "HH:mm")}
                    </p>
                  </div>
                </div>

                {selectedAppointment.location && (
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-md bg-muted">
                      <MapPin className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Luogo</p>
                      <p className="text-sm font-medium">{selectedAppointment.location}</p>
                    </div>
                  </div>
                )}

                {isAdmin && selectedAppointment.username && (
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-md bg-muted">
                      <User className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Venditore</p>
                      <p className="text-sm font-medium">{selectedAppointment.username}</p>
                    </div>
                  </div>
                )}
              </div>

              {selectedAppointment.description && (
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Descrizione</p>
                  <p className="text-sm">{selectedAppointment.description}</p>
                </div>
              )}

              {selectedAppointment.notes && (
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Note</p>
                  <p className="text-sm">{selectedAppointment.notes}</p>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-4 border-t">
                <DialogButton
                  variant="outline"
                  onClick={handleDelete}
                  className="text-destructive hover:text-destructive"
                  data-testid="button-delete-appointment"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Elimina
                </DialogButton>
                <DialogButton onClick={handleEdit} data-testid="button-edit-appointment">
                  <Edit className="h-4 w-4 mr-2" />
                  Modifica
                </DialogButton>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
