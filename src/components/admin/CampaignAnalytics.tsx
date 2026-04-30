import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Cell, LabelList, Tooltip, FunnelChart, Funnel } from 'recharts';
import { TrendingUp, Target, DollarSign, Users, ShoppingCart, CreditCard, ArrowRight, Filter, ChevronDown, ChevronUp } from 'lucide-react';
import { DateRange, getDateRangeTimestamp, getDateRangeLabel } from './DateRangeFilter';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';

interface CampaignData {
  campaign: string;
  source: string;
  medium: string;
  visitors: number;
  cartsStarted: number;
  checkoutReached: number;
  purchases: number;
  revenue: number;
  avgTicket: number;
  conversionRate: number;
}

interface FunnelStep {
  name: string;
  value: number;
  fill: string;
}

interface CampaignAnalyticsProps {
  dateRange: DateRange;
}

export const CampaignAnalytics = ({ dateRange }: CampaignAnalyticsProps) => {
  const [campaigns, setCampaigns] = useState<CampaignData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCampaign, setSelectedCampaign] = useState<string | null>(null);
  const [isTableOpen, setIsTableOpen] = useState(true);

  const fetchCampaignData = async () => {
    try {
      setIsLoading(true);
      const { start, end } = getDateRangeTimestamp(dateRange);

      // Fetch presence logs for visitors by campaign
      const { data: presenceData } = await supabase
        .from('presence_logs')
        .select('session_id, utm_source, utm_medium, utm_campaign, utm_content')
        .not('utm_campaign', 'is', null)
        .gte('first_seen_at', start)
        .lt('first_seen_at', end);

      // Fetch abandoned carts by campaign
      const { data: cartsData } = await supabase
        .from('abandoned_carts')
        .select('session_id, utm_source, utm_medium, utm_campaign, cart_total, last_step')
        .not('utm_campaign', 'is', null)
        .gte('created_at', start)
        .lt('created_at', end);

      // Fetch transactions by campaign
      const { data: txData } = await supabase
        .from('transactions')
        .select('order_id, utm_source, utm_medium, utm_campaign, amount, status')
        .not('utm_campaign', 'is', null)
        .gte('created_at', start)
        .lt('created_at', end);

      // Aggregate data by campaign
      const campaignMap = new Map<string, CampaignData>();

      // Process presence data
      const sessionsByCampaign = new Map<string, Set<string>>();
      (presenceData || []).forEach(log => {
        const key = log.utm_campaign || 'Direto';
        if (!sessionsByCampaign.has(key)) {
          sessionsByCampaign.set(key, new Set());
        }
        sessionsByCampaign.get(key)!.add(log.session_id);

        if (!campaignMap.has(key)) {
          campaignMap.set(key, {
            campaign: key,
            source: log.utm_source || 'direto',
            medium: log.utm_medium || '-',
            visitors: 0,
            cartsStarted: 0,
            checkoutReached: 0,
            purchases: 0,
            revenue: 0,
            avgTicket: 0,
            conversionRate: 0,
          });
        }
      });

      // Set visitors count from unique sessions
      sessionsByCampaign.forEach((sessions, campaign) => {
        const data = campaignMap.get(campaign);
        if (data) {
          data.visitors = sessions.size;
        }
      });

      // Process carts data
      const cartsByCampaign = new Map<string, Set<string>>();
      const checkoutByCampaign = new Map<string, Set<string>>();
      
      (cartsData || []).forEach(cart => {
        const key = cart.utm_campaign || 'Direto';
        
        if (!cartsByCampaign.has(key)) {
          cartsByCampaign.set(key, new Set());
        }
        cartsByCampaign.get(key)!.add(cart.session_id);

        // Check if reached checkout (has last_step beyond initial)
        if (cart.last_step && ['dados', 'endereco', 'entrega', 'pagamento'].includes(cart.last_step)) {
          if (!checkoutByCampaign.has(key)) {
            checkoutByCampaign.set(key, new Set());
          }
          checkoutByCampaign.get(key)!.add(cart.session_id);
        }

        if (!campaignMap.has(key)) {
          campaignMap.set(key, {
            campaign: key,
            source: cart.utm_source || 'direto',
            medium: cart.utm_medium || '-',
            visitors: 0,
            cartsStarted: 0,
            checkoutReached: 0,
            purchases: 0,
            revenue: 0,
            avgTicket: 0,
            conversionRate: 0,
          });
        }
      });

      cartsByCampaign.forEach((sessions, campaign) => {
        const data = campaignMap.get(campaign);
        if (data) {
          data.cartsStarted = sessions.size;
        }
      });

      checkoutByCampaign.forEach((sessions, campaign) => {
        const data = campaignMap.get(campaign);
        if (data) {
          data.checkoutReached = sessions.size;
        }
      });

      // Process transactions
      const purchasesByCampaign = new Map<string, { count: number; revenue: number }>();
      
      (txData || []).forEach(tx => {
        const key = tx.utm_campaign || 'Direto';
        const isPaid = tx.status === 'paid' || tx.status === 'confirmed';
        
        if (!purchasesByCampaign.has(key)) {
          purchasesByCampaign.set(key, { count: 0, revenue: 0 });
        }
        
        if (isPaid) {
          const stats = purchasesByCampaign.get(key)!;
          stats.count += 1;
          stats.revenue += tx.amount || 0;
        }

        if (!campaignMap.has(key)) {
          campaignMap.set(key, {
            campaign: key,
            source: tx.utm_source || 'direto',
            medium: tx.utm_medium || '-',
            visitors: 0,
            cartsStarted: 0,
            checkoutReached: 0,
            purchases: 0,
            revenue: 0,
            avgTicket: 0,
            conversionRate: 0,
          });
        }
      });

      purchasesByCampaign.forEach((stats, campaign) => {
        const data = campaignMap.get(campaign);
        if (data) {
          data.purchases = stats.count;
          data.revenue = stats.revenue;
          data.avgTicket = stats.count > 0 ? stats.revenue / stats.count : 0;
        }
      });

      // Calculate conversion rates
      campaignMap.forEach(data => {
        if (data.visitors > 0) {
          data.conversionRate = (data.purchases / data.visitors) * 100;
        }
      });

      // Sort by visitors desc
      const sortedCampaigns = Array.from(campaignMap.values())
        .filter(c => c.visitors > 0 || c.cartsStarted > 0 || c.purchases > 0)
        .sort((a, b) => b.visitors - a.visitors);

      setCampaigns(sortedCampaigns);
      
      if (sortedCampaigns.length > 0 && !selectedCampaign) {
        setSelectedCampaign(sortedCampaigns[0].campaign);
      }
    } catch (error) {
      console.error('Error fetching campaign data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCampaignData();
  }, [dateRange]);

  const formatCurrency = (cents: number) => {
    return (cents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  };

  const formatPercent = (value: number) => {
    return `${value.toFixed(1)}%`;
  };

  // Get funnel data for selected campaign
  const getFunnelData = (): FunnelStep[] => {
    const campaign = campaigns.find(c => c.campaign === selectedCampaign);
    if (!campaign) return [];

    return [
      { name: 'Visitantes', value: campaign.visitors, fill: '#3b82f6' },
      { name: 'Iniciaram Carrinho', value: campaign.cartsStarted, fill: '#8b5cf6' },
      { name: 'Checkout', value: campaign.checkoutReached, fill: '#f59e0b' },
      { name: 'Compraram', value: campaign.purchases, fill: '#10b981' },
    ];
  };

  // Calculate totals
  const totals = campaigns.reduce((acc, c) => ({
    visitors: acc.visitors + c.visitors,
    cartsStarted: acc.cartsStarted + c.cartsStarted,
    checkoutReached: acc.checkoutReached + c.checkoutReached,
    purchases: acc.purchases + c.purchases,
    revenue: acc.revenue + c.revenue,
  }), { visitors: 0, cartsStarted: 0, checkoutReached: 0, purchases: 0, revenue: 0 });

  const overallConversion = totals.visitors > 0 ? (totals.purchases / totals.visitors) * 100 : 0;
  const overallAvgTicket = totals.purchases > 0 ? totals.revenue / totals.purchases : 0;

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <Target className="h-4 w-4" />
            Análise por Campanha
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[200px] flex items-center justify-center">
            <p className="text-sm text-muted-foreground">Carregando...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (campaigns.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <Target className="h-4 w-4" />
            Análise por Campanha ({getDateRangeLabel(dateRange)})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[200px] flex items-center justify-center flex-col gap-2">
            <Filter className="h-8 w-8 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">Nenhuma campanha UTM encontrada no período</p>
            <p className="text-xs text-muted-foreground">Configure utm_campaign nos seus links do Facebook Ads</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const funnelData = getFunnelData();
  const selectedCampaignData = campaigns.find(c => c.campaign === selectedCampaign);

  return (
    <div className="space-y-4">
      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <Card>
          <CardContent className="pt-4 pb-3 px-4">
            <div className="flex items-center gap-2 text-muted-foreground mb-1">
              <Users className="h-4 w-4" />
              <span className="text-xs">Visitantes UTM</span>
            </div>
            <p className="text-2xl font-bold">{totals.visitors}</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-4 pb-3 px-4">
            <div className="flex items-center gap-2 text-muted-foreground mb-1">
              <ShoppingCart className="h-4 w-4" />
              <span className="text-xs">Carrinhos</span>
            </div>
            <p className="text-2xl font-bold">{totals.cartsStarted}</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-4 pb-3 px-4">
            <div className="flex items-center gap-2 text-muted-foreground mb-1">
              <CreditCard className="h-4 w-4" />
              <span className="text-xs">Compras</span>
            </div>
            <p className="text-2xl font-bold text-green-600">{totals.purchases}</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-4 pb-3 px-4">
            <div className="flex items-center gap-2 text-muted-foreground mb-1">
              <DollarSign className="h-4 w-4" />
              <span className="text-xs">Receita Total</span>
            </div>
            <p className="text-2xl font-bold text-green-600">{formatCurrency(totals.revenue)}</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-4 pb-3 px-4">
            <div className="flex items-center gap-2 text-muted-foreground mb-1">
              <TrendingUp className="h-4 w-4" />
              <span className="text-xs">Ticket Médio</span>
            </div>
            <p className="text-2xl font-bold">{formatCurrency(overallAvgTicket)}</p>
          </CardContent>
        </Card>
      </div>

      {/* Funnel by Campaign */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <Target className="h-4 w-4" />
              Funil por Campanha
            </CardTitle>
            <p className="text-xs text-muted-foreground">
              Selecione uma campanha para ver o funil
            </p>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2 mb-4">
              {campaigns.slice(0, 8).map(c => (
                <Button
                  key={c.campaign}
                  variant={selectedCampaign === c.campaign ? 'default' : 'outline'}
                  size="sm"
                  className="text-xs h-7"
                  onClick={() => setSelectedCampaign(c.campaign)}
                >
                  {c.campaign.length > 25 ? c.campaign.substring(0, 25) + '...' : c.campaign}
                </Button>
              ))}
            </div>

            {selectedCampaignData && (
              <div className="space-y-3">
                {funnelData.map((step, index) => {
                  const prevValue = index > 0 ? funnelData[index - 1].value : step.value;
                  const dropRate = prevValue > 0 ? ((prevValue - step.value) / prevValue * 100) : 0;
                  const maxValue = funnelData[0].value || 1;
                  const width = (step.value / maxValue) * 100;

                  return (
                    <div key={step.name} className="space-y-1">
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-medium">{step.name}</span>
                        <div className="flex items-center gap-2">
                          <span className="font-bold">{step.value}</span>
                          {index > 0 && dropRate > 0 && (
                            <Badge variant="destructive" className="text-[10px] h-5">
                              -{dropRate.toFixed(0)}%
                            </Badge>
                          )}
                        </div>
                      </div>
                      <div className="h-6 bg-muted rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{
                            width: `${Math.max(width, step.value > 0 ? 5 : 0)}%`,
                            backgroundColor: step.fill,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}

                <div className="pt-2 border-t mt-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Conversão:</span>
                    <span className="font-bold text-green-600">
                      {formatPercent(selectedCampaignData.conversionRate)}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Ticket Médio:</span>
                    <span className="font-bold">
                      {formatCurrency(selectedCampaignData.avgTicket)}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Top Campaigns Chart */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-medium">
              Conversão por Campanha
            </CardTitle>
            <p className="text-xs text-muted-foreground">
              Taxa de conversão (visitantes → compras)
            </p>
          </CardHeader>
          <CardContent>
            <div className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={campaigns.slice(0, 6).map(c => ({
                    name: c.campaign.length > 20 ? c.campaign.substring(0, 20) + '...' : c.campaign,
                    conversion: c.conversionRate,
                    purchases: c.purchases,
                  }))}
                  layout="vertical"
                  margin={{ top: 5, right: 40, left: 10, bottom: 5 }}
                >
                  <XAxis type="number" domain={[0, 'auto']} tickFormatter={(v) => `${v.toFixed(1)}%`} />
                  <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} width={120} />
                  <Tooltip
                    formatter={(value: number, name: string) => [
                      name === 'conversion' ? `${value.toFixed(2)}%` : value,
                      name === 'conversion' ? 'Conversão' : 'Compras'
                    ]}
                  />
                  <Bar dataKey="conversion" fill="#10b981" radius={[0, 4, 4, 0]}>
                    <LabelList
                      dataKey="conversion"
                      position="right"
                      formatter={(v: number) => `${v.toFixed(1)}%`}
                      className="fill-foreground text-xs"
                    />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Campaigns Table */}
      <Collapsible open={isTableOpen} onOpenChange={setIsTableOpen}>
        <Card>
          <CardHeader className="pb-2">
            <CollapsibleTrigger asChild>
              <div className="flex items-center justify-between cursor-pointer">
                <CardTitle className="text-base font-medium">
                  Tabela Comparativa de Campanhas
                </CardTitle>
                <Button variant="ghost" size="sm">
                  {isTableOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                </Button>
              </div>
            </CollapsibleTrigger>
          </CardHeader>
          <CollapsibleContent>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="min-w-[200px]">Campanha</TableHead>
                      <TableHead className="text-center">Fonte</TableHead>
                      <TableHead className="text-center">Visitantes</TableHead>
                      <TableHead className="text-center">Carrinhos</TableHead>
                      <TableHead className="text-center">Checkout</TableHead>
                      <TableHead className="text-center">Compras</TableHead>
                      <TableHead className="text-center">Conversão</TableHead>
                      <TableHead className="text-right">Receita</TableHead>
                      <TableHead className="text-right">Ticket Médio</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {campaigns.map((campaign) => (
                      <TableRow 
                        key={campaign.campaign}
                        className={selectedCampaign === campaign.campaign ? 'bg-muted/50' : ''}
                        onClick={() => setSelectedCampaign(campaign.campaign)}
                      >
                        <TableCell className="font-medium">
                          <div className="max-w-[200px] truncate" title={campaign.campaign}>
                            {campaign.campaign}
                          </div>
                        </TableCell>
                        <TableCell className="text-center">
                          <Badge variant="outline" className="text-xs">
                            {campaign.source}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-center font-medium">{campaign.visitors}</TableCell>
                        <TableCell className="text-center">{campaign.cartsStarted}</TableCell>
                        <TableCell className="text-center">{campaign.checkoutReached}</TableCell>
                        <TableCell className="text-center">
                          <span className={campaign.purchases > 0 ? 'text-green-600 font-bold' : ''}>
                            {campaign.purchases}
                          </span>
                        </TableCell>
                        <TableCell className="text-center">
                          <Badge 
                            variant={campaign.conversionRate > 2 ? 'default' : campaign.conversionRate > 0 ? 'secondary' : 'outline'}
                            className={campaign.conversionRate > 2 ? 'bg-green-500' : ''}
                          >
                            {formatPercent(campaign.conversionRate)}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right font-medium text-green-600">
                          {formatCurrency(campaign.revenue)}
                        </TableCell>
                        <TableCell className="text-right">
                          {formatCurrency(campaign.avgTicket)}
                        </TableCell>
                      </TableRow>
                    ))}
                    
                    {/* Totals Row */}
                    <TableRow className="bg-muted/30 font-bold">
                      <TableCell>TOTAL</TableCell>
                      <TableCell></TableCell>
                      <TableCell className="text-center">{totals.visitors}</TableCell>
                      <TableCell className="text-center">{totals.cartsStarted}</TableCell>
                      <TableCell className="text-center">{totals.checkoutReached}</TableCell>
                      <TableCell className="text-center text-green-600">{totals.purchases}</TableCell>
                      <TableCell className="text-center">
                        <Badge className="bg-green-500">
                          {formatPercent(overallConversion)}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right text-green-600">{formatCurrency(totals.revenue)}</TableCell>
                      <TableCell className="text-right">{formatCurrency(overallAvgTicket)}</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </CollapsibleContent>
        </Card>
      </Collapsible>
    </div>
  );
};
