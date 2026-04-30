import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2, RefreshCw, TrendingUp, Eye, MousePointer, DollarSign, Users, BarChart3, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

interface AccountInsight {
  impressions: number;
  clicks: number;
  spend: number;
  reach: number;
  ctr: number;
  cpc: number;
  cpm: number;
}

interface CampaignInsight {
  campaign_id: string;
  campaign_name: string;
  status: string;
  objective: string;
  impressions: number;
  clicks: number;
  spend: number;
  reach: number;
  ctr: number;
  cpc: number;
  cpm: number;
}

interface MetricsData {
  account: AccountInsight;
  campaigns: CampaignInsight[];
  date_preset: string;
}

const DATE_PRESETS = [
  { value: 'today', label: 'Hoje' },
  { value: 'yesterday', label: 'Ontem' },
  { value: 'last_7d', label: 'Últimos 7 dias' },
  { value: 'last_14d', label: 'Últimos 14 dias' },
  { value: 'last_30d', label: 'Últimos 30 dias' },
  { value: 'this_month', label: 'Este mês' },
  { value: 'last_month', label: 'Mês passado' },
];

export function MetaAdsMetrics() {
  const [data, setData] = useState<MetricsData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [datePreset, setDatePreset] = useState('last_7d');

  const fetchMetrics = async (preset: string = datePreset) => {
    setIsLoading(true);
    setError(null);

    try {
      const { data: result, error: fetchError } = await supabase.functions.invoke('meta-ads-insights', {
        body: { date_preset: preset },
      });

      if (fetchError) {
        console.error('Error fetching metrics:', fetchError);
        setError(fetchError.message || 'Erro ao buscar métricas');
        return;
      }

      if (result.error) {
        setError(result.error);
        return;
      }

      setData(result);
    } catch (err) {
      console.error('Error fetching metrics:', err);
      setError('Erro ao buscar métricas');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchMetrics();
  }, []);

  const handleDateChange = (value: string) => {
    setDatePreset(value);
    fetchMetrics(value);
  };

  const formatNumber = (num: number) => {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M';
    }
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return num.toLocaleString('pt-BR');
  };

  const formatCurrency = (value: number) => {
    return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  };

  const formatPercent = (value: number) => {
    return value.toFixed(2) + '%';
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ACTIVE':
        return 'bg-green-100 text-green-700';
      case 'PAUSED':
        return 'bg-yellow-100 text-yellow-700';
      case 'ARCHIVED':
        return 'bg-gray-100 text-gray-700';
      default:
        return 'bg-muted text-muted-foreground';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'ACTIVE':
        return 'Ativa';
      case 'PAUSED':
        return 'Pausada';
      case 'ARCHIVED':
        return 'Arquivada';
      default:
        return status;
    }
  };

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            Métricas Meta Ads
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <AlertCircle className="h-8 w-8 text-amber-500 mb-3" />
            <p className="text-sm text-muted-foreground mb-4">{error}</p>
            <Button variant="outline" size="sm" onClick={() => fetchMetrics()}>
              <RefreshCw className="h-4 w-4 mr-2" />
              Tentar novamente
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-medium flex items-center gap-2">
          <BarChart3 className="h-5 w-5" />
          Métricas Meta Ads
        </h3>
        <div className="flex items-center gap-2">
          <Select value={datePreset} onValueChange={handleDateChange}>
            <SelectTrigger className="w-[160px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {DATE_PRESETS.map((preset) => (
                <SelectItem key={preset.value} value={preset.value}>
                  {preset.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            variant="outline"
            size="icon"
            onClick={() => fetchMetrics()}
            disabled={isLoading}
          >
            <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
          </Button>
        </div>
      </div>

      {isLoading && !data ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : data ? (
        <>
          {/* Account Overview Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <Card>
              <CardContent className="pt-4">
                <div className="flex items-center gap-2 text-muted-foreground mb-1">
                  <Eye className="h-4 w-4" />
                  <span className="text-xs">Impressões</span>
                </div>
                <p className="text-2xl font-bold">{formatNumber(data.account.impressions)}</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-4">
                <div className="flex items-center gap-2 text-muted-foreground mb-1">
                  <MousePointer className="h-4 w-4" />
                  <span className="text-xs">Cliques</span>
                </div>
                <p className="text-2xl font-bold">{formatNumber(data.account.clicks)}</p>
                <p className="text-xs text-muted-foreground">
                  CTR: {formatPercent(data.account.ctr)}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-4">
                <div className="flex items-center gap-2 text-muted-foreground mb-1">
                  <Users className="h-4 w-4" />
                  <span className="text-xs">Alcance</span>
                </div>
                <p className="text-2xl font-bold">{formatNumber(data.account.reach)}</p>
              </CardContent>
            </Card>

            <Card className="border-green-200 bg-green-50/50">
              <CardContent className="pt-4">
                <div className="flex items-center gap-2 text-green-700 mb-1">
                  <DollarSign className="h-4 w-4" />
                  <span className="text-xs">Investido</span>
                </div>
                <p className="text-2xl font-bold text-green-700">{formatCurrency(data.account.spend)}</p>
                <p className="text-xs text-green-600">
                  CPC: {formatCurrency(data.account.cpc)} | CPM: {formatCurrency(data.account.cpm)}
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Campaigns Table */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base font-medium">
                Campanhas ({data.campaigns.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {data.campaigns.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">
                  Nenhuma campanha encontrada no período
                </p>
              ) : (
                <div className="space-y-3">
                  {data.campaigns.map((campaign) => (
                    <div
                      key={campaign.campaign_id}
                      className="p-4 rounded-lg border bg-muted/30"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h4 className="font-medium text-sm">{campaign.campaign_name}</h4>
                          <p className="text-xs text-muted-foreground capitalize">
                            {campaign.objective?.toLowerCase().replace(/_/g, ' ')}
                          </p>
                        </div>
                        <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(campaign.status)}`}>
                          {getStatusLabel(campaign.status)}
                        </span>
                      </div>
                      
                      <div className="grid grid-cols-4 gap-4 text-sm">
                        <div>
                          <p className="text-xs text-muted-foreground">Impressões</p>
                          <p className="font-medium">{formatNumber(campaign.impressions)}</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Cliques</p>
                          <p className="font-medium">{formatNumber(campaign.clicks)}</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">CTR</p>
                          <p className="font-medium">{formatPercent(campaign.ctr)}</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Investido</p>
                          <p className="font-medium text-green-600">{formatCurrency(campaign.spend)}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </>
      ) : null}
    </div>
  );
}
