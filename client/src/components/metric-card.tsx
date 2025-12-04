import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { TrendingUp, TrendingDown, Minus, LucideIcon } from "lucide-react";

interface MetricCardProps {
  title: string;
  value: number | string;
  target?: number;
  icon: LucideIcon;
  format?: "number" | "currency";
  period?: string;
  testId?: string;
}

export function MetricCard({
  title,
  value,
  target,
  icon: Icon,
  format = "number",
  period = "questo mese",
  testId,
}: MetricCardProps) {
  const cardTestId = testId || `card-metric-${title.toLowerCase().replace(/\s+/g, '-')}`;
  const numericValue = typeof value === "string" ? parseFloat(value) : value;
  const percentage = target && target > 0 ? (numericValue / target) * 100 : 0;
  const clampedPercentage = Math.min(percentage, 100);
  
  const formatValue = (val: number | string) => {
    const num = typeof val === "string" ? parseFloat(val) : val;
    if (format === "currency") {
      return new Intl.NumberFormat("it-IT", {
        style: "currency",
        currency: "EUR",
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      }).format(num);
    }
    return num.toLocaleString("it-IT");
  };

  const getStatusColor = () => {
    if (!target) return "text-muted-foreground";
    if (percentage >= 100) return "text-green-600 dark:text-green-400";
    if (percentage >= 70) return "text-amber-600 dark:text-amber-400";
    return "text-red-600 dark:text-red-400";
  };

  const getProgressColor = () => {
    if (!target) return "bg-primary";
    if (percentage >= 100) return "bg-green-500";
    if (percentage >= 70) return "bg-amber-500";
    return "bg-red-500";
  };

  const getTrendIcon = () => {
    if (!target) return null;
    if (percentage >= 100) return TrendingUp;
    if (percentage >= 50) return Minus;
    return TrendingDown;
  };

  const TrendIcon = getTrendIcon();

  return (
    <Card className="hover-elevate" data-testid={cardTestId}>
      <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary/10">
          <Icon className="h-4 w-4 text-primary" />
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-baseline gap-2">
          <span className="font-mono text-2xl font-bold tracking-tight">
            {formatValue(value)}
          </span>
          {target && (
            <span className="text-sm text-muted-foreground">
              / {formatValue(target)}
            </span>
          )}
        </div>

        {target && (
          <div className="space-y-2">
            <div className="overflow-hidden rounded-full bg-muted">
              <div
                className={cn("h-2 rounded-full transition-all", getProgressColor())}
                style={{ width: `${clampedPercentage}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">{period}</span>
              <div className={cn("flex items-center gap-1 font-medium", getStatusColor())}>
                {TrendIcon && <TrendIcon className="h-3 w-3" />}
                <span>{percentage.toFixed(0)}%</span>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
