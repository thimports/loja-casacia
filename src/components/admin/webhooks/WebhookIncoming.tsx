import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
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
import { Plus, Trash2, Copy, Loader2, Key, Check } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

interface IncomingToken {
  id: string;
  name: string;
  token: string;
  is_active: boolean;
  last_used_at: string | null;
  created_at: string;
}

function generateToken(): string {
  const array = new Uint8Array(32);
  crypto.getRandomValues(array);
  return Array.from(array, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export function WebhookIncoming() {
  const queryClient = useQueryClient();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [deleteToken, setDeleteToken] = useState<IncomingToken | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [formData, setFormData] = useState({ name: "" });

  const webhookBaseUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/webhook-receive`;

  const { data: tokens, isLoading } = useQuery({
    queryKey: ["incoming-webhook-tokens"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("incoming_webhook_tokens")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data as IncomingToken[];
    },
  });

  const createMutation = useMutation({
    mutationFn: async (name: string) => {
      const token = generateToken();
      const { error } = await supabase.from("incoming_webhook_tokens").insert({
        name,
        token,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["incoming-webhook-tokens"] });
      toast.success("Token criado com sucesso!");
      setFormData({ name: "" });
      setIsDialogOpen(false);
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("incoming_webhook_tokens").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["incoming-webhook-tokens"] });
      toast.success("Token removido!");
      setDeleteToken(null);
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  const toggleMutation = useMutation({
    mutationFn: async ({ id, is_active }: { id: string; is_active: boolean }) => {
      const { error } = await supabase
        .from("incoming_webhook_tokens")
        .update({ is_active })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["incoming-webhook-tokens"] });
    },
  });

  const copyUrl = async (token: IncomingToken) => {
    const url = `${webhookBaseUrl}?token=${token.token}`;
    await navigator.clipboard.writeText(url);
    setCopiedId(token.id);
    toast.success("URL copiada!");
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleSubmit = () => {
    if (!formData.name.trim()) {
      toast.error("Nome é obrigatório");
      return;
    }
    createMutation.mutate(formData.name);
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
      <div className="flex justify-between items-start gap-4">
        <div>
          <p className="text-sm text-muted-foreground mb-2">
            Crie tokens de acesso para sistemas externos enviarem webhooks para sua aplicação.
          </p>
          <div className="p-3 bg-muted rounded-lg">
            <p className="text-xs font-medium mb-1">URL Base para Webhooks de Entrada:</p>
            <code className="text-xs text-primary break-all">{webhookBaseUrl}</code>
          </div>
        </div>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button size="sm">
              <Plus className="h-4 w-4 mr-2" />
              Novo Token
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Novo Token de Acesso</DialogTitle>
              <DialogDescription>
                Crie um token para permitir que sistemas externos enviem webhooks.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="token-name">Nome do Sistema</Label>
                <Input
                  id="token-name"
                  placeholder="Ex: Sistema ERP"
                  value={formData.name}
                  onChange={(e) => setFormData({ name: e.target.value })}
                />
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                Cancelar
              </Button>
              <Button onClick={handleSubmit} disabled={createMutation.isPending}>
                {createMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                Criar Token
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {tokens?.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="py-12 text-center">
            <Key className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
            <h3 className="font-medium mb-1">Nenhum token configurado</h3>
            <p className="text-sm text-muted-foreground">
              Crie um token para começar a receber webhooks de sistemas externos.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {tokens?.map((token) => (
            <Card key={token.id}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2">
                      <h4 className="font-medium">{token.name}</h4>
                      <Badge variant={token.is_active ? "default" : "secondary"}>
                        {token.is_active ? "Ativo" : "Inativo"}
                      </Badge>
                    </div>

                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground">
                        Token: <code className="bg-muted px-1 rounded">{token.token.substring(0, 16)}...</code>
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Criado em: {format(new Date(token.created_at), "dd/MM/yyyy HH:mm", { locale: ptBR })}
                      </p>
                      {token.last_used_at && (
                        <p className="text-xs text-muted-foreground">
                          Último uso: {format(new Date(token.last_used_at), "dd/MM/yyyy HH:mm", { locale: ptBR })}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Switch
                      checked={token.is_active}
                      onCheckedChange={(checked) =>
                        toggleMutation.mutate({ id: token.id, is_active: checked })
                      }
                    />
                    <Button variant="outline" size="icon" onClick={() => copyUrl(token)}>
                      {copiedId === token.id ? (
                        <Check className="h-4 w-4 text-green-500" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => setDeleteToken(token)}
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

      <AlertDialog open={!!deleteToken} onOpenChange={() => setDeleteToken(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remover Token</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja remover o token "{deleteToken?.name}"? 
              Sistemas que usam este token não poderão mais enviar webhooks.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteToken && deleteMutation.mutate(deleteToken.id)}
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
