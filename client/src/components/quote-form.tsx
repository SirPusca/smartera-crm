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
import { insertQuoteSchema, type Quote, type Client } from "@shared/schema";
import { Loader2, FileText, Euro } from "lucide-react";
import { format, addDays } from "date-fns";

const formSchema = insertQuoteSchema.omit({ userId: true }).extend({
  title: z.string().min(2, "Titolo richiesto"),
  clientId: z.string().min(1, "Cliente richiesto"),
  quoteNumber: z.string().min(1, "Numero preventivo richiesto"),
  category: z.string().min(1, "Categoria richiesta"),
  amount: z.string().min(1, "Importo richiesto"),
  status: z.string(),
});

type FormData = z.infer<typeof formSchema>;

const categoryOptions = [
  { value: "immobili_residenziali", label: "Immobili Residenziali" },
  { value: "immobili_commerciali", label: "Immobili Commerciali" },
  { value: "terreni", label: "Terreni" },
  { value: "affitti", label: "Affitti" },
  { value: "locali_industriali", label: "Locali Industriali" },
  { value: "uffici", label: "Uffici" },
  { value: "altro", label: "Altro" },
];

const statusOptions = [
  { value: "bozza", label: "Bozza" },
  { value: "inviato", label: "Inviato" },
  { value: "in_trattativa", label: "In Trattativa" },
  { value: "accettato", label: "Accettato" },
  { value: "rifiutato", label: "Rifiutato" },
];

interface QuoteFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  quote?: Quote | null;
  clients: Client[];
  onSubmit: (data: FormData) => Promise<void>;
  isSubmitting?: boolean;
  nextQuoteNumber?: string;
}

export function QuoteForm({
  open,
  onOpenChange,
  quote,
  clients,
  onSubmit,
  isSubmitting = false,
  nextQuoteNumber = "PRE-001",
}: QuoteFormProps) {
  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      quoteNumber: quote?.quoteNumber || nextQuoteNumber,
      title: quote?.title || "",
      description: quote?.description || "",
      clientId: quote?.clientId || "",
      category: quote?.category || "immobili_residenziali",
      amount: quote?.amount || "",
      status: quote?.status || "bozza",
      validUntil: quote?.validUntil
        ? format(new Date(quote.validUntil), "yyyy-MM-dd")
        : format(addDays(new Date(), 30), "yyyy-MM-dd"),
      notes: quote?.notes || "",
      pdfUrl: quote?.pdfUrl || "",
    },
  });

  const handleSubmit = async (data: FormData) => {
    await onSubmit(data);
    form.reset();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-primary" />
            {quote ? "Modifica Preventivo" : "Nuovo Preventivo"}
          </DialogTitle>
          <DialogDescription>
            {quote
              ? "Modifica i dettagli del preventivo"
              : "Crea un nuovo preventivo per il cliente"}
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
                name="quoteNumber"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Numero Preventivo *</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="PRE-001"
                        data-testid="input-quote-number"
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
                  <FormItem>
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
                name="title"
                render={({ field }) => (
                  <FormItem className="md:col-span-2">
                    <FormLabel>Titolo *</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Es. Appartamento 3 locali Via Roma"
                        data-testid="input-quote-title"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="category"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Categoria *</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger data-testid="select-category">
                          <SelectValue placeholder="Seleziona categoria" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {categoryOptions.map((option) => (
                          <SelectItem
                            key={option.value}
                            value={option.value}
                            data-testid={`option-category-${option.value}`}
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
                name="amount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-1.5">
                      <Euro className="h-3.5 w-3.5" />
                      Importo *
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.01"
                        placeholder="250000"
                        data-testid="input-amount"
                        {...field}
                      />
                    </FormControl>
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
                        <SelectTrigger data-testid="select-quote-status">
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
                name="validUntil"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Valido Fino Al</FormLabel>
                    <FormControl>
                      <Input
                        type="date"
                        data-testid="input-valid-until"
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
                      placeholder="Descrizione dettagliata del preventivo..."
                      className="resize-none"
                      rows={3}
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
                      placeholder="Note interne..."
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
                data-testid="button-submit-quote"
              >
                {isSubmitting && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                {quote ? "Salva Modifiche" : "Crea Preventivo"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
