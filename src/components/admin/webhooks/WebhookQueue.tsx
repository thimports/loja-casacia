import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Loader2, RotateCcw, Trash2, Clock, Play } from "lucide-react";
import { toast } from "sonner";
import { format, formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";

interface QueueItem {
  id: string;
  log_id: string;
  endpoint_id: string;
  next_retry_at: string;
  retry_count: number;
  max_retries: number;
  created_at: string;
  webhook_logs: {
    event_type: string;
    payload: Record<string, unknown>;
  };
  webhook_endpoints: {
    name: string;
    url: string;
  };
}

export function WebhookQueue() {
  const queryClient = useQueryClient();

  const { data: queueItems, isLoading, refetch } = useQuery({
    queryKey: ["webhook-queue"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("webhook_queue")
        .select(`
          *,
          webhook_logs(event_type, payload),
          webhook_endpoints(name, url)
        `)
        .order("next_retry_at", { ascending: true });

      if (error) throw error;
      return data as QueueItem[];
    },
    refetchInterval: 5000,
  });

  const processQueueMutation = useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase.functions.invoke("webhook-retry");
      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["webhook-queue"] });
      queryClient.invalidateQueries({ queryKey: ["webhook-logs"] });
      toast.success(`Processados: ${data.successful} sucesso, ${data.failed} falha`);
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  const removeFromQueueMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("webhook_queue").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["webhook-queue"] });
      toast.success("Item removido da fila");
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  const clearQueueMutation = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("webhook_queue").delete().neq("id", "");
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["webhook-queue"] });
      toast.success("Fila limpa");
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-muted-foreground">
          Webhooks que falharam e estão aguardando nova tentativa.
        </p>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => refetch()}>
            <RotateCcw className="h-4 w-4 mr-2" />
            Atualizar
          </Button>
          {queueItems && queueItems.length > 0 && (
            <>
              <Button
                size="sm"
                onClick={() => processQueueMutation.mutate()}
                disabled={processQueueMutation.isPending}
              >
                {processQueueMutation.isPending ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Play className="h-4 w-4 mr-2" />
                )}
                Processar Agora
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={() => clearQueueMutation.mutate()}
                disabled={clearQueueMutation.isPending}
              >
                {clearQueueMutation.isPending ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Trash2 className="h-4 w-4 mr-2" />
                )}
                Limpar Fila
              </Button>
            </>
          )}
        </div>
      </div>

      {queueItems?.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="py-12 text-center">
            <RotateCcw className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
            <h3 className="font-medium mb-1">Fila vazia</h3>
            <p className="text-sm text-muted-foreground">
              Não há webhooks aguardando retentativa.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {queueItems?.map((item) => {
            const isReady = new Date(item.next_retry_at) <= new Date();

            return (
              <Card key={item.id}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2">
                        <h4 className="font-medium">{item.webhook_endpoints?.name || "Endpoint removido"}</h4>
                        <Badge variant="outline">{item.webhook_logs?.event_type}</Badge>
                        <Badge variant={isReady ? "default" : "secondary"}>
                          Tentativa {item.retry_count + 1}/{item.max_retries}
                        </Badge>
                      </div>

                      <p className="text-sm text-muted-foreground truncate mb-2">
                        {item.webhook_endpoints?.url || "URL não disponível"}
                      </p>

                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        {isReady ? (
                          <span className="text-primary font-medium">Pronto para envio</span>
                        ) : (
                          <span>
                            Próxima tentativa{" "}
                            {formatDistanceToNow(new Date(item.next_retry_at), {
                              addSuffix: true,
                              locale: ptBR,
                            })}
                          </span>
                        )}
                      </div>
                    </div>

                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeFromQueueMutation.mutate(item.id)}
                      disabled={removeFromQueueMutation.isPending}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
