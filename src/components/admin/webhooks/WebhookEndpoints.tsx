import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Plus, Pencil, Trash2, Send, Loader2, ExternalLink } from "lucide-react";
import { toast } from "sonner";

const AVAILABLE_EVENTS = [
  { id: "payment_confirmed", label: "Pagamento PIX Confirmado", icon: "💳" },
  { id: "order_created", label: "Novo Pedido Criado", icon: "🛒" },
  { id: "cart_abandoned", label: "Carrinho Abandonado", icon: "⏰" },
];

interface WebhookEndpoint {
  id: string;
  name: string;
  url: string;
  secret: string | null;
  is_active: boolean;
  events: string[];
  headers: Record<string, string>;
  created_at: string;
}

export function WebhookEndpoints() {
  const queryClient = useQueryClient();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingEndpoint, setEditingEndpoint] = useState<WebhookEndpoint | null>(null);
  const [deleteEndpoint, setDeleteEndpoint] = useState<WebhookEndpoint | null>(null);
  const [testingId, setTestingId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: "",
    url: "",
    secret: "",
    events: [] as string[],
    headers: "",
  });

  const { data: endpoints, isLoading } = useQuery({
    queryKey: ["webhook-endpoints"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("webhook_endpoints")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data as WebhookEndpoint[];
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      let headers = {};
      if (data.headers.trim()) {
        try {
          headers = JSON.parse(data.headers);
        } catch {
          throw new Error("Headers inválidos. Use formato JSON.");
        }
      }

      const { error } = await supabase.from("webhook_endpoints").insert({
        name: data.name,
        url: data.url,
        secret: data.secret || null,
        events: data.events,
        headers,
      });

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["webhook-endpoints"] });
      toast.success("Endpoint criado com sucesso!");
      resetForm();
      setIsDialogOpen(false);
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: typeof formData }) => {
      let headers = {};
      if (data.headers.trim()) {
        try {
          headers = JSON.parse(data.headers);
        } catch {
          throw new Error("Headers inválidos. Use formato JSON.");
        }
      }

      const { error } = await supabase
        .from("webhook_endpoints")
        .update({
          name: data.name,
          url: data.url,
          secret: data.secret || null,
          events: data.events,
          headers,
        })
        .eq("id", id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["webhook-endpoints"] });
      toast.success("Endpoint atualizado!");
      resetForm();
      setIsDialogOpen(false);
      setEditingEndpoint(null);
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("webhook_endpoints").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["webhook-endpoints"] });
      toast.success("Endpoint removido!");
      setDeleteEndpoint(null);
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  const toggleMutation = useMutation({
    mutationFn: async ({ id, is_active }: { id: string; is_active: boolean }) => {
      const { error } = await supabase
        .from("webhook_endpoints")
        .update({ is_active })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["webhook-endpoints"] });
    },
  });

  const testWebhook = async (endpoint: WebhookEndpoint) => {
    setTestingId(endpoint.id);
    try {
      const { data, error } = await supabase.functions.invoke("webhook-send", {
        body: {
          event_type: "test_webhook",
          data: {
            message: "Este é um webhook de teste",
            timestamp: new Date().toISOString(),
          },
          endpoint_id: endpoint.id,
          is_test: true,
        },
      });

      if (error) throw error;

      const result = data?.results?.[0];
      if (result?.success) {
        toast.success(`Webhook enviado com sucesso! Status: ${result.status}`);
      } else {
        toast.error(`Falha no envio: ${result?.error || "Erro desconhecido"}`);
      }
    } catch (error: any) {
      toast.error(`Erro: ${error.message}`);
    } finally {
      setTestingId(null);
    }
  };

  const resetForm = () => {
    setFormData({ name: "", url: "", secret: "", events: [], headers: "" });
  };

  const openEditDialog = (endpoint: WebhookEndpoint) => {
    setEditingEndpoint(endpoint);
    setFormData({
      name: endpoint.name,
      url: endpoint.url,
      secret: endpoint.secret || "",
      events: endpoint.events,
      headers: Object.keys(endpoint.headers || {}).length > 0
        ? JSON.stringify(endpoint.headers, null, 2)
        : "",
    });
    setIsDialogOpen(true);
  };

  const handleSubmit = () => {
    if (!formData.name || !formData.url) {
      toast.error("Nome e URL são obrigatórios");
      return;
    }
    if (formData.events.length === 0) {
      toast.error("Selecione pelo menos um evento");
      return;
    }

    if (editingEndpoint) {
      updateMutation.mutate({ id: editingEndpoint.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const toggleEvent = (eventId: string) => {
    setFormData((prev) => ({
      ...prev,
      events: prev.events.includes(eventId)
        ? prev.events.filter((e) => e !== eventId)
        : [...prev.events, eventId],
    }));
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <p className="text-sm text-muted-foreground">
          Configure URLs que receberão webhooks quando eventos ocorrerem.
        </p>
        <Dialog open={isDialogOpen} onOpenChange={(open) => {
          setIsDialogOpen(open);
          if (!open) {
            resetForm();
            setEditingEndpoint(null);
          }
        }}>
          <DialogTrigger asChild>
            <Button size="sm">
              <Plus className="h-4 w-4 mr-2" />
              Novo Endpoint
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>
                {editingEndpoint ? "Editar Endpoint" : "Novo Endpoint"}
              </DialogTitle>
              <DialogDescription>
                Configure a URL e os eventos que serão enviados.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="name">Nome</Label>
                <Input
                  id="name"
                  placeholder="Ex: Meu Sistema ERP"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="url">URL do Webhook</Label>
                <Input
                  id="url"
                  placeholder="https://api.exemplo.com/webhook"
                  value={formData.url}
                  onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="secret">Secret (opcional)</Label>
                <Input
                  id="secret"
                  type="password"
                  placeholder="Usado para assinar os webhooks"
                  value={formData.secret}
                  onChange={(e) => setFormData({ ...formData, secret: e.target.value })}
                />
                <p className="text-xs text-muted-foreground">
                  A assinatura será enviada no header X-Webhook-Signature
                </p>
              </div>

              <div className="space-y-2">
                <Label>Eventos</Label>
                <div className="space-y-2">
                  {AVAILABLE_EVENTS.map((event) => (
                    <label
                      key={event.id}
                      className="flex items-center gap-3 p-3 rounded-lg border cursor-pointer hover:bg-muted/50 transition-colors"
                    >
                      <Checkbox
                        checked={formData.events.includes(event.id)}
                        onCheckedChange={() => toggleEvent(event.id)}
                      />
                      <span className="text-lg">{event.icon}</span>
                      <span className="text-sm font-medium">{event.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="headers">Headers Customizados (JSON)</Label>
                <Input
                  id="headers"
                  placeholder='{"Authorization": "Bearer token"}'
                  value={formData.headers}
                  onChange={(e) => setFormData({ ...formData, headers: e.target.value })}
                />
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                Cancelar
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={createMutation.isPending || updateMutation.isPending}
              >
                {(createMutation.isPending || updateMutation.isPending) && (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                )}
                {editingEndpoint ? "Salvar" : "Criar"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {endpoints?.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="py-12 text-center">
            <ExternalLink className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
            <h3 className="font-medium mb-1">Nenhum endpoint configurado</h3>
            <p className="text-sm text-muted-foreground">
              Adicione seu primeiro endpoint para começar a enviar webhooks.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {endpoints?.map((endpoint) => (
            <Card key={endpoint.id} className="overflow-hidden">
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-medium truncate">{endpoint.name}</h4>
                      <Badge variant={endpoint.is_active ? "default" : "secondary"}>
                        {endpoint.is_active ? "Ativo" : "Inativo"}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground truncate mb-2">
                      {endpoint.url}
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {endpoint.events.map((eventId) => {
                        const event = AVAILABLE_EVENTS.find((e) => e.id === eventId);
                        return (
                          <Badge key={eventId} variant="outline" className="text-xs">
                            {event?.icon} {event?.label || eventId}
                          </Badge>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Switch
                      checked={endpoint.is_active}
                      onCheckedChange={(checked) =>
                        toggleMutation.mutate({ id: endpoint.id, is_active: checked })
                      }
                    />
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => testWebhook(endpoint)}
                      disabled={testingId === endpoint.id}
                    >
                      {testingId === endpoint.id ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Send className="h-4 w-4" />
                      )}
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => openEditDialog(endpoint)}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => setDeleteEndpoint(endpoint)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <AlertDialog open={!!deleteEndpoint} onOpenChange={() => setDeleteEndpoint(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remover Endpoint</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja remover "{deleteEndpoint?.name}"? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteEndpoint && deleteMutation.mutate(deleteEndpoint.id)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Remover
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
