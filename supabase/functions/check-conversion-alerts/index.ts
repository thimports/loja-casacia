import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface ZoneStats {
  zone: string;
  clicks: number;
  total: number;
  rate: number;
}

interface ConversionAlert {
  alert_type: string;
  zone_id?: string;
  product_slug?: string;
  current_rate: number;
  previous_rate: number;
  drop_percentage: number;
  threshold: number;
  severity: string;
  period_start: string;
  period_end: string;
  comparison_period_start: string;
  comparison_period_end: string;
}

const PAGE_ZONES = [
  { id: 'images', label: 'Imagens', yStart: 0, yEnd: 25 },
  { id: 'info', label: 'Info Produto', yStart: 25, yEnd: 40 },
  { id: 'sizes', label: 'Tamanhos', yStart: 40, yEnd: 50 },
  { id: 'cta', label: 'Botão Comprar', yStart: 50, yEnd: 60 },
  { id: 'details', label: 'Detalhes', yStart: 60, yEnd: 80 },
  { id: 'related', label: 'Relacionados', yStart: 80, yEnd: 100 },
];

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    // Verify authentication
    const authHeader = req.headers.get('authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Create client with user's token to verify auth
    const userClient = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } }
    });

    // Verify user
    const { data: { user }, error: userError } = await userClient.auth.getUser();
    
    if (userError || !user) {
      console.error('Auth error:', userError);
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Check admin role using service role client
    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    
    const { data: roleData, error: roleError } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', user.id)
      .eq('role', 'admin')
      .maybeSingle();

    if (roleError || !roleData) {
      console.error('Not admin:', roleError);
      return new Response(
        JSON.stringify({ error: 'Forbidden - Admin access required' }),
        { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log("Starting conversion alert check...");

    // Get alert settings
    const { data: thresholdSetting } = await supabase
      .from('alert_settings')
      .select('setting_value')
      .eq('setting_key', 'conversion_thresholds')
      .maybeSingle();

    const thresholds = thresholdSetting?.setting_value || { warning: 15, critical: 30 };
    const warningThreshold = thresholds.warning || 15;
    const criticalThreshold = thresholds.critical || 30;

    console.log(`Thresholds - Warning: ${warningThreshold}%, Critical: ${criticalThreshold}%`);

    // Define time periods
    const now = new Date();
    const periodEnd = new Date(now);
    const periodStart = new Date(now);
    periodStart.setDate(periodStart.getDate() - 1); // Last 24 hours

    const comparisonEnd = new Date(periodStart);
    const comparisonStart = new Date(comparisonEnd);
    comparisonStart.setDate(comparisonStart.getDate() - 1); // Previous 24 hours

    console.log(`Current period: ${periodStart.toISOString()} to ${periodEnd.toISOString()}`);
    console.log(`Comparison period: ${comparisonStart.toISOString()} to ${comparisonEnd.toISOString()}`);

    // Fetch current period click data
    const { data: currentClicks, error: currentError } = await supabase
      .from('product_click_heatmap')
      .select('click_y, product_slug')
      .gte('created_at', periodStart.toISOString())
      .lt('created_at', periodEnd.toISOString());

    if (currentError) {
      console.error("Error fetching current clicks:", currentError);
      throw currentError;
    }

    // Fetch comparison period click data
    const { data: previousClicks, error: previousError } = await supabase
      .from('product_click_heatmap')
      .select('click_y, product_slug')
      .gte('created_at', comparisonStart.toISOString())
      .lt('created_at', comparisonEnd.toISOString());

    if (previousError) {
      console.error("Error fetching previous clicks:", previousError);
      throw previousError;
    }

    console.log(`Current period clicks: ${currentClicks?.length || 0}`);
    console.log(`Previous period clicks: ${previousClicks?.length || 0}`);

    // Calculate zone stats for both periods
    const calculateZoneStats = (clicks: typeof currentClicks): ZoneStats[] => {
      if (!clicks || clicks.length === 0) return [];

      const total = clicks.length;
      return PAGE_ZONES.map(zone => {
        const zoneClicks = clicks.filter(
          click => click.click_y >= zone.yStart && click.click_y < zone.yEnd
        );
        return {
          zone: zone.id,
          clicks: zoneClicks.length,
          total,
          rate: total > 0 ? (zoneClicks.length / total) * 100 : 0,
        };
      });
    };

    const currentZoneStats = calculateZoneStats(currentClicks);
    const previousZoneStats = calculateZoneStats(previousClicks);

    console.log("Current zone stats:", JSON.stringify(currentZoneStats));
    console.log("Previous zone stats:", JSON.stringify(previousZoneStats));

    // Check for significant drops
    const alerts: ConversionAlert[] = [];

    for (const currentZone of currentZoneStats) {
      const previousZone = previousZoneStats.find(z => z.zone === currentZone.zone);
      
      if (!previousZone || previousZone.rate === 0) continue;

      const dropPercentage = ((previousZone.rate - currentZone.rate) / previousZone.rate) * 100;

      // Only create alert if there's a significant drop
      if (dropPercentage >= warningThreshold) {
        const severity = dropPercentage >= criticalThreshold ? 'critical' : 'warning';
        
        console.log(`Alert detected for zone ${currentZone.zone}: ${dropPercentage.toFixed(1)}% drop (${severity})`);

        alerts.push({
          alert_type: 'zone_drop',
          zone_id: currentZone.zone,
          current_rate: currentZone.rate,
          previous_rate: previousZone.rate,
          drop_percentage: dropPercentage,
          threshold: severity === 'critical' ? criticalThreshold : warningThreshold,
          severity,
          period_start: periodStart.toISOString(),
          period_end: periodEnd.toISOString(),
          comparison_period_start: comparisonStart.toISOString(),
          comparison_period_end: comparisonEnd.toISOString(),
        });
      }
    }

    // Check for overall conversion drop (CTA zone specifically as it's the purchase button)
    const currentCTA = currentZoneStats.find(z => z.zone === 'cta');
    const previousCTA = previousZoneStats.find(z => z.zone === 'cta');

    if (currentCTA && previousCTA && previousCTA.rate > 0) {
      const ctaDropPercentage = ((previousCTA.rate - currentCTA.rate) / previousCTA.rate) * 100;
      
      if (ctaDropPercentage >= warningThreshold) {
        const existingCtaAlert = alerts.find(a => a.zone_id === 'cta');
        
        if (!existingCtaAlert) {
          console.log(`CTA conversion drop alert: ${ctaDropPercentage.toFixed(1)}%`);
          
          alerts.push({
            alert_type: 'overall_drop',
            zone_id: 'cta',
            current_rate: currentCTA.rate,
            previous_rate: previousCTA.rate,
            drop_percentage: ctaDropPercentage,
            threshold: warningThreshold,
            severity: ctaDropPercentage >= criticalThreshold ? 'critical' : 'warning',
            period_start: periodStart.toISOString(),
            period_end: periodEnd.toISOString(),
            comparison_period_start: comparisonStart.toISOString(),
            comparison_period_end: comparisonEnd.toISOString(),
          });
        }
      }
    }

    // Insert new alerts if any
    if (alerts.length > 0) {
      console.log(`Inserting ${alerts.length} alerts...`);
      
      const { error: insertError } = await supabase
        .from('conversion_alerts')
        .insert(alerts);

      if (insertError) {
        console.error("Error inserting alerts:", insertError);
        throw insertError;
      }
      
      console.log("Alerts inserted successfully");
    } else {
      console.log("No alerts to create");
    }

    return new Response(
      JSON.stringify({
        success: true,
        alerts_created: alerts.length,
        current_period_clicks: currentClicks?.length || 0,
        previous_period_clicks: previousClicks?.length || 0,
        zones_analyzed: PAGE_ZONES.length,
      }),
      {
        status: 200,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error("Error in check-conversion-alerts:", error);
    return new Response(
      JSON.stringify({ error: errorMessage }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
});
