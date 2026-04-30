import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, Users, ShoppingCart, RefreshCw, Eye, Mail, Phone, MapPin, Settings, Save, Check, CreditCard, FileImage, ExternalLink } from 'lucide-react';
import { toast } from 'sonner';
import { SidebarProvider, SidebarTrigger, SidebarInset } from '@/components/ui/sidebar';
import { AdminSidebar, AdminSection } from '@/components/admin/AdminSidebar';
import { PageAccessChart } from '@/components/admin/PageAccessChart';
import { DateRangeFilter, DateRange, getDateRangeFilter, getDateRangeTimestamp, getDateRangeLabel } from '@/components/admin/DateRangeFilter';
import { MetaAdsConnection } from '@/components/admin/MetaAdsConnection';
import { MetaAdsMetrics } from '@/components/admin/MetaAdsMetrics';
import { ProductAnalytics } from '@/components/admin/ProductAnalytics';
import { ProductHeatmap } from '@/components/admin/ProductHeatmap';
import { ConversionAlerts } from '@/components/admin/ConversionAlerts';
import { CampaignAnalytics } from '@/components/admin/CampaignAnalytics';
import { WebhookManager } from '@/components/admin/WebhookManager';
import { UTMifyConfig } from '@/components/admin/UTMifyConfig';
import { ProductManager } from '@/components/admin/products/ProductManager';

interface PresenceLog {
  id: string;
  session_id: string;
  current_page: string;
  is_on_checkout: boolean;
  first_seen_at: string;
  last_seen_at: string;
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  utm_content: string | null;
  utm_term: string | null;
  country: string | null;
  country_code: string | null;
  ip_address: string | null;
  checkout_step: string | null;
}

interface AbandonedCart {
  id: string;
  session_id: string;
  customer_name: string | null;
  customer_email: string | null;
  customer_phone: string | null;
  cep: string | null;
  cart_items: unknown;
  cart_total: number | null;
  last_step: string | null;
  created_at: string;
  updated_at: string;
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  utm_content: string | null;
  utm_term: string | null;
}

interface Transaction {
  id: string;
  order_id: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string | null;
  amount: number;
  payment_method: string;
  status: string | null;
  pix_copied: boolean | null;
  confirmed_at: string | null;
  card_brand: string | null;
  card_last_digits: string | null;
  installments: number | null;
  created_at: string | null;
  paid_at: string | null;
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  utm_content: string | null;
  utm_term: string | null;
  error_message: string | null;
  receipt_url: string | null;
  cart_items?: CartItem[];
}

interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image?: string;
  size?: string;
}

import { useAuth } from '@/contexts/AuthContext';

