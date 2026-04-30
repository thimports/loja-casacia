import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Product } from "@/data/products";

interface SalesData {
  [productId: string]: number;
}

export const useProductPopularity = (products: Product[]) => {
  // Fetch actual sales from last 7 days
  const { data: salesData } = useQuery({
    queryKey: ["product-sales-7days"],
    queryFn: async () => {
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

      const { data, error } = await supabase
        .from("transactions")
        .select("metadata")
        .eq("status", "paid")
        .gte("created_at", sevenDaysAgo.toISOString());

      if (error) throw error;

      // Count sales per product from metadata.items
      const salesCount: SalesData = {};
      
      data?.forEach((transaction) => {
        const metadata = transaction.metadata as { items?: Array<{ id: string; quantity: number }> } | null;
        const items = metadata?.items || [];
        
        items.forEach((item) => {
          if (item.id) {
            salesCount[item.id] = (salesCount[item.id] || 0) + (item.quantity || 1);
          }
        });
      });

      return salesCount;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 30 * 60 * 1000, // 30 minutes
  });

  // Fetch view stats as secondary sorting criteria
  const { data: viewStats } = useQuery({
    queryKey: ["product-popularity"],
    queryFn: async () => {
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

      const { data, error } = await supabase
        .from("daily_product_stats")
        .select("product_slug, total_views, add_to_cart_clicks")
        .gte("date", sevenDaysAgo.toISOString().split('T')[0]);

      if (error) throw error;

      // Aggregate stats by product_slug
      const aggregated = data.reduce((acc, row) => {
        const slug = row.product_slug;
        if (!acc[slug]) {
          acc[slug] = { total_views: 0, cart_clicks: 0 };
        }
        acc[slug].total_views += row.total_views || 0;
        acc[slug].cart_clicks += row.add_to_cart_clicks || 0;
        return acc;
      }, {} as Record<string, { total_views: number; cart_clicks: number }>);

      return aggregated;
    },
    staleTime: 5 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
  });

  // Sort products by: 1) Sales (last 7 days), 2) Cart clicks, 3) Views
  const sortedProducts = [...products].sort((a, b) => {
    // Primary: actual sales from last 7 days (weight: 100)
    const salesA = salesData?.[a.id] || 0;
    const salesB = salesData?.[b.id] || 0;
    
    // Secondary: view stats
    const statsA = viewStats?.[a.slug] || { total_views: 0, cart_clicks: 0 };
    const statsB = viewStats?.[b.slug] || { total_views: 0, cart_clicks: 0 };

    // Score: sales * 100 + cart_clicks * 10 + views
    const scoreA = (salesA * 100) + (statsA.cart_clicks * 10) + statsA.total_views;
    const scoreB = (salesB * 100) + (statsB.cart_clicks * 10) + statsB.total_views;

    return scoreB - scoreA;
  });

  return { sortedByPopularity: sortedProducts, stats: viewStats, salesData };
};
