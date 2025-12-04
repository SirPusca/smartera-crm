import { useQuery } from "@tanstack/react-query";
import { MetricCard } from "@/components/metric-card";
import { ActivityTimeline } from "@/components/activity-timeline";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Calendar,
  FileText,
  TrendingUp,
  Euro,
  Users,
  Target,
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Legend,
} from "recharts";
import type { DashboardStats } from "@shared/schema";

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i}>
            <CardContent className="p-6">
              <Skeleton className="h-4 w-24 mb-4" />
              <Skeleton className="h-8 w-32 mb-2" />
              <Skeleton className="h-2 w-full" />
            </CardContent>
          </Card>
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardContent className="p-6">
            <Skeleton className="h-[300px] w-full" />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <Skeleton className="h-[300px] w-full" />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { data: stats, isLoading } = useQuery<DashboardStats>({
    queryKey: ["/api/dashboard/stats"],
  });

  const { data: chartData } = useQuery<Array<{
    name: string;
    appuntamenti: number;
    preventivi: number;
    vendite: number;
  }>>({
    queryKey: ["/api/dashboard/chart"],
  });

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="mb-6">
          <h1 className="text-3xl font-semibold">Dashboard</h1>
          <p className="text-muted-foreground mt-1">
            Panoramica delle performance commerciali
          </p>
        </div>
        <DashboardSkeleton />
      </div>
    );
  }

  const defaultStats: DashboardStats = {
    appointmentsCount: 0,
    appointmentsTarget: 15,
    quotesCount: 0,
    quotesTarget: 10,
    salesCount: 0,
    salesTarget: 5,
    salesAmount: 0,
    salesAmountTarget: 100000,
    recentActivities: [],
  };

  const currentStats = stats || defaultStats;

  const defaultChartData = [
    { name: "Lun", appuntamenti: 0, preventivi: 0, vendite: 0 },
    { name: "Mar", appuntamenti: 0, preventivi: 0, vendite: 0 },
    { name: "Mer", appuntamenti: 0, preventivi: 0, vendite: 0 },
    { name: "Gio", appuntamenti: 0, preventivi: 0, vendite: 0 },
    { name: "Ven", appuntamenti: 0, preventivi: 0, vendite: 0 },
    { name: "Sab", appuntamenti: 0, preventivi: 0, vendite: 0 },
    { name: "Dom", appuntamenti: 0, preventivi: 0, vendite: 0 },
  ];

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-semibold" data-testid="text-dashboard-title">
          Dashboard
        </h1>
        <p className="text-muted-foreground mt-1">
          Panoramica delle performance commerciali
        </p>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <MetricCard
          title="Appuntamenti"
          value={currentStats.appointmentsCount}
          target={currentStats.appointmentsTarget}
          icon={Calendar}
          period="questo mese"
        />
        <MetricCard
          title="Preventivi"
          value={currentStats.quotesCount}
          target={currentStats.quotesTarget}
          icon={FileText}
          period="questo mese"
        />
        <MetricCard
          title="Vendite"
          value={currentStats.salesCount}
          target={currentStats.salesTarget}
          icon={TrendingUp}
          period="questo mese"
        />
        <MetricCard
          title="Volume Vendite"
          value={currentStats.salesAmount}
          target={currentStats.salesAmountTarget}
          icon={Euro}
          format="currency"
          period="questo mese"
        />
      </div>

      {/* Charts and Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Performance Chart */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5 text-primary" />
              Andamento Settimanale
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart
                data={chartData || defaultChartData}
                margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis
                  dataKey="name"
                  className="text-xs"
                  tick={{ fill: "hsl(var(--muted-foreground))" }}
                />
                <YAxis
                  className="text-xs"
                  tick={{ fill: "hsl(var(--muted-foreground))" }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--popover))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "6px",
                  }}
                />
                <Legend />
                <Bar
                  dataKey="appuntamenti"
                  fill="hsl(var(--chart-1))"
                  radius={[4, 4, 0, 0]}
                  name="Appuntamenti"
                />
                <Bar
                  dataKey="preventivi"
                  fill="hsl(var(--chart-2))"
                  radius={[4, 4, 0, 0]}
                  name="Preventivi"
                />
                <Bar
                  dataKey="vendite"
                  fill="hsl(var(--chart-3))"
                  radius={[4, 4, 0, 0]}
                  name="Vendite"
                />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Activity Timeline */}
        <ActivityTimeline
          activities={currentStats.recentActivities.map((a) => ({
            ...a,
            timestamp: new Date(a.timestamp),
          }))}
          isLoading={isLoading}
        />
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
        <Card className="hover-elevate">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-500/10">
                <Users className="h-6 w-6 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Pipeline Attiva</p>
                <p className="text-2xl font-bold font-mono">
                  {currentStats.quotesCount}
                </p>
                <p className="text-xs text-muted-foreground">
                  trattative in corso
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="hover-elevate">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-500/10">
                <TrendingUp className="h-6 w-6 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Tasso Conversione</p>
                <p className="text-2xl font-bold font-mono">
                  {currentStats.quotesCount > 0
                    ? Math.round(
                        (currentStats.salesCount / currentStats.quotesCount) * 100
                      )
                    : 0}
                  %
                </p>
                <p className="text-xs text-muted-foreground">
                  preventivi → vendite
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="hover-elevate">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-500/10">
                <Euro className="h-6 w-6 text-amber-600 dark:text-amber-400" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Valore Medio</p>
                <p className="text-2xl font-bold font-mono">
                  {currentStats.salesCount > 0
                    ? new Intl.NumberFormat("it-IT", {
                        style: "currency",
                        currency: "EUR",
                        minimumFractionDigits: 0,
                      }).format(currentStats.salesAmount / currentStats.salesCount)
                    : "€0"}
                </p>
                <p className="text-xs text-muted-foreground">per vendita</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
