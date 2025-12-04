import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { insertAppointmentSchema, type Appointment, type Client } from "@shared/schema";
import { Loader2, Calendar, MapPin, Clock } from "lucide-react";
import { format } from "date-fns";

const formSchema = insertAppointmentSchema.omit({ userId: true }).extend({
  title: z.string().min(2, "Titolo richiesto"),
  clientId: z.string().min(1, "Cliente richiesto"),
  startTime: z.string().min(1, "Data/ora inizio richiesta"),
  endTime: z.string().min(1, "Data/ora fine richiesta"),
  type: z.string(),
  status: z.string(),
});

type FormData = z.infer<typeof formSchema>;

const typeOptions = [
  { value: "telefonata", label: "Telefonata" },
  { value: "primo_appuntamento", label: "Primo Appuntamento" },
  { value: "secondo_appuntamento", label: "Secondo Appuntamento" },
  { value: "vendita", label: "Appuntamento di Vendita" },
];

const statusOptions = [
  { value: "programmato", label: "Programmato" },
  { value: "completato", label: "Completato" },
  { value: "annullato", label: "Annullato" },
];

interface AppointmentFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  appointment?: Appointment | null;
  clients: Client[];
  onSubmit: (data: FormData) => Promise<void>;
  isSubmitting?: boolean;
  defaultDate?: Date;
}

export function AppointmentForm({
  open,
  onOpenChange,
  appointment,
  clients,
  onSubmit,
  isSubmitting = false,
  defaultDate,
}: AppointmentFormProps) {
  const getDefaultDateTime = () => {
    const date = defaultDate || new Date();
    date.setHours(9, 0, 0, 0);
    return format(date, "yyyy-MM-dd'T'HH:mm");
  };

  const getDefaultEndDateTime = () => {
    const date = defaultDate || new Date();
    date.setHours(10, 0, 0, 0);
    return format(date, "yyyy-MM-dd'T'HH:mm");
  };

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: appointment?.title || "",
      description: appointment?.description || "",
      clientId: appointment?.clientId || "",
      startTime: appointment
        ? format(new Date(appointment.startTime), "yyyy-MM-dd'T'HH:mm")
        : getDefaultDateTime(),
      endTime: appointment
        ? format(new Date(appointment.endTime), "yyyy-MM-dd'T'HH:mm")
        : getDefaultEndDateTime(),
      location: appointment?.location || "",
      type: appointment?.type || "primo_appuntamento",
      status: appointment?.status || "programmato",
      notes: appointment?.notes || "",
    },
  });

  const handleSubmit = async (data: FormData) => {
    await onSubmit({
      ...data,
      startTime: data.startTime,
      endTime: data.endTime,
    });
    form.reset();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-primary" />
            {appointment ? "Modifica Appuntamento" : "Nuovo Appuntamento"}
          </DialogTitle>
          <DialogDescription>
            {appointment
              ? "Modifica i dettagli dell'appuntamento"
              : "Pianifica un nuovo appuntamento"}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleSubmit)}
            className="space-y-6"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem className="md:col-span-2">
                    <FormLabel>Titolo *</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Es. Visita immobile Via Roma"
                        data-testid="input-appointment-title"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="clientId"
                render={({ field }) => (
                  <FormItem className="md:col-span-2">
                    <FormLabel>Cliente *</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger data-testid="select-client">
                          <SelectValue placeholder="Seleziona cliente" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {clients.map((client) => (
                          <SelectItem
                            key={client.id}
                            value={client.id}
                            data-testid={`option-client-${client.id}`}
                          >
                            {client.companyName} - {client.contactName}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="startTime"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5" />
                      Inizio *
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="datetime-local"
                        data-testid="input-start-time"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="endTime"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5" />
                      Fine *
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="datetime-local"
                        data-testid="input-end-time"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tipo</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger data-testid="select-appointment-type">
                          <SelectValue placeholder="Seleziona tipo" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {typeOptions.map((option) => (
                          <SelectItem
                            key={option.value}
                            value={option.value}
                            data-testid={`option-type-${option.value}`}
                          >
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Stato</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger data-testid="select-appointment-status">
                          <SelectValue placeholder="Seleziona stato" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {statusOptions.map((option) => (
                          <SelectItem
                            key={option.value}
                            value={option.value}
                            data-testid={`option-status-${option.value}`}
                          >
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="location"
                render={({ field }) => (
                  <FormItem className="md:col-span-2">
                    <FormLabel className="flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5" />
                      Luogo
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Es. Via Roma 123, Milano"
                        data-testid="input-location"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Descrizione</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Dettagli dell'appuntamento..."
                      className="resize-none"
                      rows={2}
                      data-testid="textarea-description"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Note</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Note aggiuntive..."
                      className="resize-none"
                      rows={2}
                      data-testid="textarea-notes"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end gap-3 pt-4 border-t">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                data-testid="button-cancel"
              >
                Annulla
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting}
                data-testid="button-submit-appointment"
              >
                {isSubmitting && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                {appointment ? "Salva Modifiche" : "Crea Appuntamento"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
