import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { format, formatDistanceToNow } from "date-fns";
import { it } from "date-fns/locale";
import {
  Calendar,
  Phone,
  Mail,
  MessageSquare,
  FileText,
  CheckCircle,
  Activity,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface ActivityItem {
  id: string;
  type: "appointment" | "contact" | "quote" | "sale";
  title: string;
  clientName: string;
  timestamp: Date | string;
  contactType?: string;
}

interface ActivityTimelineProps {
  activities: ActivityItem[];
  isLoading?: boolean;
}

const getActivityIcon = (type: string, contactType?: string) => {
  if (type === "contact") {
    switch (contactType) {
      case "telefonata":
        return Phone;
      case "email":
        return Mail;
      case "whatsapp":
        return MessageSquare;
      default:
        return Activity;
    }
  }
  switch (type) {
    case "appointment":
      return Calendar;
    case "quote":
      return FileText;
    case "sale":
      return CheckCircle;
    default:
      return Activity;
  }
};

const getActivityColor = (type: string) => {
  switch (type) {
    case "appointment":
      return "bg-blue-500/10 text-blue-600 dark:text-blue-400";
    case "contact":
      return "bg-purple-500/10 text-purple-600 dark:text-purple-400";
    case "quote":
      return "bg-amber-500/10 text-amber-600 dark:text-amber-400";
    case "sale":
      return "bg-green-500/10 text-green-600 dark:text-green-400";
    default:
      return "bg-muted text-muted-foreground";
  }
};

const getActivityLabel = (type: string) => {
  switch (type) {
    case "appointment":
      return "Appuntamento";
    case "contact":
      return "Contatto";
    case "quote":
      return "Preventivo";
    case "sale":
      return "Vendita";
    default:
      return type;
  }
};

function ActivitySkeleton() {
  return (
    <div className="flex gap-4 animate-pulse">
      <div className="flex flex-col items-center">
        <div className="h-8 w-8 rounded-full bg-muted" />
        <div className="h-full w-0.5 bg-muted" />
      </div>
      <div className="flex-1 pb-6">
        <div className="h-4 w-3/4 rounded bg-muted mb-2" />
        <div className="h-3 w-1/2 rounded bg-muted" />
      </div>
    </div>
  );
}

export function ActivityTimeline({
  activities,
  isLoading = false,
}: ActivityTimelineProps) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold">
            Attività Recenti
          </CardTitle>
          <Badge variant="secondary" className="h-6">
            {activities.length} attività
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <ScrollArea className="h-[400px] px-6 pb-6">
          {isLoading ? (
            <div className="space-y-1">
              {[1, 2, 3, 4, 5].map((i) => (
                <ActivitySkeleton key={i} />
              ))}
            </div>
          ) : activities.length === 0 ? (
            <div className="flex h-[300px] flex-col items-center justify-center text-center">
              <Activity className="h-12 w-12 text-muted-foreground/50 mb-3" />
              <p className="text-sm font-medium text-muted-foreground">
                Nessuna attività recente
              </p>
              <p className="text-xs text-muted-foreground/70 mt-1">
                Le attività appariranno qui
              </p>
            </div>
          ) : (
            <div className="relative">
              {activities.map((activity, index) => {
                const Icon = getActivityIcon(activity.type, activity.contactType);
                const timestamp =
                  typeof activity.timestamp === "string"
                    ? new Date(activity.timestamp)
                    : activity.timestamp;
                const isLast = index === activities.length - 1;

                return (
                  <div key={activity.id} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <div
                        className={cn(
                          "flex h-8 w-8 items-center justify-center rounded-full",
                          getActivityColor(activity.type)
                        )}
                      >
                        <Icon className="h-4 w-4" />
                      </div>
                      {!isLast && (
                        <div className="h-full w-0.5 bg-border" />
                      )}
                    </div>
                    <div className={cn("flex-1", !isLast && "pb-6")}>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-medium leading-tight">
                            {activity.title}
                          </p>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {activity.clientName}
                          </p>
                        </div>
                        <Badge
                          variant="outline"
                          className="h-5 shrink-0 text-[10px] font-medium"
                        >
                          {getActivityLabel(activity.type)}
                        </Badge>
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {formatDistanceToNow(timestamp, {
                          addSuffix: true,
                          locale: it,
                        })}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
