import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2, CheckCircle, AlertCircle, RefreshCw, User, Building2, Calendar, Shield, Plus, Trash2, ChevronDown, ChevronUp } from 'lucide-react';
import { toast } from 'sonner';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';

interface MetaProfile {
  id: string;
  user_id: string | null;
  user_name: string | null;
  ad_account_id: string | null;
  ad_account_name: string | null;
  created_at: string;
  expires_at: string | null;
  scopes: string[] | null;
  accounts: AdAccount[];
}

interface AdAccount {
  id: string;
  account_id: string;
  account_name: string | null;
  business_id: string | null;
  business_name: string | null;
  account_status: number | null;
  is_selected: boolean;
}

export function MetaAdsConnection() {
  const [profiles, setProfiles] = useState<MetaProfile[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isConnecting, setIsConnecting] = useState(false);
  const [savingAccountFor, setSavingAccountFor] = useState<string | null>(null);
  const [deletingProfile, setDeletingProfile] = useState<string | null>(null);
  const [expandedProfiles, setExpandedProfiles] = useState<Set<string>>(new Set());

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('meta-ads-status');

      if (error) {
        console.error('Error fetching Meta status:', error);
        return;
      }

      if (data.connected && data.profiles) {
        setProfiles(data.profiles);
        // Expand first profile by default
        if (data.profiles.length > 0) {
          setExpandedProfiles(new Set([data.profiles[0].id]));
        }
      } else {
        setProfiles([]);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleConnect = async () => {
    setIsConnecting(true);
    try {
      const { data, error } = await supabase.functions.invoke('meta-oauth-init');
      
      if (error) {
        console.error('Error initiating OAuth:', error);
        toast.error('Erro ao iniciar conexão');
        return;
      }

      if (data?.oauth_url) {
        window.open(data.oauth_url, '_blank', 'width=600,height=700');
        toast.info('Complete a autorização na janela aberta');
        
        setTimeout(() => {
          fetchData();
        }, 10000);
      }
    } catch (error) {
      console.error('Error initiating OAuth:', error);
      toast.error('Erro ao iniciar conexão');
    } finally {
      setIsConnecting(false);
    }
  };

  const handleAccountChange = async (tokenId: string, accountId: string) => {
    setSavingAccountFor(tokenId);
    try {
      const { data, error } = await supabase.functions.invoke('meta-ads-select-account', {
        body: { account_id: accountId, token_id: tokenId },
      });

      if (error || data?.error) {
        console.error('Error updating account:', error || data?.error);
        toast.error('Erro ao alterar conta');
        return;
      }

      // Update local state
      setProfiles(prev => prev.map(profile => {
        if (profile.id === tokenId) {
          const account = profile.accounts.find(acc => acc.account_id === accountId);
          return {
            ...profile,
            ad_account_id: accountId,
            ad_account_name: account?.account_name || null,
            accounts: profile.accounts.map(acc => ({
              ...acc,
              is_selected: acc.account_id === accountId,
            })),
          };
        }
        return profile;
      }));

      toast.success('Conta de anúncios alterada');
    } catch (error) {
      console.error('Error updating account:', error);
      toast.error('Erro ao alterar conta');
    } finally {
      setSavingAccountFor(null);
    }
  };

  const handleDeleteProfile = async (tokenId: string) => {
    if (!confirm('Tem certeza que deseja remover este perfil?')) return;
    
    setDeletingProfile(tokenId);
    try {
      const { data, error } = await supabase.functions.invoke('meta-ads-delete-profile', {
        body: { token_id: tokenId },
      });

      if (error || data?.error) {
        console.error('Error deleting profile:', error || data?.error);
        toast.error('Erro ao remover perfil');
        return;
      }

      setProfiles(prev => prev.filter(p => p.id !== tokenId));
      toast.success('Perfil removido');
    } catch (error) {
      console.error('Error deleting profile:', error);
      toast.error('Erro ao remover perfil');
    } finally {
      setDeletingProfile(null);
    }
  };

  const toggleProfile = (profileId: string) => {
    setExpandedProfiles(prev => {
      const next = new Set(prev);
      if (next.has(profileId)) {
        next.delete(profileId);
      } else {
        next.add(profileId);
      }
      return next;
    });
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };

  const isTokenExpired = (expiresAt: string | null) => {
    if (!expiresAt) return false;
    return new Date(expiresAt) < new Date();
  };

  const getDaysUntilExpiry = (expiresAt: string | null) => {
    if (!expiresAt) return null;
    const diff = new Date(expiresAt).getTime() - new Date().getTime();
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  };

  const getStatusLabel = (status: number | null) => {
    switch (status) {
      case 1: return { label: 'Ativa', color: 'text-green-600' };
      case 2: return { label: 'Desativada', color: 'text-red-600' };
      case 3: return { label: 'Não confirmada', color: 'text-yellow-600' };
      case 7: return { label: 'Pendente', color: 'text-orange-600' };
      default: return { label: '', color: 'text-gray-400' };
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <Building2 className="h-4 w-4" />
            Meta Ads
          </CardTitle>
        </CardHeader>
        <CardContent className="flex items-center justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base font-medium flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Building2 className="h-4 w-4" />
            Meta Ads
            {profiles.length > 0 && (
              <span className="text-xs text-muted-foreground font-normal">
                ({profiles.length} perfil{profiles.length !== 1 ? 's' : ''})
              </span>
            )}
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={handleConnect}
            disabled={isConnecting}
          >
            {isConnecting ? (
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
            ) : (
              <Plus className="h-4 w-4 mr-2" />
            )}
            Adicionar Perfil
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {profiles.length === 0 ? (
          <div className="text-center py-4 space-y-2">
            <div className="flex items-center justify-center gap-2 text-amber-600">
              <AlertCircle className="h-5 w-5" />
              <span className="font-medium">Nenhum perfil conectado</span>
            </div>
            <p className="text-sm text-muted-foreground">
              Conecte sua conta Meta Ads para gerenciar anúncios e acompanhar métricas.
            </p>
          </div>
        ) : (
          profiles.map((profile) => {
            const expired = isTokenExpired(profile.expires_at);
            const daysUntilExpiry = getDaysUntilExpiry(profile.expires_at);
            const isExpanded = expandedProfiles.has(profile.id);
            const selectedAccount = profile.accounts.find(acc => acc.is_selected);

            // Group accounts by business
            const accountsByBusiness = profile.accounts.reduce((acc, account) => {
              const businessName = account.business_name || 'Contas Diretas';
              if (!acc[businessName]) {
                acc[businessName] = [];
              }
              acc[businessName].push(account);
              return acc;
            }, {} as Record<string, AdAccount[]>);

            return (
              <Collapsible
                key={profile.id}
                open={isExpanded}
                onOpenChange={() => toggleProfile(profile.id)}
              >
                <div className={`rounded-lg border ${expired ? 'border-red-200 bg-red-50/30' : 'border-green-200 bg-green-50/30'}`}>
                  {/* Header */}
                  <CollapsibleTrigger asChild>
                    <div className="p-3 cursor-pointer hover:bg-muted/30 transition-colors">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <User className="h-5 w-5 text-muted-foreground" />
                          <div>
                            <p className="font-medium text-sm">{profile.user_name || 'Perfil desconhecido'}</p>
                            <p className="text-xs text-muted-foreground">
                              {profile.accounts.length} conta{profile.accounts.length !== 1 ? 's' : ''} de anúncios
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {expired ? (
                            <span className="flex items-center gap-1 text-xs text-red-600 bg-red-100 px-2 py-0.5 rounded-full">
                              <AlertCircle className="h-3 w-3" />
                              Expirado
                            </span>
                          ) : (
                            <span className="flex items-center gap-1 text-xs text-green-600 bg-green-100 px-2 py-0.5 rounded-full">
                              <CheckCircle className="h-3 w-3" />
                              Conectado
                            </span>
                          )}
                          {isExpanded ? (
                            <ChevronUp className="h-4 w-4 text-muted-foreground" />
                          ) : (
                            <ChevronDown className="h-4 w-4 text-muted-foreground" />
                          )}
                        </div>
                      </div>
                    </div>
                  </CollapsibleTrigger>

                  <CollapsibleContent>
                    <div className="px-3 pb-3 space-y-3 border-t">
                      {/* Account Selector */}
                      {profile.accounts.length > 0 && (
                        <div className="space-y-2 pt-3">
                          <label className="text-xs font-medium text-muted-foreground">Conta de Anúncios Selecionada</label>
                          <Select
                            value={selectedAccount?.account_id || ''}
                            onValueChange={(value) => handleAccountChange(profile.id, value)}
                            disabled={savingAccountFor === profile.id}
                          >
                            <SelectTrigger className="h-9">
                              <SelectValue placeholder="Selecione uma conta" />
                            </SelectTrigger>
                            <SelectContent>
                              {Object.entries(accountsByBusiness).map(([businessName, accounts]) => (
                                <div key={businessName}>
                                  <div className="px-2 py-1 text-xs font-semibold text-muted-foreground bg-muted/50">
                                    {businessName}
                                  </div>
                                  {accounts.map((account) => {
                                    const status = getStatusLabel(account.account_status);
                                    return (
                                      <SelectItem key={account.account_id} value={account.account_id}>
                                        <span>{account.account_name || account.account_id}</span>
                                        {status.label && (
                                          <span className={`ml-2 text-xs ${status.color}`}>({status.label})</span>
                                        )}
                                      </SelectItem>
                                    );
                                  })}
                                </div>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      )}

                      {/* Info */}
                      <div className="grid grid-cols-2 gap-3 text-xs">
                        <div>
                          <p className="text-muted-foreground flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            Conectado em
                          </p>
                          <p className="font-medium">{formatDate(profile.created_at)}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground flex items-center gap-1">
                            <Shield className="h-3 w-3" />
                            Expira em
                          </p>
                          {profile.expires_at ? (
                            <p className={`font-medium ${expired ? 'text-red-600' : daysUntilExpiry && daysUntilExpiry < 7 ? 'text-amber-600' : ''}`}>
                              {formatDate(profile.expires_at)}
                              {daysUntilExpiry !== null && !expired && ` (${daysUntilExpiry}d)`}
                            </p>
                          ) : (
                            <p className="text-muted-foreground">—</p>
                          )}
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex gap-2 pt-2">
                        <Button
                          variant="outline"
                          size="sm"
                          className="flex-1"
                          onClick={handleConnect}
                          disabled={isConnecting}
                        >
                          <RefreshCw className="h-3 w-3 mr-1" />
                          Atualizar
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                          onClick={() => handleDeleteProfile(profile.id)}
                          disabled={deletingProfile === profile.id}
                        >
                          {deletingProfile === profile.id ? (
                            <Loader2 className="h-3 w-3 animate-spin" />
                          ) : (
                            <Trash2 className="h-3 w-3" />
                          )}
                        </Button>
                      </div>
                    </div>
                  </CollapsibleContent>
                </div>
              </Collapsible>
            );
          })
        )}
      </CardContent>
    </Card>
  );
}
