import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Building2,
  User,
  Mail,
  Phone,
  MapPin,
  Globe,
  Calendar,
  FileText,
  TrendingUp,
  Activity,
  Edit,
  X,
  ExternalLink,
} from "lucide-react";
import { format, formatDistanceToNow } from "date-fns";
import { it } from "date-fns/locale";
import { StatusBadge, CategoryBadge } from "./status-badge";
import type {
  Client,
  Appointment,
  Quote,
  Sale,
  Contact,
} from "@shared/schema";

interface ClientDetailProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  client: Client | null;
  appointments?: Appointment[];
  quotes?: Quote[];
  sales?: Sale[];
  contacts?: Contact[];
  onEdit?: (client: Client) => void;
}

export function ClientDetail({
  open,
  onOpenChange,
  client,
  appointments = [],
  quotes = [],
  sales = [],
  contacts = [],
  onEdit,
}: ClientDetailProps) {
  if (!client) return null;

  const formatDate = (date: Date | string) => {
    return format(new Date(date), "d MMM yyyy", { locale: it });
  };

  const formatCurrency = (amount: string | number) => {
    const num = typeof amount === "string" ? parseFloat(amount) : amount;
    return new Intl.NumberFormat("it-IT", {
      style: "currency",
      currency: "EUR",
      minimumFractionDigits: 0,
    }).format(num);
  };

  const allActivities = [
    ...appointments.map((a) => ({
      id: a.id,
      type: "appointment" as const,
      title: a.title,
      date: new Date(a.startTime),
      status: a.status,
    })),
    ...quotes.map((q) => ({
      id: q.id,
      type: "quote" as const,
      title: q.title,
      date: new Date(q.createdAt),
      status: q.status,
      amount: q.amount,
    })),
    ...sales.map((s) => ({
      id: s.id,
      type: "sale" as const,
      title: s.title,
      date: new Date(s.saleDate),
      amount: s.amount,
    })),
    ...contacts.map((c) => ({
      id: c.id,
      type: "contact" as const,
      title: c.subject,
      date: new Date(c.createdAt),
      contactType: c.type,
      outcome: c.outcome,
    })),
  ].sort((a, b) => b.date.getTime() - a.date.getTime());

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader className="flex-shrink-0">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-md bg-primary/10">
                <Building2 className="h-6 w-6 text-primary" />
              </div>
              <div>
                <DialogTitle className="text-xl">
                  {client.companyName}
                </DialogTitle>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-sm text-muted-foreground">
                    {client.contactName}
                  </span>
                  <StatusBadge status={client.status as any} />
                </div>
              </div>
            </div>
            {onEdit && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => onEdit(client)}
                data-testid="button-edit-client"
              >
                <Edit className="h-4 w-4 mr-2" />
                Modifica
              </Button>
            )}
          </div>
        </DialogHeader>

        <div className="flex-1 overflow-hidden">
          <Tabs defaultValue="info" className="h-full flex flex-col">
            <TabsList className="grid w-full grid-cols-4 flex-shrink-0">
              <TabsTrigger value="info" data-testid="tab-info">
                Info
              </TabsTrigger>
              <TabsTrigger value="activities" data-testid="tab-activities">
                Attività ({allActivities.length})
              </TabsTrigger>
              <TabsTrigger value="quotes" data-testid="tab-quotes">
                Preventivi ({quotes.length})
              </TabsTrigger>
              <TabsTrigger value="sales" data-testid="tab-sales">
                Vendite ({sales.length})
              </TabsTrigger>
            </TabsList>

            <ScrollArea className="flex-1 mt-4">
              <TabsContent value="info" className="m-0">
                <Card>
                  <CardContent className="p-6 space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {client.email && (
                        <div className="flex items-center gap-3">
                          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-muted">
                            <Mail className="h-4 w-4 text-muted-foreground" />
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground">
                              Email
                            </p>
                            <a
                              href={`mailto:${client.email}`}
                              className="text-sm font-medium hover:underline"
                              data-testid="link-email"
                            >
                              {client.email}
                            </a>
                          </div>
                        </div>
                      )}

                      {client.phone && (
                        <div className="flex items-center gap-3">
                          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-muted">
                            <Phone className="h-4 w-4 text-muted-foreground" />
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground">
                              Telefono
                            </p>
                            <a
                              href={`tel:${client.phone}`}
                              className="text-sm font-medium hover:underline"
                              data-testid="link-phone"
                            >
                              {client.phone}
                            </a>
                          </div>
                        </div>
                      )}

                      {(client.address || client.city) && (
                        <div className="flex items-center gap-3">
                          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-muted">
                            <MapPin className="h-4 w-4 text-muted-foreground" />
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground">
                              Indirizzo
                            </p>
                            <p className="text-sm font-medium">
                              {[client.address, client.city, client.postalCode]
                                .filter(Boolean)
                                .join(", ")}
                            </p>
                          </div>
                        </div>
                      )}

                      {client.website && (
                        <div className="flex items-center gap-3">
                          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-muted">
                            <Globe className="h-4 w-4 text-muted-foreground" />
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground">
                              Sito Web
                            </p>
                            <a
                              href={client.website}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-sm font-medium hover:underline flex items-center gap-1"
                              data-testid="link-website"
                            >
                              {client.website}
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          </div>
                        </div>
                      )}
                    </div>

                    {client.notes && (
                      <>
                        <Separator />
                        <div>
                          <p className="text-xs text-muted-foreground mb-2">
                            Note
                          </p>
                          <p className="text-sm whitespace-pre-wrap">
                            {client.notes}
                          </p>
                        </div>
                      </>
                    )}

                    <Separator />
                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <span>
                        Creato: {formatDate(client.createdAt)}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="activities" className="m-0">
                <Card>
                  <CardContent className="p-0">
                    {allActivities.length === 0 ? (
                      <div className="flex flex-col items-center justify-center py-12">
                        <Activity className="h-12 w-12 text-muted-foreground/50 mb-3" />
                        <p className="text-sm text-muted-foreground">
                          Nessuna attività registrata
                        </p>
                      </div>
                    ) : (
                      <div className="divide-y">
                        {allActivities.map((activity) => (
                          <div
                            key={`${activity.type}-${activity.id}`}
                            className="flex items-start gap-4 p-4 hover-elevate"
                          >
                            <div
                              className={`flex h-8 w-8 items-center justify-center rounded-md ${
                                activity.type === "appointment"
                                  ? "bg-blue-500/10 text-blue-600"
                                  : activity.type === "quote"
                                  ? "bg-amber-500/10 text-amber-600"
                                  : activity.type === "sale"
                                  ? "bg-green-500/10 text-green-600"
                                  : "bg-purple-500/10 text-purple-600"
                              }`}
                            >
                              {activity.type === "appointment" ? (
                                <Calendar className="h-4 w-4" />
                              ) : activity.type === "quote" ? (
                                <FileText className="h-4 w-4" />
                              ) : activity.type === "sale" ? (
                                <TrendingUp className="h-4 w-4" />
                              ) : (
                                <Activity className="h-4 w-4" />
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-start justify-between gap-2">
                                <div>
                                  <p className="text-sm font-medium truncate">
                                    {activity.title}
                                  </p>
                                  <p className="text-xs text-muted-foreground mt-0.5">
                                    {formatDistanceToNow(activity.date, {
                                      addSuffix: true,
                                      locale: it,
                                    })}
                                  </p>
                                </div>
                                <div className="flex items-center gap-2 flex-shrink-0">
                                  {activity.status && (
                                    <StatusBadge status={activity.status as any} />
                                  )}
                                  {(activity as any).amount && (
                                    <Badge variant="secondary">
                                      {formatCurrency((activity as any).amount)}
                                    </Badge>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="quotes" className="m-0">
                <Card>
                  <CardContent className="p-0">
                    {quotes.length === 0 ? (
                      <div className="flex flex-col items-center justify-center py-12">
                        <FileText className="h-12 w-12 text-muted-foreground/50 mb-3" />
                        <p className="text-sm text-muted-foreground">
                          Nessun preventivo
                        </p>
                      </div>
                    ) : (
                      <div className="divide-y">
                        {quotes.map((quote) => (
                          <div
                            key={quote.id}
                            className="flex items-start justify-between gap-4 p-4 hover-elevate"
                          >
                            <div className="min-w-0">
                              <p className="text-sm font-medium">{quote.title}</p>
                              <p className="text-xs text-muted-foreground mt-0.5">
                                {quote.quoteNumber} • {formatDate(quote.createdAt)}
                              </p>
                            </div>
                            <div className="flex items-center gap-2 flex-shrink-0">
                              <CategoryBadge category={quote.category} />
                              <StatusBadge status={quote.status as any} />
                              <span className="font-mono text-sm font-semibold">
                                {formatCurrency(quote.amount)}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="sales" className="m-0">
                <Card>
                  <CardContent className="p-0">
                    {sales.length === 0 ? (
                      <div className="flex flex-col items-center justify-center py-12">
                        <TrendingUp className="h-12 w-12 text-muted-foreground/50 mb-3" />
                        <p className="text-sm text-muted-foreground">
                          Nessuna vendita
                        </p>
                      </div>
                    ) : (
                      <div className="divide-y">
                        {sales.map((sale) => (
                          <div
                            key={sale.id}
                            className="flex items-start justify-between gap-4 p-4 hover-elevate"
                          >
                            <div className="min-w-0">
                              <p className="text-sm font-medium">{sale.title}</p>
                              <p className="text-xs text-muted-foreground mt-0.5">
                                {sale.saleNumber} • {formatDate(sale.saleDate)}
                              </p>
                            </div>
                            <div className="flex items-center gap-2 flex-shrink-0">
                              <CategoryBadge category={sale.category} />
                              <span className="font-mono text-sm font-semibold text-green-600 dark:text-green-400">
                                {formatCurrency(sale.amount)}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            </ScrollArea>
          </Tabs>
        </div>
      </DialogContent>
    </Dialog>
  );
}
