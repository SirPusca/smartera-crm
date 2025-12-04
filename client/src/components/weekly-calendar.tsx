import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  format,
  startOfWeek,
  endOfWeek,
  addDays,
  addWeeks,
  subWeeks,
  isSameDay,
  isToday,
  parseISO,
} from "date-fns";
import { it } from "date-fns/locale";
import { ChevronLeft, ChevronRight, Plus, Calendar } from "lucide-react";
import { cn } from "@/lib/utils";
import { type Appointment } from "@shared/schema";
import { useState } from "react";

interface WeeklyCalendarProps {
  appointments: Appointment[];
  onDateClick?: (date: Date) => void;
  onAppointmentClick?: (appointment: Appointment) => void;
  onAddAppointment?: (date: Date) => void;
  isLoading?: boolean;
}

const timeSlots = Array.from({ length: 13 }, (_, i) => i + 8); // 8:00 - 20:00

const getAppointmentColor = (type: string) => {
  switch (type) {
    case "telefonata":
      return "bg-purple-500/20 border-purple-500 text-purple-700 dark:text-purple-300";
    case "primo_appuntamento":
      return "bg-blue-500/20 border-blue-500 text-blue-700 dark:text-blue-300";
    case "secondo_appuntamento":
      return "bg-amber-500/20 border-amber-500 text-amber-700 dark:text-amber-300";
    case "vendita":
      return "bg-green-500/20 border-green-500 text-green-700 dark:text-green-300";
    default:
      return "bg-muted border-border text-foreground";
  }
};

const getTypeLabel = (type: string) => {
  switch (type) {
    case "telefonata":
      return "Tel";
    case "primo_appuntamento":
      return "1° App";
    case "secondo_appuntamento":
      return "2° App";
    case "vendita":
      return "Vendita";
    default:
      return type;
  }
};

function CalendarSkeleton() {
  return (
    <div className="animate-pulse space-y-4">
      <div className="h-8 bg-muted rounded w-48 mx-auto" />
      <div className="grid grid-cols-7 gap-2">
        {Array.from({ length: 7 }).map((_, i) => (
          <div key={i} className="h-24 bg-muted rounded" />
        ))}
      </div>
    </div>
  );
}

export function WeeklyCalendar({
  appointments,
  onDateClick,
  onAppointmentClick,
  onAddAppointment,
  isLoading = false,
}: WeeklyCalendarProps) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 }); // Lunedì
  const weekEnd = endOfWeek(currentDate, { weekStartsOn: 1 });

  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  const getAppointmentsForDay = (day: Date) => {
    return appointments.filter((apt) => {
      const aptDate = new Date(apt.startTime);
      return isSameDay(aptDate, day);
    });
  };

  const getAppointmentsForSlot = (day: Date, hour: number) => {
    return appointments.filter((apt) => {
      const aptDate = new Date(apt.startTime);
      return isSameDay(aptDate, day) && aptDate.getHours() === hour;
    });
  };

  const goToPrevWeek = () => setCurrentDate(subWeeks(currentDate, 1));
  const goToNextWeek = () => setCurrentDate(addWeeks(currentDate, 1));
  const goToToday = () => setCurrentDate(new Date());

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Agenda Settimanale</CardTitle>
        </CardHeader>
        <CardContent>
          <CalendarSkeleton />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="pb-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-primary" />
            Agenda Settimanale
          </CardTitle>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={goToToday}
              data-testid="button-today"
            >
              Oggi
            </Button>
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon"
                onClick={goToPrevWeek}
                data-testid="button-prev-week"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <span className="min-w-[160px] text-center text-sm font-medium">
                {format(weekStart, "d MMM", { locale: it })} -{" "}
                {format(weekEnd, "d MMM yyyy", { locale: it })}
              </span>
              <Button
                variant="ghost"
                size="icon"
                onClick={goToNextWeek}
                data-testid="button-next-week"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <ScrollArea className="h-[600px]">
          <div className="min-w-[800px]">
            {/* Header con giorni */}
            <div className="grid grid-cols-[60px_repeat(7,1fr)] border-b sticky top-0 bg-card z-10">
              <div className="p-2 border-r" />
              {weekDays.map((day) => (
                <div
                  key={day.toISOString()}
                  className={cn(
                    "p-3 text-center border-r last:border-r-0",
                    isToday(day) && "bg-primary/5"
                  )}
                >
                  <p className="text-xs font-medium text-muted-foreground uppercase">
                    {format(day, "EEE", { locale: it })}
                  </p>
                  <p
                    className={cn(
                      "text-lg font-semibold mt-0.5",
                      isToday(day) && "text-primary"
                    )}
                  >
                    {format(day, "d")}
                  </p>
                  {onAddAppointment && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 mt-1"
                      onClick={() => onAddAppointment(day)}
                      data-testid={`button-add-appointment-${format(day, "yyyy-MM-dd")}`}
                    >
                      <Plus className="h-3 w-3" />
                    </Button>
                  )}
                </div>
              ))}
            </div>

            {/* Time slots */}
            {timeSlots.map((hour) => (
              <div
                key={hour}
                className="grid grid-cols-[60px_repeat(7,1fr)] border-b last:border-b-0"
              >
                <div className="p-2 text-xs text-muted-foreground text-right pr-3 border-r bg-muted/30">
                  {String(hour).padStart(2, "0")}:00
                </div>
                {weekDays.map((day) => {
                  const slotAppointments = getAppointmentsForSlot(day, hour);
                  return (
                    <div
                      key={`${day.toISOString()}-${hour}`}
                      className={cn(
                        "min-h-[48px] p-1 border-r last:border-r-0 hover-elevate cursor-pointer",
                        isToday(day) && "bg-primary/5"
                      )}
                      onClick={() => {
                        if (slotAppointments.length === 0 && onAddAppointment) {
                          const date = new Date(day);
                          date.setHours(hour, 0, 0, 0);
                          onAddAppointment(date);
                        }
                      }}
                    >
                      {slotAppointments.map((apt) => (
                        <div
                          key={apt.id}
                          className={cn(
                            "text-xs p-1.5 rounded border-l-2 mb-1 cursor-pointer transition-all",
                            getAppointmentColor(apt.type)
                          )}
                          onClick={(e) => {
                            e.stopPropagation();
                            onAppointmentClick?.(apt);
                          }}
                          data-testid={`appointment-${apt.id}`}
                        >
                          <div className="flex items-center gap-1">
                            <Badge
                              variant="secondary"
                              className="h-4 text-[9px] px-1 shrink-0"
                            >
                              {getTypeLabel(apt.type)}
                            </Badge>
                          </div>
                          <p className="font-medium truncate mt-0.5">
                            {apt.title}
                          </p>
                          <p className="text-[10px] opacity-70">
                            {format(new Date(apt.startTime), "HH:mm")} -{" "}
                            {format(new Date(apt.endTime), "HH:mm")}
                          </p>
                        </div>
                      ))}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
