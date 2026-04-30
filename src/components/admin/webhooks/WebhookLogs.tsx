import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Loader2, CheckCircle, XCircle, Clock, RotateCcw, ArrowUpRight, ArrowDownLeft, Eye } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

interface WebhookLog {
  id: string;
  endpoint_id: string | null;
  direction: "outgoing" | "incoming";
  event_type: string;
  payload: Record<string, unknown>;
  response_status: number | null;
  response_body: string | null;
  headers: Record<string, string> | null;
  attempts: number;
  status: "pending" | "success" | "failed" | "retrying";
  error_message: string | null;
  processed_at: string | null;
  created_at: string;
  webhook_endpoints?: {
    name: string;
    url: string;
  } | null;
}

export function WebhookLogs() {
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [directionFilter, setDirectionFilter] = useState<string>("all");
  const [selectedLog, setSelectedLog] = useState<WebhookLog | null>(null);

  const { data: logs, isLoading, refetch } = useQuery({
    queryKey: ["webhook-logs", statusFilter, directionFilter],
    queryFn: async () => {
      let query = supabase
        .from("webhook_logs")
        .select(`
          *,
          webhook_endpoints(name, url)
        `)
        .order("created_at", { ascending: false })
        .limit(100);

      if (statusFilter !== "all") {
        query = query.eq("status", statusFilter);
      }
      if (directionFilter !== "all") {
        query = query.eq("direction", directionFilter);
      }

      const { data, error } = await query;
      if (error) throw error;
      return data as WebhookLog[];
    },
    refetchInterval: 10000,
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "success":
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case "failed":
        return <XCircle className="h-4 w-4 text-destructive" />;
      case "retrying":
        return <RotateCcw className="h-4 w-4 text-yellow-500" />;
      default:
        return <Clock className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
      success: "default",
      failed: "destructive",
      retrying: "secondary",
      pending: "outline",
    };
    const labels: Record<string, string> = {
      success: "Sucesso",
      failed: "Falhou",
      retrying: "Retentando",
      pending: "Pendente",
    };
    return (
      <Badge variant={variants[status] || "outline"}>
        {labels[status] || status}
      </Badge>
    );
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
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos</SelectItem>
              <SelectItem value="success">Sucesso</SelectItem>
              <SelectItem value="failed">Falhou</SelectItem>
              <SelectItem value="retrying">Retentando</SelectItem>
              <SelectItem value="pending">Pendente</SelectItem>
            </SelectContent>
          </Select>

          <Select value={directionFilter} onValueChange={setDirectionFilter}>
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="Direção" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos</SelectItem>
              <SelectItem value="outgoing">Saída</SelectItem>
              <SelectItem value="incoming">Entrada</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Button variant="outline" size="sm" onClick={() => refetch()}>
          <RotateCcw className="h-4 w-4 mr-2" />
          Atualizar
        </Button>
      </div>

      {logs?.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="py-12 text-center">
            <Clock className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
            <h3 className="font-medium mb-1">Nenhum log encontrado</h3>
            <p className="text-sm text-muted-foreground">
              Os logs de webhooks aparecerão aqui quando houver atividade.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {logs?.map((log) => (
            <Card
              key={log.id}
              className="cursor-pointer hover:bg-muted/30 transition-colors"
              onClick={() => setSelectedLog(log)}
            >
              <CardContent className="p-4">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    {getStatusIcon(log.status)}
                    <div className="flex items-center gap-2">
                      {log.direction === "outgoing" ? (
                        <ArrowUpRight className="h-4 w-4 text-blue-500" />
                      ) : (
                        <ArrowDownLeft className="h-4 w-4 text-green-500" />
                      )}
                      <Badge variant="outline" className="text-xs">
                        {log.event_type}
                      </Badge>
                    </div>
                    {log.webhook_endpoints && (
                      <span className="text-sm text-muted-foreground truncate">
                        → {log.webhook_endpoints.name}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    {log.response_status && (
                      <Badge
                        variant={log.response_status < 400 ? "outline" : "destructive"}
                        className="text-xs"
                      >
                        HTTP {log.response_status}
                      </Badge>
                    )}
                    {getStatusBadge(log.status)}
                    <span className="text-xs text-muted-foreground">
                      {format(new Date(log.created_at), "dd/MM HH:mm:ss", { locale: ptBR })}
                    </span>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <Eye className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                {log.error_message && (
                  <p className="text-sm text-destructive mt-2 truncate">
                    {log.error_message}
                  </p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={!!selectedLog} onOpenChange={() => setSelectedLog(null)}>
        <DialogContent className="max-w-2xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {selectedLog && getStatusIcon(selectedLog.status)}
              Detalhes do Webhook
            </DialogTitle>
            <DialogDescription>
              {selectedLog && format(new Date(selectedLog.created_at), "dd 'de' MMMM 'às' HH:mm:ss", { locale: ptBR })}
            </DialogDescription>
          </DialogHeader>

          {selectedLog && (
            <ScrollArea className="max-h-[60vh]">
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-medium mb-1">Direção</p>
                    <Badge variant="outline">
                      {selectedLog.direction === "outgoing" ? "Saída" : "Entrada"}
                    </Badge>
                  </div>
                  <div>
                    <p className="text-sm font-medium mb-1">Evento</p>
                    <Badge variant="secondary">{selectedLog.event_type}</Badge>
                  </div>
                  <div>
                    <p className="text-sm font-medium mb-1">Status</p>
                    {getStatusBadge(selectedLog.status)}
                  </div>
                  <div>
                    <p className="text-sm font-medium mb-1">Tentativas</p>
                    <span className="text-sm">{selectedLog.attempts}</span>
                  </div>
                </div>

                {selectedLog.webhook_endpoints && (
                  <div>
                    <p className="text-sm font-medium mb-1">Endpoint</p>
                    <p className="text-sm">{selectedLog.webhook_endpoints.name}</p>
                    <p className="text-xs text-muted-foreground truncate">
                      {selectedLog.webhook_endpoints.url}
                    </p>
                  </div>
                )}

                {selectedLog.error_message && (
                  <div>
                    <p className="text-sm font-medium mb-1 text-destructive">Erro</p>
                    <p className="text-sm text-destructive">{selectedLog.error_message}</p>
                  </div>
                )}

                <div>
                  <p className="text-sm font-medium mb-1">Payload</p>
                  <pre className="text-xs bg-muted p-3 rounded-lg overflow-auto max-h-40">
                    {JSON.stringify(selectedLog.payload, null, 2)}
                  </pre>
                </div>

                {selectedLog.headers && Object.keys(selectedLog.headers).length > 0 && (
                  <div>
                    <p className="text-sm font-medium mb-1">Headers</p>
                    <pre className="text-xs bg-muted p-3 rounded-lg overflow-auto max-h-40">
                      {JSON.stringify(selectedLog.headers, null, 2)}
                    </pre>
                  </div>
                )}

                {selectedLog.response_body && (
                  <div>
                    <p className="text-sm font-medium mb-1">Resposta</p>
                    <pre className="text-xs bg-muted p-3 rounded-lg overflow-auto max-h-40">
                      {selectedLog.response_body}
                    </pre>
                  </div>
                )}
              </div>
            </ScrollArea>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
