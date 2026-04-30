import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer } from '@/components/ui/chart';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from 'recharts';
import { ShoppingCart, MousePointerClick, Eye, Clock, ArrowDown, AlertTriangle } from 'lucide-react';

interface ProductStats {
  product_slug: string;
  product_name: string;
  total_views: number;
  size_clicks: number;
  add_to_cart_clicks: number;
  add_to_cart_success: number;
}

interface DropoffData {
  stage: string;
  count: number;
  percentage: number;
}

interface Props {
  dateRange: { startDate: string; endDate: string };
}

export const ProductAnalytics = ({ dateRange }: Props) => {
  const [stats, setStats] = useState<ProductStats[]>([]);
  const [dropoffReasons, setDropoffReasons] = useState<{ reason: string; count: number }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProductStats();
    fetchDropoffReasons();
  }, [dateRange]);

  const fetchProductStats = async () => {
    try {
      const { data, error } = await supabase
        .from('daily_product_stats')
        .select('*')
        .gte('date', dateRange.startDate)
        .lte('date', dateRange.endDate);

      if (error) throw error;

      // Aggregate by product
      const aggregated = (data || []).reduce((acc, item) => {
        const existing = acc.find(p => p.product_slug === item.product_slug);
        if (existing) {
          existing.total_views += item.total_views || 0;
          existing.size_clicks += item.size_clicks || 0;
          existing.add_to_cart_clicks += item.add_to_cart_clicks || 0;
          existing.add_to_cart_success += item.add_to_cart_success || 0;
        } else {
          acc.push({
            product_slug: item.product_slug,
            product_name: item.product_name || item.product_slug,
            total_views: item.total_views || 0,
            size_clicks: item.size_clicks || 0,
            add_to_cart_clicks: item.add_to_cart_clicks || 0,
            add_to_cart_success: item.add_to_cart_success || 0,
          });
        }
        return acc;
      }, [] as ProductStats[]);

      // Sort by views descending
      aggregated.sort((a, b) => b.total_views - a.total_views);
      setStats(aggregated.slice(0, 10)); // Top 10 products
    } catch (error) {
      console.error('Error fetching product stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchDropoffReasons = async () => {
    try {
      const { data, error } = await supabase
        .from('product_interactions')
        .select('event_type, event_data')
        .eq('event_type', 'add_to_cart_error')
        .gte('created_at', dateRange.startDate)
        .lte('created_at', dateRange.endDate + 'T23:59:59');

      if (error) throw error;

      // Count reasons
      const reasons: Record<string, number> = {};
      (data || []).forEach(item => {
        const reason = (item.event_data as { reason?: string })?.reason || 'unknown';
        reasons[reason] = (reasons[reason] || 0) + 1;
      });

      const reasonsArray = Object.entries(reasons).map(([reason, count]) => ({
        reason: reason === 'no_size_selected' ? 'Sem tamanho selecionado' : reason,
        count
      }));

      setDropoffReasons(reasonsArray);
    } catch (error) {
      console.error('Error fetching dropoff reasons:', error);
    }
  };

  // Calculate totals
  const totals = stats.reduce((acc, stat) => ({
    views: acc.views + stat.total_views,
    sizeClicks: acc.sizeClicks + stat.size_clicks,
    cartClicks: acc.cartClicks + stat.add_to_cart_clicks,
    cartSuccess: acc.cartSuccess + stat.add_to_cart_success,
  }), { views: 0, sizeClicks: 0, cartClicks: 0, cartSuccess: 0 });

  // Calculate conversion funnel
  const funnelData: DropoffData[] = [
    { stage: 'Visualizações', count: totals.views, percentage: 100 },
    { stage: 'Selecionou tamanho', count: totals.sizeClicks, percentage: totals.views > 0 ? (totals.sizeClicks / totals.views) * 100 : 0 },
    { stage: 'Clicou adicionar', count: totals.cartClicks, percentage: totals.views > 0 ? (totals.cartClicks / totals.views) * 100 : 0 },
    { stage: 'Adicionou ao carrinho', count: totals.cartSuccess, percentage: totals.views > 0 ? (totals.cartSuccess / totals.views) * 100 : 0 },
  ];

  const conversionRate = totals.views > 0 ? ((totals.cartSuccess / totals.views) * 100).toFixed(1) : '0';

  const COLORS = ['hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))'];

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-40 bg-muted/50 animate-pulse rounded-lg" />
        <div className="h-40 bg-muted/50 animate-pulse rounded-lg" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="bg-card/50">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <Eye className="h-4 w-4 text-muted-foreground" />
              <span className="text-xs text-muted-foreground">Visualizações</span>
            </div>
            <p className="text-2xl font-bold">{totals.views}</p>
          </CardContent>
        </Card>

        <Card className="bg-card/50">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <MousePointerClick className="h-4 w-4 text-muted-foreground" />
              <span className="text-xs text-muted-foreground">Cliques tamanho</span>
            </div>
            <p className="text-2xl font-bold">{totals.sizeClicks}</p>
            <p className="text-xs text-muted-foreground">
              {totals.views > 0 ? ((totals.sizeClicks / totals.views) * 100).toFixed(1) : 0}% taxa
            </p>
          </CardContent>
        </Card>

        <Card className="bg-card/50">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <ShoppingCart className="h-4 w-4 text-muted-foreground" />
              <span className="text-xs text-muted-foreground">Add to Cart</span>
            </div>
            <p className="text-2xl font-bold">{totals.cartSuccess}</p>
            <p className="text-xs text-muted-foreground">
              {conversionRate}% conversão
            </p>
          </CardContent>
        </Card>

        <Card className="bg-card/50">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle className="h-4 w-4 text-destructive" />
              <span className="text-xs text-muted-foreground">Erros carrinho</span>
            </div>
            <p className="text-2xl font-bold">{totals.cartClicks - totals.cartSuccess}</p>
            <p className="text-xs text-muted-foreground">
              cliques sem sucesso
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Funnel Chart */}
      <Card className="bg-card/50">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <ArrowDown className="h-4 w-4" />
            Funil de Conversão do Produto
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={funnelData} layout="vertical">
                <XAxis type="number" hide />
                <YAxis 
                  type="category" 
                  dataKey="stage" 
                  width={130}
                  tick={{ fontSize: 11 }}
                />
                <Tooltip 
                  formatter={(value: number, name: string, props: { payload: DropoffData }) => [
                    `${value} (${props.payload.percentage.toFixed(1)}%)`,
                    'Quantidade'
                  ]}
                  contentStyle={{ 
                    backgroundColor: 'hsl(var(--card))', 
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                    fontSize: '12px'
                  }}
                />
                <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                  {funnelData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Dropoff Reasons */}
      {dropoffReasons.length > 0 && (
        <Card className="bg-card/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-destructive" />
              Motivos de Abandono no Produto
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {dropoffReasons.map((item, index) => (
                <div key={index} className="flex items-center justify-between py-2 border-b border-border/50 last:border-0">
                  <span className="text-sm">{item.reason}</span>
                  <span className="text-sm font-medium bg-destructive/10 text-destructive px-2 py-0.5 rounded">
                    {item.count}x
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Top Products by Views */}
      {stats.length > 0 && (
        <Card className="bg-card/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">
              Top Produtos Visualizados
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {stats.map((product, index) => {
                const productConversion = product.total_views > 0 
                  ? ((product.add_to_cart_success / product.total_views) * 100).toFixed(1)
                  : '0';
                
                return (
                  <div key={product.product_slug} className="flex items-center gap-3 py-2 border-b border-border/50 last:border-0">
                    <span className="text-xs text-muted-foreground w-5">{index + 1}.</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium truncate">{product.product_name}</p>
                      <div className="flex gap-3 text-[10px] text-muted-foreground mt-0.5">
                        <span>{product.total_views} views</span>
                        <span>{product.size_clicks} tam.</span>
                        <span>{product.add_to_cart_success} cart</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className={`text-xs font-medium px-2 py-0.5 rounded ${
                        parseFloat(productConversion) >= 5 
                          ? 'bg-green-500/10 text-green-600' 
                          : parseFloat(productConversion) >= 2 
                            ? 'bg-yellow-500/10 text-yellow-600'
                            : 'bg-red-500/10 text-red-600'
                      }`}>
                        {productConversion}%
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