const Admin = () => {
  const navigate = useNavigate();
  const { isAdmin, isLoading: authLoading } = useAuth();
  const [presenceLogs, setPresenceLogs] = useState<PresenceLog[]>([]);
  const [abandonedCarts, setAbandonedCarts] = useState<AbandonedCart[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [refusedTransactions, setRefusedTransactions] = useState<Transaction[]>([]);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [facebookPixelId, setFacebookPixelId] = useState('');
  const [facebookAccessToken, setFacebookAccessToken] = useState('');
  const [isSavingPixel, setIsSavingPixel] = useState(false);
  const [isSavingToken, setIsSavingToken] = useState(false);
  const [dateRange, setDateRange] = useState<DateRange>('today');
  const [pixelSaved, setPixelSaved] = useState(false);
  const [tokenSaved, setTokenSaved] = useState(false);
  const [activeSection, setActiveSection] = useState<AdminSection>('resumo');

  useEffect(() => {
    if (!authLoading && !isAdmin) {
      navigate('/admin/auth');
    }
  }, [isAdmin, authLoading, navigate]);

  const getTodayStart = (): string => {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    return todayStart.toISOString();
  };

  const fetchPresenceLogs = async () => {
    try {
      const twoMinutesAgo = new Date(Date.now() - 2 * 60 * 1000).toISOString();
      const todayStart = getTodayStart();
      
      const { data, error } = await supabase
        .from('presence_logs')
        .select('*')
        .gte('last_seen_at', twoMinutesAgo)
        .gte('created_at', todayStart)
        .not('current_page', 'like', '/admin%')
        .order('last_seen_at', { ascending: false });

      if (error) {
        console.error('Error fetching presence logs:', error);
        return;
      }

      const uniqueByIp = (data || []).reduce((acc: PresenceLog[], log) => {
        const ip = log.ip_address;
        const key = ip || log.session_id;
        
        const existing = acc.find(l => (l.ip_address || l.session_id) === key);
        if (!existing) {
          acc.push(log);
        }
        return acc;
      }, []);

      setPresenceLogs(uniqueByIp);
    } catch (error) {
      console.error('Error fetching presence logs:', error);
    }
  };

  const fetchAbandonedCarts = async (range: DateRange = dateRange) => {
    try {
      const { start, end } = getDateRangeTimestamp(range);
      
      const { data: txData } = await supabase
        .from('transactions')
        .select('customer_email, customer_phone');
      
      const completedEmails = new Set((txData || []).map(tx => tx.customer_email?.toLowerCase()).filter(Boolean));
      const completedPhones = new Set((txData || []).map(tx => tx.customer_phone?.replace(/\D/g, '')).filter(Boolean));
      
      const { data, error } = await supabase
        .from('abandoned_carts')
        .select('*')
        .gte('updated_at', start)
        .lt('updated_at', end)
        .order('updated_at', { ascending: false });

      if (error) {
        console.error('Error fetching abandoned carts:', error);
        return;
      }

      const filteredCarts = (data || []).filter(cart => {
        const email = cart.customer_email?.toLowerCase();
        const phone = cart.customer_phone?.replace(/\D/g, '');
        
        if (email && completedEmails.has(email)) return false;
        if (phone && completedPhones.has(phone)) return false;
        
        return true;
      });

      setAbandonedCarts(filteredCarts);
    } catch (error) {
      console.error('Error fetching abandoned carts:', error);
    }
  };

  const fetchTransactions = async (range: DateRange = dateRange) => {
    try {
      const { start, end } = getDateRangeTimestamp(range);
      
      const { data: txData, error: txError } = await supabase
        .from('transactions')
        .select('id, order_id, customer_name, customer_email, customer_phone, amount, payment_method, status, pix_copied, confirmed_at, card_brand, card_last_digits, installments, created_at, paid_at, utm_source, utm_medium, utm_campaign, utm_content, utm_term, error_message, receipt_url, metadata')
        .gte('created_at', start)
        .lt('created_at', end)
        .order('created_at', { ascending: false });

      if (txError) {
        console.error('Error fetching transactions:', txError);
        return;
      }

      const transactionsWithItems = (txData || []).map(tx => {
        const metadata = tx.metadata as { items?: Array<{ id: string; name: string; quantity: number; unitPrice: number }> } | null;
        if (metadata?.items && Array.isArray(metadata.items)) {
          return {
            ...tx,
            cart_items: metadata.items.map(item => ({
              id: item.id,
              name: item.name,
              quantity: item.quantity,
              price: item.unitPrice / 100,
            }))
          };
        }
        return { ...tx, cart_items: [] };
      });

      setTransactions(transactionsWithItems);
    } catch (error) {
      console.error('Error fetching transactions:', error);
    }
  };

  const fetchRefusedTransactions = async (range: DateRange = dateRange) => {
    try {
      const { start, end } = getDateRangeTimestamp(range);
      
      const { data, error } = await supabase
        .from('transactions')
        .select('id, order_id, customer_name, customer_email, customer_phone, amount, payment_method, status, pix_copied, confirmed_at, card_brand, card_last_digits, installments, created_at, paid_at, utm_source, utm_medium, utm_campaign, utm_content, utm_term, error_message, receipt_url')
        .eq('payment_method', 'credit_card')
        .not('error_message', 'is', null)
        .gte('created_at', start)
        .lt('created_at', end)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching refused transactions:', error);
        return;
      }

      setRefusedTransactions(data || []);
    } catch (error) {
      console.error('Error fetching refused transactions:', error);
    }
  };

  const fetchSettings = async () => {
    try {
      const { data: pixelData } = await supabase
        .from('settings')
        .select('*')
        .eq('key', 'facebook_pixel_id')
        .maybeSingle();

      const { data: tokenData } = await supabase
        .from('settings')
        .select('*')
        .eq('key', 'facebook_access_token')
        .maybeSingle();

      if (pixelData) {
        setFacebookPixelId(pixelData.value || '');
      }
      if (tokenData) {
        setFacebookAccessToken(tokenData.value || '');
      }
    } catch (error) {
      console.error('Error fetching settings:', error);
    }
  };

  const handleSaveAccessToken = async () => {
    setIsSavingToken(true);
    setTokenSaved(false);
    
    try {
      const { data: existing } = await supabase
        .from('settings')
        .select('id')
        .eq('key', 'facebook_access_token')
        .maybeSingle();

      if (existing) {
        const { error } = await supabase
          .from('settings')
          .update({ value: facebookAccessToken })
          .eq('key', 'facebook_access_token');

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('settings')
          .insert({ key: 'facebook_access_token', value: facebookAccessToken });

        if (error) throw error;
      }

      setTokenSaved(true);
      toast.success('Access Token salvo com sucesso');
      setTimeout(() => setTokenSaved(false), 2000);
    } catch (error) {
      console.error('Error saving access token:', error);
      toast.error('Erro ao salvar Access Token');
    } finally {
      setIsSavingToken(false);
    }
  };

  const handleSavePixelId = async () => {
    setIsSavingPixel(true);
    setPixelSaved(false);
    
    try {
      const { error } = await supabase
        .from('settings')
        .update({ value: facebookPixelId })
        .eq('key', 'facebook_pixel_id');

      if (error) {
        console.error('Error saving pixel ID:', error);
        toast.error('Erro ao salvar Pixel ID');
        return;
      }

      setPixelSaved(true);
      toast.success('Pixel ID salvo com sucesso');
      setTimeout(() => setPixelSaved(false), 2000);
    } catch (error) {
      console.error('Error saving pixel ID:', error);
      toast.error('Erro ao salvar Pixel ID');
    } finally {
      setIsSavingPixel(false);
    }
  };

  const refreshAll = async (range: DateRange = dateRange) => {
    setIsRefreshing(true);
    await Promise.all([fetchPresenceLogs(), fetchAbandonedCarts(range), fetchTransactions(range), fetchRefusedTransactions(range)]);
    setIsRefreshing(false);
  };

  const handleDateRangeChange = (range: DateRange) => {
    setDateRange(range);
    refreshAll(range);
  };

  useEffect(() => {
    if (!isAdmin) return;

    refreshAll();
    fetchSettings();

    const presenceChannel = supabase
      .channel('presence-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'presence_logs' }, () => fetchPresenceLogs())
      .subscribe();

    const cartsChannel = supabase
      .channel('carts-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'abandoned_carts' }, () => fetchAbandonedCarts())
      .subscribe();

    const transactionsChannel = supabase
      .channel('transactions-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'transactions' }, () => fetchTransactions())
      .subscribe();

    const interval = setInterval(() => refreshAll(), 30000);

    return () => {
      supabase.removeChannel(presenceChannel);
      supabase.removeChannel(cartsChannel);
      supabase.removeChannel(transactionsChannel);
      clearInterval(interval);
    };
  }, [isAdmin]);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    navigate('/admin/auth');
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAdmin) {
    return null;
  }

  // Count visitors by page type
  const homeVisitors = presenceLogs.filter(log => log.current_page === '/').length;
  const colecaoVisitors = presenceLogs.filter(log => log.current_page.includes('/colecao')).length;
  const produtoVisitors = presenceLogs.filter(log => log.current_page.includes('/produto')).length;
  const checkoutVisitors = presenceLogs.filter(log => log.is_on_checkout).length;

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  };

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('pt-BR', { 
      day: '2-digit', 
      month: '2-digit',
      hour: '2-digit', 
      minute: '2-digit',
      second: '2-digit'
    });
  };

  const formatPrice = (cents: number) => {
    return (cents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  };

  const getPageName = (path: string) => {
    if (path === '/') return 'Home';
    if (path.includes('/checkout')) return 'Checkout';
    if (path.includes('/produto')) return 'Produto';
    if (path.includes('/colecao')) return 'Coleção';
    if (path.includes('/wishlist')) return 'Favoritos';
    return path.replace('/', '').charAt(0).toUpperCase() + path.slice(2);
  };

  const getSectionTitle = (section: AdminSection): string => {
    const titles: Record<AdminSection, string> = {
      'resumo': 'Resumo',
      'faturamento': 'Campanhas',
      'campanhas': 'Campanhas',
      'produtos': 'Analytics Produtos',
      'catalogo': 'Catálogo',
      'heatmap': 'Heatmap',
      'pedidos': 'Pedidos',
      'tempo-real': 'Tempo Real',
      'abandonados': 'Abandonados',
      'recusados': 'Recusados',
      'alertas': 'Alertas',
      'utmify': 'UTMify',
      'webhooks': 'Webhooks',
      'config': 'Configurações',
    };
    return titles[section];
  };

  const renderContent = () => {
    switch (activeSection) {
      case 'resumo':
        return (
          <div className="space-y-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Card className={homeVisitors > 0 ? 'border-blue-500/50 bg-blue-50/50' : ''}>
                <CardHeader className="pb-1 px-4 pt-4">
                  <CardTitle className="text-xs font-medium text-muted-foreground">Home</CardTitle>
                </CardHeader>
                <CardContent className="px-4 pb-4">
                  <p className={`text-3xl font-bold ${homeVisitors > 0 ? 'text-blue-600' : ''}`}>{homeVisitors}</p>
                </CardContent>
              </Card>

              <Card className={colecaoVisitors > 0 ? 'border-purple-500/50 bg-purple-50/50' : ''}>
                <CardHeader className="pb-1 px-4 pt-4">
                  <CardTitle className="text-xs font-medium text-muted-foreground">Coleção</CardTitle>
                </CardHeader>
                <CardContent className="px-4 pb-4">
                  <p className={`text-3xl font-bold ${colecaoVisitors > 0 ? 'text-purple-600' : ''}`}>{colecaoVisitors}</p>
                </CardContent>
              </Card>

              <Card className={produtoVisitors > 0 ? 'border-cyan-500/50 bg-cyan-50/50' : ''}>
                <CardHeader className="pb-1 px-4 pt-4">
                  <CardTitle className="text-xs font-medium text-muted-foreground">Produto</CardTitle>
                </CardHeader>
                <CardContent className="px-4 pb-4">
                  <p className={`text-3xl font-bold ${produtoVisitors > 0 ? 'text-cyan-600' : ''}`}>{produtoVisitors}</p>
                </CardContent>
              </Card>

              <Card className={checkoutVisitors > 0 ? 'border-green-500/50 bg-green-50/50' : ''}>
                <CardHeader className="pb-1 px-4 pt-4">
                  <CardTitle className="text-xs font-medium text-muted-foreground">Checkout</CardTitle>
                </CardHeader>
                <CardContent className="px-4 pb-4">
                  <p className={`text-3xl font-bold ${checkoutVisitors > 0 ? 'text-green-600' : ''}`}>{checkoutVisitors}</p>
                  {checkoutVisitors > 0 && (
                    <div className="mt-2 space-y-1">
                      {presenceLogs
                        .filter(log => log.is_on_checkout)
                        .map((log) => (
                          <div key={log.id} className="text-[10px] text-muted-foreground flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                            <span className="truncate font-medium">{log.checkout_step || 'Checkout'}</span>
                          </div>
                        ))
                      }
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Chart */}
            <PageAccessChart dateRange={dateRange} />
          </div>
        );

      case 'tempo-real':
        return (
          <div className="space-y-4">
            <PageAccessChart dateRange={dateRange} />
            
            <Card>
              <CardHeader>
                <CardTitle className="text-base font-medium flex items-center gap-2">
                  <Eye className="h-4 w-4" />
                  Sessões Ativas
                </CardTitle>
              </CardHeader>
              <CardContent>
                {presenceLogs.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    Nenhum visitante ativo no momento
                  </p>
                ) : (
                  <div className="space-y-2">
                    {presenceLogs.map((log) => (
                      <div 
                        key={log.id} 
                        className={`p-4 rounded-lg border ${
                          log.is_on_checkout 
                            ? 'bg-green-50 border-green-200' 
                            : 'bg-muted/30'
                        }`}
                      >
                        <div className="flex items-center gap-2 mb-3">
                          <div className={`w-2 h-2 rounded-full ${
                            log.is_on_checkout ? 'bg-green-500' : 'bg-blue-500'
                          } animate-pulse`} />
                          <span className="font-medium">{getPageName(log.current_page)}</span>
                          {log.is_on_checkout && (
                            <span className="text-xs bg-green-500 text-white px-2 py-0.5 rounded-full">
                              {log.checkout_step || 'Checkout'}
                            </span>
                          )}
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-sm mb-2">
                          <div>
                            <p className="text-xs text-muted-foreground mb-1">Entrada</p>
                            <p className="text-xs bg-background px-2 py-1 rounded font-medium">
                              {formatTime(log.first_seen_at)}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground mb-1">Última atividade</p>
                            <p className="text-xs bg-background px-2 py-1 rounded font-medium">
                              {formatTime(log.last_seen_at)}
                            </p>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-sm">
                          <div>
                            <p className="text-xs text-muted-foreground mb-1">IP / País</p>
                            <p className="font-mono text-xs bg-background px-2 py-1 rounded flex items-center gap-1">
                              {log.ip_address || '—'}
                              {log.country_code && (
                                <span className="text-xs font-sans text-muted-foreground">({log.country_code})</span>
                              )}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground mb-1">Origem</p>
                            <p className={`text-xs px-2 py-1 rounded ${
                              log.utm_source 
                                ? 'bg-blue-100 text-blue-700 font-medium' 
                                : 'bg-background text-muted-foreground'
                            }`}>
                              {log.utm_source || 'Direto'}
                            </p>
                          </div>
                        </div>

                        {(log.utm_source || log.utm_medium || log.utm_campaign || log.utm_content || log.utm_term) && (
                          <div className="mt-3 pt-3 border-t border-border/50">
                            <p className="text-xs text-muted-foreground mb-2">UTM Tags</p>
                            <div className="flex flex-wrap gap-1">
                              {log.utm_source && <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded">source: {log.utm_source}</span>}
                              {log.utm_medium && <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded">medium: {log.utm_medium}</span>}
                              {log.utm_campaign && <span className="text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded">campaign: {log.utm_campaign}</span>}
                              {log.utm_content && <span className="text-xs bg-orange-100 text-orange-700 px-2 py-0.5 rounded">content: {log.utm_content}</span>}
                              {log.utm_term && <span className="text-xs bg-pink-100 text-pink-700 px-2 py-0.5 rounded">term: {log.utm_term}</span>}
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        );

      case 'faturamento':
      case 'campanhas':
        return <CampaignAnalytics dateRange={dateRange} />;

      case 'pedidos':
        return (
          <Card>
            <CardHeader>
              <CardTitle className="text-base font-medium flex items-center gap-2">
                <ShoppingCart className="h-4 w-4" />
                Pedidos ({getDateRangeLabel(dateRange)})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {transactions.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">
                  Nenhum pedido no período
                </p>
              ) : (
                <div className="space-y-4">
                  {transactions.map((tx) => (
                    <div 
                      key={tx.id} 
                      className={`p-4 rounded-lg border space-y-3 ${
                        tx.status === 'paid' 
                          ? 'bg-green-50 border-green-200' 
                          : tx.status === 'pending'
                          ? 'bg-yellow-50 border-yellow-200'
                          : 'bg-muted/50'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className={`text-xs px-2 py-0.5 rounded font-medium ${
                            tx.status === 'paid' 
                              ? 'bg-green-500 text-white' 
                              : tx.status === 'pending'
                              ? 'bg-yellow-500 text-white'
                              : 'bg-muted text-muted-foreground'
                          }`}>
                            {tx.status === 'paid' ? 'Pago' : tx.status === 'pending' ? 'Pendente' : tx.status}
                          </span>
                          <span className="font-mono text-xs text-muted-foreground">#{tx.order_id}</span>
                          {tx.payment_method === 'pix' && (
                            <span className="text-xs bg-cyan-100 text-cyan-700 px-2 py-0.5 rounded">PIX</span>
                          )}
                          {tx.payment_method === 'credit_card' && (
                            <span className="text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded flex items-center gap-1">
                              <CreditCard className="h-3 w-3" />
                              {tx.card_brand} ****{tx.card_last_digits}
                              {tx.installments && tx.installments > 1 && ` · ${tx.installments}x`}
                            </span>
                          )}
                        </div>
                        <span className="font-bold text-lg">{formatPrice(tx.amount)}</span>
                      </div>

                      <div className="flex flex-wrap gap-3 text-sm">
                        <span className="font-medium">{tx.customer_name}</span>
                        <a href={`mailto:${tx.customer_email}`} className="flex items-center gap-1 text-primary hover:underline">
                          <Mail className="h-3 w-3" />
                          {tx.customer_email}
                        </a>
                        {tx.customer_phone && (
                          <a 
                            href={`https://wa.me/55${tx.customer_phone.replace(/\D/g, '')}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1 text-green-600 hover:underline"
                          >
                            <Phone className="h-3 w-3" />
                            {tx.customer_phone}
                          </a>
                        )}
                      </div>

                      {tx.cart_items && tx.cart_items.length > 0 && (
                        <div className="text-xs text-muted-foreground">
                          {tx.cart_items.map((item, idx) => (
                            <span key={idx}>
                              {item.quantity}x {item.name}
                              {idx < tx.cart_items!.length - 1 ? ', ' : ''}
                            </span>
                          ))}
                        </div>
                      )}

                      {tx.receipt_url && (
                        <div className="mt-3 pt-3 border-t border-border/50">
                          <p className="text-xs text-muted-foreground mb-2 font-medium flex items-center gap-1">
                            <FileImage className="h-3 w-3" />
                            Comprovante de Pagamento
                          </p>
                          <div className="flex items-center gap-3">
                            <a href={tx.receipt_url} target="_blank" rel="noopener noreferrer" className="block relative group">
                              <img src={tx.receipt_url} alt="Comprovante" className="w-20 h-20 object-cover rounded-lg border border-border hover:border-primary transition-colors" />
                              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center">
                                <ExternalLink className="w-5 h-5 text-white" />
                              </div>
                            </a>
                            <a href={tx.receipt_url} target="_blank" rel="noopener noreferrer" className="text-xs text-primary hover:underline flex items-center gap-1">
                              <ExternalLink className="h-3 w-3" />
                              Abrir em nova aba
                            </a>
                          </div>
                        </div>
                      )}

                      {(tx.utm_source || tx.utm_medium || tx.utm_campaign || tx.utm_content || tx.utm_term) && (
                        <div className="flex flex-wrap gap-1.5 mt-2">
                          {tx.utm_source && <span className="text-[10px] bg-purple-100 text-purple-700 px-1.5 py-0.5 rounded">source: {tx.utm_source}</span>}
                          {tx.utm_medium && <span className="text-[10px] bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded">medium: {tx.utm_medium}</span>}
                          {tx.utm_campaign && <span className="text-[10px] bg-green-100 text-green-700 px-1.5 py-0.5 rounded">campaign: {tx.utm_campaign}</span>}
                          {tx.utm_content && <span className="text-[10px] bg-orange-100 text-orange-700 px-1.5 py-0.5 rounded">content: {tx.utm_content}</span>}
                          {tx.utm_term && <span className="text-[10px] bg-pink-100 text-pink-700 px-1.5 py-0.5 rounded">term: {tx.utm_term}</span>}
                        </div>
                      )}

                      <div className="text-xs text-muted-foreground">
                        Criado: {tx.created_at ? formatDateTime(tx.created_at) : 'N/A'}
                        {tx.paid_at && ` · Pago: ${formatDateTime(tx.paid_at)}`}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        );

      case 'abandonados':
        return (
          <Card>
            <CardHeader>
              <CardTitle className="text-base font-medium flex items-center gap-2">
                <ShoppingCart className="h-4 w-4" />
                Carrinhos Abandonados ({getDateRangeLabel(dateRange)})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {abandonedCarts.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">
                  Nenhum carrinho abandonado no período
                </p>
              ) : (
                <div className="space-y-4">
                  {abandonedCarts.map((cart) => (
                    <div key={cart.id} className="p-4 rounded-lg bg-muted/50 border space-y-3">
                      <div className="flex flex-wrap gap-3 text-sm">
                        {cart.customer_name && <span className="font-medium">{cart.customer_name}</span>}
                        {cart.customer_email && (
                          <a href={`mailto:${cart.customer_email}`} className="flex items-center gap-1 text-primary hover:underline">
                            <Mail className="h-3 w-3" />
                            {cart.customer_email}
                          </a>
                        )}
                        {cart.customer_phone && (
                          <a 
                            href={`https://wa.me/55${cart.customer_phone.replace(/\D/g, '')}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1 text-green-600 hover:underline"
                          >
                            <Phone className="h-3 w-3" />
                            {cart.customer_phone}
                          </a>
                        )}
                        {cart.cep && (
                          <span className="flex items-center gap-1 text-muted-foreground">
                            <MapPin className="h-3 w-3" />
                            CEP: {cart.cep}
                          </span>
                        )}
                      </div>

                      {Array.isArray(cart.cart_items) && cart.cart_items.length > 0 && (
                        <div className="text-xs text-muted-foreground">
                          {(cart.cart_items as CartItem[]).map((item, idx) => (
                            <span key={idx}>
                              {item.quantity}x {item.name}
                              {idx < (cart.cart_items as CartItem[]).length - 1 ? ', ' : ''}
                            </span>
                          ))}
                        </div>
                      )}

                      {(cart.utm_source || cart.utm_medium || cart.utm_campaign || cart.utm_content || cart.utm_term) && (
                        <div className="flex flex-wrap gap-1.5 mt-2">
                          {cart.utm_source && <span className="text-[10px] bg-purple-100 text-purple-700 px-1.5 py-0.5 rounded">source: {cart.utm_source}</span>}
                          {cart.utm_medium && <span className="text-[10px] bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded">medium: {cart.utm_medium}</span>}
                          {cart.utm_campaign && <span className="text-[10px] bg-green-100 text-green-700 px-1.5 py-0.5 rounded">campaign: {cart.utm_campaign}</span>}
                          {cart.utm_content && <span className="text-[10px] bg-orange-100 text-orange-700 px-1.5 py-0.5 rounded">content: {cart.utm_content}</span>}
                          {cart.utm_term && <span className="text-[10px] bg-pink-100 text-pink-700 px-1.5 py-0.5 rounded">term: {cart.utm_term}</span>}
                        </div>
                      )}

                      <div className="flex items-center justify-between text-xs">
                        <span className="text-muted-foreground">
                          {formatDateTime(cart.updated_at)} · Etapa: {cart.last_step || 'dados'}
                        </span>
                        {cart.cart_total && (
                          <span className="font-semibold text-sm">{formatPrice(cart.cart_total)}</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        );

      case 'recusados':
        return (
          <Card>
            <CardHeader>
              <CardTitle className="text-base font-medium flex items-center gap-2">
                <CreditCard className="h-4 w-4" />
                Cartões Recusados ({getDateRangeLabel(dateRange)})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {refusedTransactions.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">
                  Nenhuma tentativa de pagamento recusada no período
                </p>
              ) : (
                <div className="space-y-4">
                  {refusedTransactions.map((tx) => (
                    <div key={tx.id} className="p-4 rounded-lg border bg-red-50 border-red-200 space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-xs px-2 py-0.5 rounded font-medium bg-red-500 text-white">Recusado</span>
                          <span className="font-mono text-xs text-muted-foreground">#{tx.order_id}</span>
                        </div>
                        <span className="font-bold text-lg">{formatPrice(tx.amount)}</span>
                      </div>

                      <div className="flex flex-wrap gap-3 text-sm">
                        <span className="font-medium">{tx.customer_name}</span>
                        <a href={`mailto:${tx.customer_email}`} className="flex items-center gap-1 text-primary hover:underline">
                          <Mail className="h-3 w-3" />
                          {tx.customer_email}
                        </a>
                        {tx.customer_phone && (
                          <a 
                            href={`https://wa.me/55${tx.customer_phone.replace(/\D/g, '')}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1 text-green-600 hover:underline"
                          >
                            <Phone className="h-3 w-3" />
                            {tx.customer_phone}
                          </a>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-2 text-xs">
                        {tx.card_brand && (
                          <span className="bg-muted text-muted-foreground px-2 py-0.5 rounded">
                            {tx.card_brand} ****{tx.card_last_digits}
                          </span>
                        )}
                        {tx.installments && tx.installments > 1 && (
                          <span className="bg-muted text-muted-foreground px-2 py-0.5 rounded">{tx.installments}x</span>
                        )}
                      </div>

                      {tx.error_message && (
                        <div className="bg-red-100 border border-red-300 rounded-lg p-3">
                          <p className="text-sm font-medium text-red-800 mb-1">Motivo da recusa:</p>
                          <p className="text-sm text-red-700">{tx.error_message}</p>
                        </div>
                      )}

                      <div className="text-xs text-muted-foreground">
                        Tentativa em: {tx.created_at ? formatDateTime(tx.created_at) : 'N/A'}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        );

      case 'produtos':
        return <ProductAnalytics dateRange={getDateRangeFilter(dateRange)} />;

      case 'catalogo':
        return <ProductManager />;

      case 'heatmap':
        return <ProductHeatmap />;

      case 'alertas':
        return <ConversionAlerts />;

      case 'utmify':
        return <UTMifyConfig />;

      case 'webhooks':
        return <WebhookManager />;

      case 'config':
        return (
          <div className="space-y-4">
            <MetaAdsConnection />
            <MetaAdsMetrics />
            
            <Card>
              <CardHeader>
                <CardTitle className="text-base font-medium flex items-center gap-2">
                  <Settings className="h-4 w-4" />
                  Facebook Pixel
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="facebook-pixel" className="text-sm font-medium">
                    Facebook Pixel ID
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    ID do pixel para rastreamento de eventos (PageView, InitiateCheckout, Purchase)
                  </p>
                  <div className="flex gap-2">
                    <Input
                      id="facebook-pixel"
                      value={facebookPixelId}
                      onChange={(e) => setFacebookPixelId(e.target.value)}
                      placeholder="Ex: 1490915822062347"
                      className="font-mono text-sm"
                    />
                    <Button onClick={handleSavePixelId} disabled={isSavingPixel} className="min-w-[100px]">
                      {isSavingPixel ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : pixelSaved ? (
                        <>
                          <Check className="h-4 w-4 mr-1" />
                          Salvo
                        </>
                      ) : (
                        <>
                          <Save className="h-4 w-4 mr-1" />
                          Salvar
                        </>
                      )}
                    </Button>
                  </div>
                  <p className="text-xs text-amber-600 bg-amber-50 p-2 rounded border border-amber-200">
                    ⚠️ Após alterar o Pixel ID, atualize também o arquivo index.html para garantir que o PageView inicial seja rastreado corretamente.
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="facebook-token" className="text-sm font-medium">
                    Facebook Conversions API Access Token
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    Token de acesso para enviar eventos via API (server-side). Obtenha no Facebook Events Manager → Configurações → Token de Acesso.
                  </p>
                  <div className="flex gap-2">
                    <Input
                      id="facebook-token"
                      type="password"
                      value={facebookAccessToken}
                      onChange={(e) => setFacebookAccessToken(e.target.value)}
                      placeholder="EAAxxxxxxxxxxxxxxx..."
                      className="font-mono text-sm"
                    />
                    <Button onClick={handleSaveAccessToken} disabled={isSavingToken} className="min-w-[100px]">
                      {isSavingToken ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : tokenSaved ? (
                        <>
                          <Check className="h-4 w-4 mr-1" />
                          Salvo
                        </>
                      ) : (
                        <>
                          <Save className="h-4 w-4 mr-1" />
                          Salvar
                        </>
                      )}
                    </Button>
                  </div>
                  <p className="text-xs text-green-600 bg-green-50 p-2 rounded border border-green-200">
                    ✓ Com a Conversions API, os eventos são enviados diretamente do servidor, garantindo rastreamento mesmo com bloqueadores de anúncios.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-muted/30">
        <AdminSidebar
          activeSection={activeSection}
          onSectionChange={setActiveSection}
          onSignOut={handleSignOut}
          liveVisitors={presenceLogs.length}
          transactionsCount={transactions.length}
          abandonedCount={abandonedCarts.length}
          refusedCount={refusedTransactions.length}
        />
        
        <SidebarInset className="flex-1">
          <header className="bg-background border-b sticky top-0 z-10">
            <div className="flex items-center justify-between px-6 py-4">
              <div className="flex items-center gap-4">
                <SidebarTrigger />
                <h1 className="text-lg font-semibold">{getSectionTitle(activeSection)}</h1>
              </div>
              <div className="flex items-center gap-3">
                <DateRangeFilter selected={dateRange} onChange={handleDateRangeChange} />
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => refreshAll()}
                  disabled={isRefreshing}
                >
                  <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
                </Button>
              </div>
            </div>
          </header>

          <main className="p-6">
            {renderContent()}
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
};

export default Admin;
