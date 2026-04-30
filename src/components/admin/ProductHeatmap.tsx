import { useState, useEffect, useMemo } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { MousePointer2, Eye, Target, Layers } from 'lucide-react';

interface ClickData {
  click_x: number;
  click_y: number;
  element_clicked: string;
  element_class: string | null;
  created_at: string;
}

interface HeatmapPoint {
  x: number;
  y: number;
  intensity: number;
  element: string;
}

interface ElementStats {
  element: string;
  clicks: number;
  percentage: number;
}

export const ProductHeatmap = () => {
  const [products, setProducts] = useState<{ slug: string; name: string }[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<string>('');
  const [clickData, setClickData] = useState<ClickData[]>([]);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState<'today' | '7days' | '30days'>('7days');

  // Fetch products with click data
  useEffect(() => {
    const fetchProducts = async () => {
      const { data } = await supabase
        .from('product_click_heatmap')
        .select('product_slug, product_name')
        .order('created_at', { ascending: false });

      if (data) {
        const uniqueProducts = Array.from(
          new Map(data.map(item => [item.product_slug, { slug: item.product_slug, name: item.product_name || item.product_slug }])).values()
        );
        setProducts(uniqueProducts);
        if (uniqueProducts.length > 0 && !selectedProduct) {
          setSelectedProduct(uniqueProducts[0].slug);
        }
      }
      setLoading(false);
    };

    fetchProducts();
  }, []);

  // Fetch click data for selected product
  useEffect(() => {
    if (!selectedProduct) return;

    const fetchClickData = async () => {
      setLoading(true);
      
      let startDate = new Date();
      if (dateRange === 'today') {
        startDate.setHours(0, 0, 0, 0);
      } else if (dateRange === '7days') {
        startDate.setDate(startDate.getDate() - 7);
      } else {
        startDate.setDate(startDate.getDate() - 30);
      }

      const { data } = await supabase
        .from('product_click_heatmap')
        .select('click_x, click_y, element_clicked, element_class, created_at')
        .eq('product_slug', selectedProduct)
        .gte('created_at', startDate.toISOString())
        .order('created_at', { ascending: false });

      setClickData(data || []);
      setLoading(false);
    };

    fetchClickData();
  }, [selectedProduct, dateRange]);

  // Generate heatmap points with clustering
  const heatmapPoints = useMemo((): HeatmapPoint[] => {
    if (clickData.length === 0) return [];

    // Group clicks into grid cells (5% x 5% cells)
    const gridSize = 5;
    const grid: Map<string, { count: number; elements: string[] }> = new Map();

    clickData.forEach(click => {
      const gridX = Math.floor(click.click_x / gridSize) * gridSize;
      const gridY = Math.floor(click.click_y / gridSize) * gridSize;
      const key = `${gridX}-${gridY}`;
      
      const existing = grid.get(key) || { count: 0, elements: [] };
      existing.count++;
      existing.elements.push(click.element_clicked);
      grid.set(key, existing);
    });

    // Convert to points with intensity
    const maxCount = Math.max(...Array.from(grid.values()).map(v => v.count));
    
    return Array.from(grid.entries()).map(([key, value]) => {
      const [x, y] = key.split('-').map(Number);
      // Most common element in this cell
      const elementCounts = value.elements.reduce((acc, el) => {
        acc[el] = (acc[el] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);
      const mostCommonElement = Object.entries(elementCounts)
        .sort((a, b) => b[1] - a[1])[0][0];

      return {
        x,
        y,
        intensity: value.count / maxCount,
        element: mostCommonElement,
      };
    });
  }, [clickData]);

  // Element statistics
  const elementStats = useMemo((): ElementStats[] => {
    if (clickData.length === 0) return [];

    const counts: Record<string, number> = {};
    clickData.forEach(click => {
      const element = click.element_clicked;
      counts[element] = (counts[element] || 0) + 1;
    });

    return Object.entries(counts)
      .map(([element, clicks]) => ({
        element,
        clicks,
        percentage: Math.round((clicks / clickData.length) * 100),
      }))
      .sort((a, b) => b.clicks - a.clicks)
      .slice(0, 10);
  }, [clickData]);

  // Get color based on intensity
  const getHeatColor = (intensity: number): string => {
    if (intensity > 0.8) return 'rgba(239, 68, 68, 0.8)'; // Red
    if (intensity > 0.6) return 'rgba(249, 115, 22, 0.7)'; // Orange
    if (intensity > 0.4) return 'rgba(234, 179, 8, 0.6)'; // Yellow
    if (intensity > 0.2) return 'rgba(34, 197, 94, 0.5)'; // Green
    return 'rgba(59, 130, 246, 0.4)'; // Blue
  };

  // Page zones for the product page mockup
  const pageZones = [
    { id: 'images', label: 'Imagens', yStart: 0, yEnd: 25 },
    { id: 'info', label: 'Info Produto', yStart: 25, yEnd: 40 },
    { id: 'sizes', label: 'Tamanhos', yStart: 40, yEnd: 50 },
    { id: 'cta', label: 'Botão Comprar', yStart: 50, yEnd: 60 },
    { id: 'details', label: 'Detalhes', yStart: 60, yEnd: 80 },
    { id: 'related', label: 'Relacionados', yStart: 80, yEnd: 100 },
  ];

  // Calculate zone statistics
  const zoneStats = useMemo(() => {
    return pageZones.map(zone => {
      const zoneClicks = clickData.filter(
        click => click.click_y >= zone.yStart && click.click_y < zone.yEnd
      );
      return {
        ...zone,
        clicks: zoneClicks.length,
        percentage: clickData.length > 0 
          ? Math.round((zoneClicks.length / clickData.length) * 100) 
          : 0,
      };
    });
  }, [clickData]);

  if (loading && products.length === 0) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-[400px] w-full" />
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <Card>
        <CardContent className="py-10 text-center">
          <MousePointer2 className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
          <p className="text-muted-foreground">
            Nenhum dado de clique registrado ainda.
          </p>
          <p className="text-sm text-muted-foreground mt-2">
            Os cliques serão rastreados automaticamente nas páginas de produto.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="flex flex-wrap gap-4">
        <Select value={selectedProduct} onValueChange={setSelectedProduct}>
          <SelectTrigger className="w-[280px]">
            <SelectValue placeholder="Selecione um produto" />
          </SelectTrigger>
          <SelectContent>
            {products.map(product => (
              <SelectItem key={product.slug} value={product.slug}>
                {product.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={dateRange} onValueChange={(v) => setDateRange(v as typeof dateRange)}>
          <SelectTrigger className="w-[150px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="today">Hoje</SelectItem>
            <SelectItem value="7days">7 dias</SelectItem>
            <SelectItem value="30days">30 dias</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2">
              <MousePointer2 className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">Total Cliques</span>
            </div>
            <p className="text-2xl font-bold mt-1">{clickData.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2">
              <Target className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">Zonas Ativas</span>
            </div>
            <p className="text-2xl font-bold mt-1">{heatmapPoints.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2">
              <Layers className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">Elementos</span>
            </div>
            <p className="text-2xl font-bold mt-1">{elementStats.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2">
              <Eye className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">Zona Mais Clicada</span>
            </div>
            <p className="text-lg font-bold mt-1">
              {zoneStats.sort((a, b) => b.clicks - a.clicks)[0]?.label || '-'}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Heatmap Visualization */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Mapa de Calor - Página do Produto</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="relative bg-muted rounded-lg overflow-hidden" style={{ aspectRatio: '9/16' }}>
              {/* Page mockup zones */}
              {pageZones.map((zone, index) => (
                <div
                  key={zone.id}
                  className="absolute left-0 right-0 border-b border-dashed border-border/50 flex items-center justify-center"
                  style={{
                    top: `${zone.yStart}%`,
                    height: `${zone.yEnd - zone.yStart}%`,
                    backgroundColor: index % 2 === 0 ? 'transparent' : 'rgba(0,0,0,0.02)',
                  }}
                >
                  <span className="text-[10px] text-muted-foreground/50 uppercase tracking-wider">
                    {zone.label}
                  </span>
                </div>
              ))}

              {/* Heatmap points */}
              {heatmapPoints.map((point, index) => (
                <div
                  key={index}
                  className="absolute rounded-full transform -translate-x-1/2 -translate-y-1/2 pointer-events-none"
                  style={{
                    left: `${point.x}%`,
                    top: `${point.y}%`,
                    width: `${20 + point.intensity * 30}px`,
                    height: `${20 + point.intensity * 30}px`,
                    backgroundColor: getHeatColor(point.intensity),
                    filter: 'blur(8px)',
                  }}
                />
              ))}

              {/* Legend */}
              <div className="absolute bottom-2 right-2 bg-background/90 backdrop-blur-sm rounded p-2 text-[10px]">
                <div className="flex items-center gap-1 mb-1">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: 'rgba(239, 68, 68, 0.8)' }} />
                  <span>Alta</span>
                </div>
                <div className="flex items-center gap-1 mb-1">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: 'rgba(234, 179, 8, 0.6)' }} />
                  <span>Média</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: 'rgba(59, 130, 246, 0.4)' }} />
                  <span>Baixa</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Zone Statistics */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium">Cliques por Zona</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {zoneStats.sort((a, b) => b.clicks - a.clicks).map(zone => (
                  <div key={zone.id}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm">{zone.label}</span>
                      <span className="text-sm text-muted-foreground">
                        {zone.clicks} ({zone.percentage}%)
                      </span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary transition-all"
                        style={{ width: `${zone.percentage}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Element Statistics */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium">Elementos Mais Clicados</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {elementStats.map(stat => (
                  <Badge key={stat.element} variant="secondary" className="text-xs">
                    &lt;{stat.element}&gt; - {stat.clicks} ({stat.percentage}%)
                  </Badge>
                ))}
              </div>
              {elementStats.length === 0 && (
                <p className="text-sm text-muted-foreground">Sem dados</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};
