import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

type ClientStatus = "nuovo_lead" | "in_trattativa" | "preventivo_inviato" | "venduto" | "perso";
type QuoteStatus = "bozza" | "inviato" | "in_trattativa" | "accettato" | "rifiutato";
type AppointmentStatus = "programmato" | "completato" | "annullato";
type ContactOutcome = "positivo" | "negativo" | "neutro" | "in_attesa";

type StatusType = ClientStatus | QuoteStatus | AppointmentStatus | ContactOutcome;

const statusConfig: Record<
  StatusType,
  { label: string; className: string }
> = {
  // Client statuses
  nuovo_lead: {
    label: "Nuovo Lead",
    className: "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20",
  },
  in_trattativa: {
    label: "In Trattativa",
    className: "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20",
  },
  preventivo_inviato: {
    label: "Preventivo Inviato",
    className: "bg-purple-500/10 text-purple-700 dark:text-purple-400 border-purple-500/20",
  },
  venduto: {
    label: "Venduto",
    className: "bg-green-500/10 text-green-700 dark:text-green-400 border-green-500/20",
  },
  perso: {
    label: "Perso",
    className: "bg-red-500/10 text-red-700 dark:text-red-400 border-red-500/20",
  },
  // Quote statuses
  bozza: {
    label: "Bozza",
    className: "bg-gray-500/10 text-gray-700 dark:text-gray-400 border-gray-500/20",
  },
  inviato: {
    label: "Inviato",
    className: "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20",
  },
  accettato: {
    label: "Accettato",
    className: "bg-green-500/10 text-green-700 dark:text-green-400 border-green-500/20",
  },
  rifiutato: {
    label: "Rifiutato",
    className: "bg-red-500/10 text-red-700 dark:text-red-400 border-red-500/20",
  },
  // Appointment statuses
  programmato: {
    label: "Programmato",
    className: "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20",
  },
  completato: {
    label: "Completato",
    className: "bg-green-500/10 text-green-700 dark:text-green-400 border-green-500/20",
  },
  annullato: {
    label: "Annullato",
    className: "bg-gray-500/10 text-gray-700 dark:text-gray-400 border-gray-500/20",
  },
  // Contact outcomes
  positivo: {
    label: "Positivo",
    className: "bg-green-500/10 text-green-700 dark:text-green-400 border-green-500/20",
  },
  negativo: {
    label: "Negativo",
    className: "bg-red-500/10 text-red-700 dark:text-red-400 border-red-500/20",
  },
  neutro: {
    label: "Neutro",
    className: "bg-gray-500/10 text-gray-700 dark:text-gray-400 border-gray-500/20",
  },
  in_attesa: {
    label: "In Attesa",
    className: "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20",
  },
};

interface StatusBadgeProps {
  status: StatusType;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = statusConfig[status] || {
    label: status,
    className: "bg-muted text-muted-foreground",
  };

  return (
    <Badge
      variant="outline"
      className={cn("font-medium border", config.className, className)}
      data-testid={`badge-status-${status}`}
    >
      {config.label}
    </Badge>
  );
}

// Category badge for quotes and sales
const categoryConfig: Record<string, { label: string; className: string }> = {
  immobili_residenziali: {
    label: "Residenziale",
    className: "bg-blue-500/10 text-blue-700 dark:text-blue-400",
  },
  immobili_commerciali: {
    label: "Commerciale",
    className: "bg-purple-500/10 text-purple-700 dark:text-purple-400",
  },
  terreni: {
    label: "Terreni",
    className: "bg-green-500/10 text-green-700 dark:text-green-400",
  },
  affitti: {
    label: "Affitti",
    className: "bg-amber-500/10 text-amber-700 dark:text-amber-400",
  },
  locali_industriali: {
    label: "Industriale",
    className: "bg-gray-500/10 text-gray-700 dark:text-gray-400",
  },
  uffici: {
    label: "Uffici",
    className: "bg-cyan-500/10 text-cyan-700 dark:text-cyan-400",
  },
  altro: {
    label: "Altro",
    className: "bg-muted text-muted-foreground",
  },
};

interface CategoryBadgeProps {
  category: string;
  className?: string;
}

export function CategoryBadge({ category, className }: CategoryBadgeProps) {
  const config = categoryConfig[category] || {
    label: category,
    className: "bg-muted text-muted-foreground",
  };

  return (
    <Badge
      variant="secondary"
      className={cn("font-medium", config.className, className)}
      data-testid={`badge-category-${category}`}
    >
      {config.label}
    </Badge>
  );
}
