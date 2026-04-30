import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Cell, LabelList } from 'recharts';
import { TrendingUp, Trash2 } from 'lucide-react';
import { DateRange, getDateRangeFilter, getDateRangeLabel } from './DateRangeFilter';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';

interface PageStats {
  name: string;
  count: number;
  color: string;
}

interface DailyStats {
  page_type: string;
  unique_sessions: number;
  total_views: number;
}

const PAGE_TYPE_LABELS: Record<string, string> = {
  'home': 'Home',
  'colecao': 'Coleção',
  'produto': 'Produto',
  'checkout': 'Checkout',
  'wishlist': 'Favoritos',
};

const PAGE_TYPE_COLORS: Record<string, string> = {
  'home': '#3b82f6',
  'colecao': '#8b5cf6',
  'produto': '#06b6d4',
  'checkout': '#10b981',
  'wishlist': '#f59e0b',
};

const STEP_LABELS: Record<string, string> = {
  'dados': 'Dados',
  'endereco': 'Endereço/Frete',
  'pagamento': 'Pagamento',
};

const STEP_COLORS: Record<string, string> = {
  'dados': '#f59e0b',
  'endereco': '#f97316',
  'pagamento': '#ec4899',
};

interface PageAccessChartProps {
  dateRange: DateRange;
}

export const PageAccessChart = ({ dateRange }: PageAccessChartProps) => {
  const [stats, setStats] = useState<PageStats[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [totalToday, setTotalToday] = useState(0);
  const [isClearing, setIsClearing] = useState(false);

  const fetchStats = async () => {
    try {
      const { startDate, endDate } = getDateRangeFilter(dateRange);

      // Fetch daily page stats for the date range
      const { data: dailyStats, error: dailyError } = await supabase
        .from('daily_page_stats')
        .select('page_type, unique_sessions, total_views')
        .gte('date', startDate)
        .lte('date', endDate);

      if (dailyError) {
        console.error('Error fetching daily stats:', dailyError);
      }

      // Aggregate stats by page_type
      const statsMap: Record<string, number> = {};
      (dailyStats || []).forEach((stat: DailyStats) => {
        if (statsMap[stat.page_type]) {
          statsMap[stat.page_type] += stat.unique_sessions;
        } else {
          statsMap[stat.page_type] = stat.unique_sessions;
        }
      });

      // Build chart data
      const chartData: PageStats[] = [];

      // Add page types in order
      const pageOrder = ['home', 'colecao', 'produto', 'checkout'];
      pageOrder.forEach(pageType => {
        chartData.push({
          name: PAGE_TYPE_LABELS[pageType] || pageType,
          count: statsMap[pageType] || 0,
          color: PAGE_TYPE_COLORS[pageType] || '#6b7280',
        });
      });

      // Add checkout steps from daily_page_stats (checkout_dados, checkout_endereco, etc)
      const stepOrder = ['dados', 'endereco', 'pagamento'];
      stepOrder.forEach(step => {
        const checkoutStepKey = `checkout_${step}`;
        chartData.push({
          name: STEP_LABELS[step] || step,
          count: statsMap[checkoutStepKey] || 0,
          color: STEP_COLORS[step] || '#6b7280',
        });
      });

      // Calculate total unique visitors (max of all page types for best estimate)
      const pageTypeCounts = pageOrder.map(p => statsMap[p] || 0);
      const maxPageVisits = Math.max(...pageTypeCounts, 0);
      setTotalToday(maxPageVisits);

      setStats(chartData);
    } catch (error) {
      console.error('Error fetching page stats:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();

    // Refresh every 30 seconds
    const interval = setInterval(fetchStats, 30000);
    return () => clearInterval(interval);
  }, [dateRange]);

  const handleClearTodayAccess = async () => {
    setIsClearing(true);
    try {
      const today = new Date().toISOString().split('T')[0];
      
      // Clear daily_page_stats for today
      const { error: statsError } = await supabase
        .from('daily_page_stats')
        .delete()
        .eq('date', today);
      
      if (statsError) {
        console.error('Error clearing daily_page_stats:', statsError);
        throw statsError;
      }

      // Clear session_page_tracking for today
      const { error: trackingError } = await supabase
        .from('session_page_tracking')
        .delete()
        .eq('date', today);

      if (trackingError) {
        console.error('Error clearing session_page_tracking:', trackingError);
      }

      toast.success('Acessos do dia limpos com sucesso');
      
      // Refresh stats
      fetchStats();
    } catch (error) {
      console.error('Error clearing access:', error);
      toast.error('Erro ao limpar acessos');
    } finally {
      setIsClearing(false);
    }
  };

  const hasData = stats.some(s => s.count > 0);
  const isToday = dateRange === 'today';

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <TrendingUp className="h-4 w-4" />
            Funil de Acessos ({getDateRangeLabel(dateRange)})
          </CardTitle>
          <div className="flex items-center gap-2">
            {isToday && hasData && (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button 
                    variant="outline" 
                    size="sm"
                    className="h-7 text-xs text-destructive hover:text-destructive"
                    disabled={isClearing}
                  >
                    <Trash2 className="h-3 w-3 mr-1" />
                    Limpar
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Limpar acessos de hoje?</AlertDialogTitle>
                    <AlertDialogDescription>
                      Esta ação irá remover todos os registros de acesso do dia de hoje de todas as etapas do funil. Esta ação não pode ser desfeita.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                    <AlertDialogAction 
                      onClick={handleClearTodayAccess}
                      className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    >
                      Limpar acessos
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            )}
            {totalToday > 0 && (
              <span className="text-2xl font-bold text-primary">{totalToday}</span>
            )}
          </div>
        </div>
        <p className="text-xs text-muted-foreground">
          Sessões únicas por página e etapa do checkout
        </p>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="h-[320px] flex items-center justify-center">
            <p className="text-sm text-muted-foreground">Carregando...</p>
          </div>
        ) : !hasData ? (
          <div className="h-[320px] flex items-center justify-center">
            <p className="text-sm text-muted-foreground">Nenhum acesso registrado hoje</p>
          </div>
        ) : (
          <div className="h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={stats}
                layout="vertical"
                margin={{ top: 5, right: 40, left: 70, bottom: 5 }}
              >
                <XAxis type="number" allowDecimals={false} />
                <YAxis 
                  type="category" 
                  dataKey="name" 
                  tick={{ fontSize: 12 }}
                  width={70}
                />
                <Bar 
                  dataKey="count" 
                  radius={[0, 4, 4, 0]}
                >
                  {stats.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                  <LabelList 
                    dataKey="count" 
                    position="right" 
                    className="fill-foreground text-xs font-medium"
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
