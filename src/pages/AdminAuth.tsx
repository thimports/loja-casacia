import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { Loader2, ExternalLink } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

const AdminAuth = () => {
  const navigate = useNavigate();
  const { isAdmin, isLoading: authLoading } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoadingOAuth, setIsLoadingOAuth] = useState(false);
  const [oauthUrl, setOauthUrl] = useState<string | null>(null);
  const [oauthExpiry, setOauthExpiry] = useState<Date | null>(null);

  useEffect(() => {
    // Redirect if already authenticated as admin
    if (!authLoading && isAdmin) {
      navigate('/admin');
    }
  }, [isAdmin, authLoading, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Sign in with Supabase Auth
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        if (error.message.includes('Invalid login credentials')) {
          toast.error('Email ou senha incorretos');
        } else {
          toast.error(error.message);
        }
        setIsSubmitting(false);
        return;
      }

      if (data.user) {
        // Check if user has admin role using the has_role function
        const { data: roleData, error: roleError } = await supabase
          .from('user_roles')
          .select('role')
          .eq('user_id', data.user.id)
          .eq('role', 'admin')
          .maybeSingle();

        if (roleError) {
          console.error('Error checking admin role:', roleError);
          await supabase.auth.signOut();
          toast.error('Erro ao verificar permissões');
          setIsSubmitting(false);
          return;
        }

        if (!roleData) {
          // Not an admin - sign out
          await supabase.auth.signOut();
          toast.error('Você não tem permissão de administrador');
          setIsSubmitting(false);
          return;
        }

        toast.success('Login realizado!');
        navigate('/admin');
      }
    } catch (error) {
      console.error('Sign in error:', error);
      toast.error('Erro ao fazer login');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleMetaOAuth = async () => {
    setIsLoadingOAuth(true);
    
    try {
      const { data, error } = await supabase.functions.invoke('meta-oauth-init', {
        body: {},
      });

      if (error) {
        console.error('Error initiating OAuth:', error);
        toast.error('Erro ao iniciar autorização com Meta');
        return;
      }

      if (data?.oauth_url) {
        setOauthUrl(data.oauth_url);
        setOauthExpiry(new Date(Date.now() + 30 * 60 * 1000)); // 30 minutes
        toast.success('Link de autorização gerado! Clique para continuar.');
      } else if (data?.error) {
        toast.error(data.error);
      }
    } catch (error) {
      console.error('Error initiating OAuth:', error);
      toast.error('Erro ao conectar com Meta Ads');
    } finally {
      setIsLoadingOAuth(false);
    }
  };

  const formatTimeRemaining = () => {
    if (!oauthExpiry) return '';
    const now = new Date();
    const diff = oauthExpiry.getTime() - now.getTime();
    if (diff <= 0) {
      setOauthUrl(null);
      setOauthExpiry(null);
      return '';
    }
    const minutes = Math.floor(diff / 60000);
    const seconds = Math.floor((diff % 60000) / 1000);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  // Update timer every second
  useEffect(() => {
    if (!oauthExpiry) return;
    
    const interval = setInterval(() => {
      const now = new Date();
      if (oauthExpiry.getTime() - now.getTime() <= 0) {
        setOauthUrl(null);
        setOauthExpiry(null);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [oauthExpiry]);

  // Show loading while checking auth state
  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="w-full max-w-sm space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-2xl font-medium">Admin</h1>
          <p className="text-sm text-muted-foreground">
            Entre com suas credenciais
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@exemplo.com"
              required
              autoComplete="email"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Senha</Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              autoComplete="current-password"
            />
          </div>

          <Button 
            type="submit" 
            className="w-full" 
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              'Entrar'
            )}
          </Button>
        </form>

        {/* Meta Ads OAuth Section */}
        <div className="pt-4 border-t border-border">
          <div className="space-y-3">
            <p className="text-xs text-muted-foreground text-center">
              Conecte sua conta do Meta Ads para sincronizar campanhas
            </p>
            
            {!oauthUrl ? (
              <Button
                type="button"
                variant="outline"
                className="w-full"
                onClick={handleMetaOAuth}
                disabled={isLoadingOAuth}
              >
                {isLoadingOAuth ? (
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                ) : (
                  <svg className="h-4 w-4 mr-2" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                  </svg>
                )}
                Continuar com Meta Ads
              </Button>
            ) : (
              <div className="space-y-2">
                <a
                  href={oauthUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 w-full px-4 py-2 bg-[#1877F2] text-white rounded-md hover:bg-[#166FE5] transition-colors"
                >
                  <ExternalLink className="h-4 w-4" />
                  Abrir autorização do Facebook
                </a>
                <p className="text-xs text-center text-muted-foreground">
                  Este link expira em <span className="font-mono font-medium">{formatTimeRemaining()}</span>
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setOauthUrl(null);
                    setOauthExpiry(null);
                  }}
                  className="text-xs text-muted-foreground hover:text-foreground w-full text-center"
                >
                  Cancelar
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="text-center">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            ← Voltar para a loja
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminAuth;
