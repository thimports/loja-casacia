import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Loader2, Save, Check, ExternalLink, TestTube } from 'lucide-react';
import { toast } from 'sonner';

interface UTMifyConfigData {
  id?: string;
  api_token: string;
  is_active: boolean;
  platform_name: string;
  gateway_fee_percentage: number;
}

export const UTMifyConfig = () => {
  const [config, setConfig] = useState<UTMifyConfigData>({
    api_token: '',
    is_active: true,
    platform_name: 'FARM-Rio',
    gateway_fee_percentage: 3.99,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [saved, setSaved] = useState(false);
  const [hasConfig, setHasConfig] = useState(false);

  useEffect(() => {
    fetchConfig();
  }, []);

  const fetchConfig = async () => {
    try {
      const { data, error } = await supabase
        .from('utmify_config')
        .select('*')
        .limit(1)
        .maybeSingle();

      if (error) {
        console.error('Erro ao buscar config UTMify:', error);
        return;
      }

      if (data) {
        setConfig({
          id: data.id,
          api_token: data.api_token || '',
          is_active: data.is_active ?? true,
          platform_name: data.platform_name || 'FARM-Rio',
          gateway_fee_percentage: Number(data.gateway_fee_percentage) || 3.99,
        });
        setHasConfig(true);
      }
    } catch (error) {
      console.error('Erro ao buscar config:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    if (!config.api_token.trim()) {
      toast.error('Por favor, insira o API Token da UTMify');
      return;
    }

    setIsSaving(true);
    setSaved(false);

    try {
      if (hasConfig && config.id) {
        // Update existing config
        const { error } = await supabase
          .from('utmify_config')
          .update({
            api_token: config.api_token,
            is_active: config.is_active,
            platform_name: config.platform_name,
            gateway_fee_percentage: config.gateway_fee_percentage,
          })
          .eq('id', config.id);

        if (error) throw error;
      } else {
        // Insert new config
        const { data, error } = await supabase
          .from('utmify_config')
          .insert({
            api_token: config.api_token,
            is_active: config.is_active,
            platform_name: config.platform_name,
            gateway_fee_percentage: config.gateway_fee_percentage,
          })
          .select()
          .single();

        if (error) throw error;
        
        setConfig(prev => ({ ...prev, id: data.id }));
        setHasConfig(true);
      }

      setSaved(true);
      toast.success('Configuração salva com sucesso');
      setTimeout(() => setSaved(false), 2000);
    } catch (error) {
      console.error('Erro ao salvar config:', error);
      toast.error('Erro ao salvar configuração');
    } finally {
      setIsSaving(false);
    }
  };

  const handleTestConnection = async () => {
    if (!config.api_token.trim()) {
      toast.error('Configure o API Token primeiro');
      return;
    }

    setIsTesting(true);

    try {
      // Send a test order to UTMify
      const testPayload = {
        orderId: `TEST-${Date.now()}`,
        amount: 10000, // R$ 100,00 in cents
        paymentMethod: 'pix',
        status: 'waiting_payment',
        customer: {
          name: 'Teste UTMify',
          email: 'teste@utmify.com.br',
          phone: '11999999999',
          document: '12345678909',
        },
        items: [
          {
            id: 'test-product',
            name: 'Produto de Teste',
            quantity: 1,
            unitPrice: 10000,
          },
        ],
        utmParams: {
          utm_source: 'lovable_test',
          utm_medium: 'test',
          utm_campaign: 'integration_test',
        },
        createdAt: new Date().toISOString(),
        isTest: true,
      };

      const { data, error } = await supabase.functions.invoke('utmify-send', {
        body: testPayload,
      });

      if (error) {
        throw error;
      }

      if (data?.success) {
        toast.success('Conexão com UTMify funcionando! Pedido de teste enviado.');
      } else if (data?.skipped) {
        toast.warning(data.reason || 'Envio ignorado');
      } else {
        toast.error(data?.error || 'Erro ao testar conexão');
      }
    } catch (error) {
      console.error('Erro ao testar UTMify:', error);
      toast.error('Erro ao testar conexão com UTMify');
    } finally {
      setIsTesting(false);
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <span className="text-lg">🔗</span>
              Integração UTMify
            </CardTitle>
            <CardDescription>
              Envie automaticamente seus pedidos para a UTMify calcular ROI e lucro
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Label htmlFor="utmify-active" className="text-sm text-muted-foreground">
              {config.is_active ? 'Ativo' : 'Inativo'}
            </Label>
            <Switch
              id="utmify-active"
              checked={config.is_active}
              onCheckedChange={(checked) => setConfig(prev => ({ ...prev, is_active: checked }))}
            />
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="api-token">API Token</Label>
            <Input
              id="api-token"
              type="password"
              placeholder="Cole seu token da UTMify aqui..."
              value={config.api_token}
              onChange={(e) => setConfig(prev => ({ ...prev, api_token: e.target.value }))}
            />
            <p className="text-xs text-muted-foreground">
              Gere o token em{' '}
              <a 
                href="https://app.utmify.com.br/api-credentials" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-primary hover:underline inline-flex items-center gap-1"
              >
                UTMify → API Credentials
                <ExternalLink className="h-3 w-3" />
              </a>
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="platform-name">Nome da Plataforma</Label>
              <Input
                id="platform-name"
                placeholder="FARM-Rio"
                value={config.platform_name}
                onChange={(e) => setConfig(prev => ({ ...prev, platform_name: e.target.value }))}
              />
              <p className="text-xs text-muted-foreground">
                Identificador no dashboard da UTMify
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="gateway-fee">Taxa do Gateway (%)</Label>
              <Input
                id="gateway-fee"
                type="number"
                step="0.01"
                min="0"
                max="100"
                placeholder="3.99"
                value={config.gateway_fee_percentage}
                onChange={(e) => setConfig(prev => ({ ...prev, gateway_fee_percentage: parseFloat(e.target.value) || 0 }))}
              />
              <p className="text-xs text-muted-foreground">
                Usado para calcular lucro líquido
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 pt-4 border-t">
          <Button onClick={handleSave} disabled={isSaving}>
            {isSaving ? (
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
            ) : saved ? (
              <Check className="h-4 w-4 mr-2" />
            ) : (
              <Save className="h-4 w-4 mr-2" />
            )}
            {saved ? 'Salvo!' : 'Salvar'}
          </Button>

          <Button 
            variant="outline" 
            onClick={handleTestConnection} 
            disabled={isTesting || !config.api_token}
          >
            {isTesting ? (
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
            ) : (
              <TestTube className="h-4 w-4 mr-2" />
            )}
            Testar Conexão
          </Button>
        </div>

        <div className="bg-muted/50 rounded-lg p-4 space-y-2">
          <h4 className="font-medium text-sm">Eventos enviados automaticamente:</h4>
          <ul className="text-sm text-muted-foreground space-y-1">
            <li>• <strong>PIX gerado:</strong> status <code className="bg-muted px-1 rounded">waiting_payment</code></li>
            <li>• <strong>PIX confirmado:</strong> atualiza para <code className="bg-muted px-1 rounded">paid</code></li>
            <li>• <strong>Cartão aprovado:</strong> status <code className="bg-muted px-1 rounded">paid</code> imediatamente</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
};
