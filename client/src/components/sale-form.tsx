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
import { insertSaleSchema, type Sale, type Client, type Quote } from "@shared/schema";
import { Loader2, TrendingUp, Euro } from "lucide-react";
import { format } from "date-fns";

const formSchema = insertSaleSchema.omit({ userId: true }).extend({
  title: z.string().min(2, "Titolo richiesto"),
  clientId: z.string().min(1, "Cliente richiesto"),
  saleNumber: z.string().min(1, "Numero vendita richiesto"),
  category: z.string().min(1, "Categoria richiesta"),
  amount: z.string().min(1, "Importo richiesto"),
  saleDate: z.string().min(1, "Data vendita richiesta"),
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

interface SaleFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  sale?: Sale | null;
  clients: Client[];
  quotes: Quote[];
  onSubmit: (data: FormData) => Promise<void>;
  isSubmitting?: boolean;
  nextSaleNumber?: string;
}

export function SaleForm({
  open,
  onOpenChange,
  sale,
  clients,
  quotes,
  onSubmit,
  isSubmitting = false,
  nextSaleNumber = "VEN-001",
}: SaleFormProps) {
  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      saleNumber: sale?.saleNumber || nextSaleNumber,
      title: sale?.title || "",
      description: sale?.description || "",
      clientId: sale?.clientId || "",
      quoteId: sale?.quoteId || "",
      category: sale?.category || "immobili_residenziali",
      amount: sale?.amount || "",
      commission: sale?.commission || "",
      saleDate: sale?.saleDate
        ? format(new Date(sale.saleDate), "yyyy-MM-dd")
        : format(new Date(), "yyyy-MM-dd"),
      notes: sale?.notes || "",
    },
  });

  const selectedClientId = form.watch("clientId");
  // Include quotes that are sent or accepted (exclude rejected/expired)
  const filteredQuotes = quotes.filter(
    (quote) => quote.clientId === selectedClientId && 
      (quote.status === "accettato" || quote.status === "inviato" || quote.status === "in_attesa")
  );

  const handleSubmit = async (data: FormData) => {
    await onSubmit(data);
    form.reset();
  };

  const handleQuoteSelect = (quoteId: string) => {
    const quote = quotes.find((q) => q.id === quoteId);
    if (quote) {
      form.setValue("quoteId", quoteId);
      form.setValue("title", quote.title);
      form.setValue("category", quote.category);
      form.setValue("amount", quote.amount);
      form.setValue("description", quote.description || "");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-primary" />
            {sale ? "Modifica Vendita" : "Nuova Vendita"}
          </DialogTitle>
          <DialogDescription>
            {sale
              ? "Modifica i dettagli della vendita"
              : "Registra una nuova vendita conclusa"}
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
                name="saleNumber"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Numero Vendita *</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="VEN-001"
                        data-testid="input-sale-number"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="saleDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Data Vendita *</FormLabel>
                    <FormControl>
                      <Input
                        type="date"
                        data-testid="input-sale-date"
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
                      onValueChange={(value) => {
                        field.onChange(value);
                        form.setValue("quoteId", "");
                      }}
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
                name="quoteId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Da Preventivo (opzionale)</FormLabel>
                    <Select
                      onValueChange={handleQuoteSelect}
                      defaultValue={field.value || undefined}
                      disabled={!selectedClientId}
                    >
                      <FormControl>
                        <SelectTrigger data-testid="select-quote">
                          <SelectValue placeholder="Seleziona preventivo" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {filteredQuotes.map((quote) => (
                          <SelectItem
                            key={quote.id}
                            value={quote.id}
                            data-testid={`option-quote-${quote.id}`}
                          >
                            {quote.quoteNumber} - {quote.title}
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
                        placeholder="Es. Vendita appartamento Via Roma"
                        data-testid="input-sale-title"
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
                      Importo Vendita *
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
                name="commission"
                render={({ field }) => (
                  <FormItem className="md:col-span-2">
                    <FormLabel className="flex items-center gap-1.5">
                      <Euro className="h-3.5 w-3.5" />
                      Commissione
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.01"
                        placeholder="7500"
                        data-testid="input-commission"
                        {...field}
                        value={field.value ?? ""}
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
                      placeholder="Dettagli della vendita..."
                      className="resize-none"
                      rows={3}
                      data-testid="textarea-description"
                      {...field}
                      value={field.value ?? ""}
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
                      value={field.value ?? ""}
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
                data-testid="button-submit-sale"
              >
                {isSubmitting && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                {sale ? "Salva Modifiche" : "Registra Vendita"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
