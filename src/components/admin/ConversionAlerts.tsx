import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AlertTriangle, Bell, BellOff, Check, RefreshCw, TrendingDown, Settings, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface ConversionAlert {
  id: string;
  alert_type: string;
  zone_id: string | null;
  product_slug: string | null;
  current_rate: number;
  previous_rate: number;
  drop_percentage: number;
  threshold: number;
  severity: string;
  is_read: boolean;
  is_resolved: boolean;
  period_start: string;
  period_end: string;
  created_at: string;
  resolved_at: string | null;
}

const ZONE_LABELS: Record<string, string> = {
  images: 'Imagens',
  info: 'Info Produto',
  sizes: 'Tamanhos',
  cta: 'Botão Comprar',
  details: 'Detalhes',
  related: 'Relacionados',
};

export const ConversionAlerts = () => {
  const [alerts, setAlerts] = useState<ConversionAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const [checkingAlerts, setCheckingAlerts] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [warningThreshold, setWarningThreshold] = useState(15);
  const [criticalThreshold, setCriticalThreshold] = useState(30);
  const [savingSettings, setSavingSettings] = useState(false);

  // Fetch alerts
  const fetchAlerts = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('conversion_alerts')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(50);

    if (error) {
      console.error('Error fetching alerts:', error);
    } else {
      setAlerts(data || []);
    }
    setLoading(false);
  };

  // Fetch settings
  const fetchSettings = async () => {
    const { data } = await supabase
      .from('alert_settings')
      .select('setting_key, setting_value')
      .eq('setting_key', 'conversion_thresholds')
      .maybeSingle();

    if (data?.setting_value) {
      const thresholds = data.setting_value as { warning?: number; critical?: number };
      setWarningThreshold(thresholds.warning || 15);
      setCriticalThreshold(thresholds.critical || 30);
    }
  };

  useEffect(() => {
    fetchAlerts();
    fetchSettings();
  }, []);

  // Mark alert as read
  const markAsRead = async (alertId: string) => {
    const { error } = await supabase
      .from('conversion_alerts')
      .update({ is_read: true })
      .eq('id', alertId);

    if (!error) {
      setAlerts(prev => prev.map(a => 
        a.id === alertId ? { ...a, is_read: true } : a
      ));
    }
  };

  // Mark alert as resolved
  const markAsResolved = async (alertId: string) => {
    const { error } = await supabase
      .from('conversion_alerts')
      .update({ is_resolved: true, resolved_at: new Date().toISOString() })
      .eq('id', alertId);

    if (!error) {
      setAlerts(prev => prev.map(a => 
        a.id === alertId ? { ...a, is_resolved: true, resolved_at: new Date().toISOString() } : a
      ));
      toast.success('Alerta marcado como resolvido');
    }
  };

  // Run check manually
  const runCheck = async () => {
    setCheckingAlerts(true);
    try {
      const { data, error } = await supabase.functions.invoke('check-conversion-alerts');
      
      if (error) throw error;
      
      toast.success(`Verificação concluída. ${data.alerts_created} alertas criados.`);
      fetchAlerts();
    } catch (error) {
      console.error('Error running check:', error);
      toast.error('Erro ao verificar conversões');
    }
    setCheckingAlerts(false);
  };

  // Save settings
  const saveSettings = async () => {
    setSavingSettings(true);
    try {
      const { error } = await supabase
        .from('alert_settings')
        .update({ 
          setting_value: { warning: warningThreshold, critical: criticalThreshold },
          updated_at: new Date().toISOString()
        })
        .eq('setting_key', 'conversion_thresholds');

      if (error) throw error;
      toast.success('Configurações salvas');
      setShowSettings(false);
    } catch (error) {
      console.error('Error saving settings:', error);
      toast.error('Erro ao salvar configurações');
    }
    setSavingSettings(false);
  };

  const unreadCount = alerts.filter(a => !a.is_read && !a.is_resolved).length;
  const unresolvedAlerts = alerts.filter(a => !a.is_resolved);
  const resolvedAlerts = alerts.filter(a => a.is_resolved);

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h2 className="text-lg font-medium">Alertas de Conversão</h2>
          {unreadCount > 0 && (
            <Badge variant="destructive">{unreadCount} novos</Badge>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowSettings(!showSettings)}
          >
            <Settings className="h-4 w-4 mr-1" />
            Config
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={runCheck}
            disabled={checkingAlerts}
          >
            {checkingAlerts ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4 mr-1" />
            )}
            Verificar
          </Button>
        </div>
      </div>

      {/* Settings Panel */}
      {showSettings && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Configurações de Alertas</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="warning">Limite Warning (%)</Label>
                <Input
                  id="warning"
                  type="number"
                  value={warningThreshold}
                  onChange={(e) => setWarningThreshold(Number(e.target.value))}
                  min={1}
                  max={100}
                />
                <p className="text-xs text-muted-foreground">
                  Alerta amarelo quando queda &gt;= este valor
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="critical">Limite Critical (%)</Label>
                <Input
                  id="critical"
                  type="number"
                  value={criticalThreshold}
                  onChange={(e) => setCriticalThreshold(Number(e.target.value))}
                  min={1}
                  max={100}
                />
                <p className="text-xs text-muted-foreground">
                  Alerta vermelho quando queda &gt;= este valor
                </p>
              </div>
            </div>
            <Button onClick={saveSettings} disabled={savingSettings}>
              {savingSettings ? (
                <Loader2 className="h-4 w-4 animate-spin mr-1" />
              ) : (
                <Check className="h-4 w-4 mr-1" />
              )}
              Salvar
            </Button>
          </CardContent>
        </Card>
      )}

      {/* No Alerts */}
      {alerts.length === 0 && (
        <Card>
          <CardContent className="py-10 text-center">
            <Bell className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-muted-foreground">Nenhum alerta de conversão</p>
            <p className="text-sm text-muted-foreground mt-2">
              Os alertas serão criados automaticamente quando houver quedas significativas.
            </p>
          </CardContent>
        </Card>
      )}

      {/* Active Alerts */}
      {unresolvedAlerts.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
            Alertas Ativos ({unresolvedAlerts.length})
          </h3>
          {unresolvedAlerts.map(alert => (
            <Card 
              key={alert.id} 
              className={`border-l-4 ${
                alert.severity === 'critical' 
                  ? 'border-l-red-500 bg-red-50/50' 
                  : 'border-l-yellow-500 bg-yellow-50/50'
              } ${!alert.is_read ? 'ring-2 ring-primary/20' : ''}`}
              onClick={() => !alert.is_read && markAsRead(alert.id)}
            >
              <CardContent className="py-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div className={`p-2 rounded-full ${
                      alert.severity === 'critical' 
                        ? 'bg-red-100 text-red-600' 
                        : 'bg-yellow-100 text-yellow-600'
                    }`}>
                      <TrendingDown className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium">
                          {alert.zone_id ? ZONE_LABELS[alert.zone_id] || alert.zone_id : 'Geral'}
                        </span>
                        <Badge variant={alert.severity === 'critical' ? 'destructive' : 'secondary'}>
                          {alert.severity}
                        </Badge>
                        {!alert.is_read && (
                          <Badge variant="outline" className="text-xs">Novo</Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Queda de <span className="font-semibold text-foreground">
                          {alert.drop_percentage.toFixed(1)}%
                        </span> na taxa de cliques
                      </p>
                      <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                        <span>
                          Anterior: {alert.previous_rate.toFixed(1)}% → Atual: {alert.current_rate.toFixed(1)}%
                        </span>
                        <span>
                          {formatDistanceToNow(new Date(alert.created_at), { 
                            addSuffix: true, 
                            locale: ptBR 
                          })}
                        </span>
                      </div>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      markAsResolved(alert.id);
                    }}
                  >
                    <Check className="h-4 w-4 mr-1" />
                    Resolver
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Resolved Alerts */}
      {resolvedAlerts.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
            Resolvidos ({resolvedAlerts.length})
          </h3>
          {resolvedAlerts.slice(0, 5).map(alert => (
            <Card key={alert.id} className="opacity-60">
              <CardContent className="py-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <BellOff className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">
                      {alert.zone_id ? ZONE_LABELS[alert.zone_id] || alert.zone_id : 'Geral'} - 
                      Queda de {alert.drop_percentage.toFixed(1)}%
                    </span>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    Resolvido {alert.resolved_at && formatDistanceToNow(new Date(alert.resolved_at), { 
                      addSuffix: true, 
                      locale: ptBR 
                    })}
                  </span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
