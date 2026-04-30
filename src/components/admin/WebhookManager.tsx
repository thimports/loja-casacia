import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Webhook, Send, Inbox, RotateCcw, Activity } from "lucide-react";
import { WebhookEndpoints } from "./webhooks/WebhookEndpoints";
import { WebhookLogs } from "./webhooks/WebhookLogs";
import { WebhookIncoming } from "./webhooks/WebhookIncoming";
import { WebhookQueue } from "./webhooks/WebhookQueue";

export function WebhookManager() {
  const [activeTab, setActiveTab] = useState("endpoints");

  return (
    <Card className="border-border/50">
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-primary/10">
            <Webhook className="h-6 w-6 text-primary" />
          </div>
          <div>
            <CardTitle>Gerenciador de Webhooks</CardTitle>
            <CardDescription>
              Configure webhooks de saída e receba webhooks de sistemas externos
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-4 mb-6">
            <TabsTrigger value="endpoints" className="flex items-center gap-2">
              <Send className="h-4 w-4" />
              <span className="hidden sm:inline">Endpoints</span>
            </TabsTrigger>
            <TabsTrigger value="incoming" className="flex items-center gap-2">
              <Inbox className="h-4 w-4" />
              <span className="hidden sm:inline">Entrada</span>
            </TabsTrigger>
            <TabsTrigger value="logs" className="flex items-center gap-2">
              <Activity className="h-4 w-4" />
              <span className="hidden sm:inline">Logs</span>
            </TabsTrigger>
            <TabsTrigger value="queue" className="flex items-center gap-2">
              <RotateCcw className="h-4 w-4" />
              <span className="hidden sm:inline">Fila</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="endpoints">
            <WebhookEndpoints />
          </TabsContent>

          <TabsContent value="incoming">
            <WebhookIncoming />
          </TabsContent>

          <TabsContent value="logs">
            <WebhookLogs />
          </TabsContent>

          <TabsContent value="queue">
            <WebhookQueue />
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
