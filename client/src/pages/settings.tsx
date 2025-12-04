import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { 
  Settings, 
  Target, 
  GitBranch, 
  Plus, 
  Trash2, 
  Save,
  Calendar,
  FileText,
  TrendingUp,
  Euro,
  GripVertical
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { format, startOfMonth, endOfMonth, addMonths } from "date-fns";
import { it } from "date-fns/locale";
import type { Target as TargetType, PipelineStage } from "@shared/schema";

const targetFormSchema = z.object({
  period: z.string(),
  periodStart: z.string(),
  periodEnd: z.string(),
  appointmentsTarget: z.coerce.number().min(0),
  quotesTarget: z.coerce.number().min(0),
  salesTarget: z.coerce.number().min(0),
  salesAmountTarget: z.coerce.number().min(0),
});

const stageFormSchema = z.object({
  name: z.string().min(1, "Nome obbligatorio"),
  order: z.coerce.number().min(0),
  color: z.string(),
});

type TargetFormData = z.infer<typeof targetFormSchema>;
type StageFormData = z.infer<typeof stageFormSchema>;

const colorOptions = [
  { value: "#3B82F6", label: "Blu" },
  { value: "#10B981", label: "Verde" },
  { value: "#F59E0B", label: "Arancione" },
  { value: "#EF4444", label: "Rosso" },
  { value: "#8B5CF6", label: "Viola" },
  { value: "#EC4899", label: "Rosa" },
  { value: "#6B7280", label: "Grigio" },
];

export default function SettingsPage() {
  const { toast } = useToast();
  const [targetFormOpen, setTargetFormOpen] = useState(false);
  const [stageFormOpen, setStageFormOpen] = useState(false);
  const [editingTarget, setEditingTarget] = useState<TargetType | null>(null);
  const [editingStage, setEditingStage] = useState<PipelineStage | null>(null);

  // Queries
  const { data: targets = [], isLoading: targetsLoading } = useQuery<TargetType[]>({
    queryKey: ["/api/targets"],
  });

  const { data: stages = [], isLoading: stagesLoading } = useQuery<PipelineStage[]>({
    queryKey: ["/api/pipeline-stages"],
  });

  const { data: currentTarget } = useQuery<TargetType | null>({
    queryKey: ["/api/targets/current"],
  });

  // Target mutations
  const createTargetMutation = useMutation({
    mutationFn: async (data: TargetFormData) => {
      return apiRequest("POST", "/api/targets", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/targets"] });
      queryClient.invalidateQueries({ queryKey: ["/api/targets/current"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
      setTargetFormOpen(false);
      setEditingTarget(null);
      toast({ title: "Obiettivo creato", description: "Il nuovo obiettivo è stato salvato." });
    },
    onError: () => {
      toast({ title: "Errore", description: "Impossibile creare l'obiettivo.", variant: "destructive" });
    },
  });

  const updateTargetMutation = useMutation({
    mutationFn: async (data: TargetFormData) => {
      return apiRequest("PATCH", `/api/targets/${editingTarget?.id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/targets"] });
      queryClient.invalidateQueries({ queryKey: ["/api/targets/current"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
      setTargetFormOpen(false);
      setEditingTarget(null);
      toast({ title: "Obiettivo aggiornato", description: "Le modifiche sono state salvate." });
    },
    onError: () => {
      toast({ title: "Errore", description: "Impossibile aggiornare l'obiettivo.", variant: "destructive" });
    },
  });

  // Pipeline stage mutations
  const createStageMutation = useMutation({
    mutationFn: async (data: StageFormData) => {
      return apiRequest("POST", "/api/pipeline-stages", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/pipeline-stages"] });
      setStageFormOpen(false);
      setEditingStage(null);
      toast({ title: "Fase creata", description: "La nuova fase è stata aggiunta." });
    },
    onError: () => {
      toast({ title: "Errore", description: "Impossibile creare la fase.", variant: "destructive" });
    },
  });

  const updateStageMutation = useMutation({
    mutationFn: async (data: StageFormData) => {
      return apiRequest("PATCH", `/api/pipeline-stages/${editingStage?.id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/pipeline-stages"] });
      setStageFormOpen(false);
      setEditingStage(null);
      toast({ title: "Fase aggiornata", description: "Le modifiche sono state salvate." });
    },
    onError: () => {
      toast({ title: "Errore", description: "Impossibile aggiornare la fase.", variant: "destructive" });
    },
  });

  const deleteStageMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("DELETE", `/api/pipeline-stages/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/pipeline-stages"] });
      toast({ title: "Fase eliminata", description: "La fase è stata rimossa." });
    },
    onError: () => {
      toast({ title: "Errore", description: "Impossibile eliminare la fase.", variant: "destructive" });
    },
  });

  // Forms
  const targetForm = useForm<TargetFormData>({
    resolver: zodResolver(targetFormSchema),
    defaultValues: {
      period: "monthly",
      periodStart: format(startOfMonth(new Date()), "yyyy-MM-dd"),
      periodEnd: format(endOfMonth(new Date()), "yyyy-MM-dd"),
      appointmentsTarget: 15,
      quotesTarget: 10,
      salesTarget: 5,
      salesAmountTarget: 100000,
    },
  });

  const stageForm = useForm<StageFormData>({
    resolver: zodResolver(stageFormSchema),
    defaultValues: {
      name: "",
      order: stages.length,
      color: "#3B82F6",
    },
  });

  const openTargetForm = (target?: TargetType) => {
    if (target) {
      setEditingTarget(target);
      targetForm.reset({
        period: target.period,
        periodStart: target.periodStart,
        periodEnd: target.periodEnd,
        appointmentsTarget: target.appointmentsTarget,
        quotesTarget: target.quotesTarget,
        salesTarget: target.salesTarget,
        salesAmountTarget: parseFloat(target.salesAmountTarget),
      });
    } else {
      setEditingTarget(null);
      const nextMonth = addMonths(new Date(), 1);
      targetForm.reset({
        period: "monthly",
        periodStart: format(startOfMonth(nextMonth), "yyyy-MM-dd"),
        periodEnd: format(endOfMonth(nextMonth), "yyyy-MM-dd"),
        appointmentsTarget: 15,
        quotesTarget: 10,
        salesTarget: 5,
        salesAmountTarget: 100000,
      });
    }
    setTargetFormOpen(true);
  };

  const openStageForm = (stage?: PipelineStage) => {
    if (stage) {
      setEditingStage(stage);
      stageForm.reset({
        name: stage.name,
        order: stage.order,
        color: stage.color,
      });
    } else {
      setEditingStage(null);
      stageForm.reset({
        name: "",
        order: stages.length,
        color: "#3B82F6",
      });
    }
    setStageFormOpen(true);
  };

  const handleTargetSubmit = async (data: TargetFormData) => {
    // Backend handles number to string conversion for salesAmountTarget
    if (editingTarget) {
      await updateTargetMutation.mutateAsync(data);
    } else {
      await createTargetMutation.mutateAsync(data);
    }
  };

  const handleStageSubmit = async (data: StageFormData) => {
    if (editingStage) {
      await updateStageMutation.mutateAsync(data);
    } else {
      await createStageMutation.mutateAsync(data);
    }
  };

  return (
    <div className="p-6 space-y-8">
      <div>
        <h1 className="text-3xl font-semibold flex items-center gap-2" data-testid="text-settings-title">
          <Settings className="h-8 w-8 text-primary" />
          Impostazioni
        </h1>
        <p className="text-muted-foreground mt-1">
          Configura obiettivi e pipeline di vendita
        </p>
      </div>

      {/* Current Target Summary */}
      {currentTarget && (
        <Card className="border-primary/20 bg-primary/5">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Target className="h-5 w-5 text-primary" />
              Obiettivo Corrente
            </CardTitle>
            <CardDescription>
              {format(new Date(currentTarget.periodStart), "d MMMM", { locale: it })} - {format(new Date(currentTarget.periodEnd), "d MMMM yyyy", { locale: it })}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">Appuntamenti</p>
                  <p className="font-semibold">{currentTarget.appointmentsTarget}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">Preventivi</p>
                  <p className="font-semibold">{currentTarget.quotesTarget}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">Vendite</p>
                  <p className="font-semibold">{currentTarget.salesTarget}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Euro className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">Fatturato</p>
                  <p className="font-semibold">
                    {new Intl.NumberFormat("it-IT", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(parseFloat(currentTarget.salesAmountTarget))}
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Targets Section */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5 text-primary" />
                  Obiettivi Mensili
                </CardTitle>
                <CardDescription>
                  Imposta gli obiettivi di performance
                </CardDescription>
              </div>
              <Button onClick={() => openTargetForm()} data-testid="button-new-target">
                <Plus className="h-4 w-4 mr-2" />
                Nuovo
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {targetsLoading ? (
              <p className="text-muted-foreground text-sm">Caricamento...</p>
            ) : targets.length === 0 ? (
              <p className="text-muted-foreground text-sm">Nessun obiettivo configurato</p>
            ) : (
              <div className="space-y-3">
                {targets.map((target) => (
                  <div
                    key={target.id}
                    className="flex items-center justify-between p-3 rounded-lg border hover-elevate cursor-pointer"
                    onClick={() => openTargetForm(target)}
                    data-testid={`target-${target.id}`}
                  >
                    <div>
                      <p className="font-medium">
                        {format(new Date(target.periodStart), "MMMM yyyy", { locale: it })}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {target.appointmentsTarget} app · {target.quotesTarget} prev · {target.salesTarget} vend
                      </p>
                    </div>
                    <Badge variant={target.id === currentTarget?.id ? "default" : "secondary"}>
                      {target.id === currentTarget?.id ? "Attivo" : target.period}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Pipeline Stages Section */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <GitBranch className="h-5 w-5 text-primary" />
                  Pipeline di Vendita
                </CardTitle>
                <CardDescription>
                  Configura le fasi del processo commerciale
                </CardDescription>
              </div>
              <Button onClick={() => openStageForm()} data-testid="button-new-stage">
                <Plus className="h-4 w-4 mr-2" />
                Nuova Fase
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {stagesLoading ? (
              <p className="text-muted-foreground text-sm">Caricamento...</p>
            ) : stages.length === 0 ? (
              <div className="space-y-3">
                <p className="text-muted-foreground text-sm mb-4">
                  Nessuna fase configurata. Fasi di default suggerite:
                </p>
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={async () => {
                    const defaultStages = [
                      { name: "Nuovo Lead", order: 0, color: "#6B7280" },
                      { name: "Primo Contatto", order: 1, color: "#3B82F6" },
                      { name: "Appuntamento", order: 2, color: "#F59E0B" },
                      { name: "Preventivo", order: 3, color: "#8B5CF6" },
                      { name: "Trattativa", order: 4, color: "#EC4899" },
                      { name: "Venduto", order: 5, color: "#10B981" },
                    ];
                    for (const stage of defaultStages) {
                      await createStageMutation.mutateAsync(stage);
                    }
                  }}
                  data-testid="button-create-default-stages"
                >
                  Crea fasi di default
                </Button>
              </div>
            ) : (
              <div className="space-y-2">
                {stages.map((stage) => (
                  <div
                    key={stage.id}
                    className="flex items-center justify-between p-3 rounded-lg border hover-elevate"
                    data-testid={`stage-${stage.id}`}
                  >
                    <div className="flex items-center gap-3">
                      <GripVertical className="h-4 w-4 text-muted-foreground" />
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: stage.color }}
                      />
                      <span className="font-medium">{stage.name}</span>
                      <Badge variant="outline" className="text-xs">
                        #{stage.order + 1}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => openStageForm(stage)}
                        data-testid={`button-edit-stage-${stage.id}`}
                      >
                        Modifica
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-destructive hover:text-destructive"
                        onClick={() => {
                          if (confirm(`Eliminare la fase "${stage.name}"?`)) {
                            deleteStageMutation.mutate(stage.id);
                          }
                        }}
                        data-testid={`button-delete-stage-${stage.id}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Target Form Dialog */}
      <Dialog open={targetFormOpen} onOpenChange={setTargetFormOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingTarget ? "Modifica Obiettivo" : "Nuovo Obiettivo"}
            </DialogTitle>
            <DialogDescription>
              Configura gli obiettivi per il periodo selezionato
            </DialogDescription>
          </DialogHeader>
          <Form {...targetForm}>
            <form onSubmit={targetForm.handleSubmit(handleTargetSubmit)} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={targetForm.control}
                  name="periodStart"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Data Inizio</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} data-testid="input-period-start" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={targetForm.control}
                  name="periodEnd"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Data Fine</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} data-testid="input-period-end" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <Separator />

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={targetForm.control}
                  name="appointmentsTarget"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5" />
                        Appuntamenti
                      </FormLabel>
                      <FormControl>
                        <Input type="number" min="0" {...field} data-testid="input-appointments-target" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={targetForm.control}
                  name="quotesTarget"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-1.5">
                        <FileText className="h-3.5 w-3.5" />
                        Preventivi
                      </FormLabel>
                      <FormControl>
                        <Input type="number" min="0" {...field} data-testid="input-quotes-target" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={targetForm.control}
                  name="salesTarget"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-1.5">
                        <TrendingUp className="h-3.5 w-3.5" />
                        Vendite
                      </FormLabel>
                      <FormControl>
                        <Input type="number" min="0" {...field} data-testid="input-sales-target" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={targetForm.control}
                  name="salesAmountTarget"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-1.5">
                        <Euro className="h-3.5 w-3.5" />
                        Fatturato (€)
                      </FormLabel>
                      <FormControl>
                        <Input type="number" min="0" step="1000" {...field} data-testid="input-sales-amount-target" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <Button type="button" variant="outline" onClick={() => setTargetFormOpen(false)}>
                  Annulla
                </Button>
                <Button type="submit" disabled={createTargetMutation.isPending || updateTargetMutation.isPending} data-testid="button-submit-target">
                  <Save className="h-4 w-4 mr-2" />
                  Salva
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Stage Form Dialog */}
      <Dialog open={stageFormOpen} onOpenChange={setStageFormOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingStage ? "Modifica Fase" : "Nuova Fase"}
            </DialogTitle>
            <DialogDescription>
              Configura una fase della pipeline di vendita
            </DialogDescription>
          </DialogHeader>
          <Form {...stageForm}>
            <form onSubmit={stageForm.handleSubmit(handleStageSubmit)} className="space-y-4">
              <FormField
                control={stageForm.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nome Fase</FormLabel>
                    <FormControl>
                      <Input placeholder="Es. Primo Contatto" {...field} data-testid="input-stage-name" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={stageForm.control}
                  name="order"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Ordine</FormLabel>
                      <FormControl>
                        <Input type="number" min="0" {...field} data-testid="input-stage-order" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={stageForm.control}
                  name="color"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Colore</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-stage-color">
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {colorOptions.map((color) => (
                            <SelectItem key={color.value} value={color.value}>
                              <div className="flex items-center gap-2">
                                <div
                                  className="w-3 h-3 rounded-full"
                                  style={{ backgroundColor: color.value }}
                                />
                                {color.label}
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <Button type="button" variant="outline" onClick={() => setStageFormOpen(false)}>
                  Annulla
                </Button>
                <Button type="submit" disabled={createStageMutation.isPending || updateStageMutation.isPending} data-testid="button-submit-stage">
                  <Save className="h-4 w-4 mr-2" />
                  Salva
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
