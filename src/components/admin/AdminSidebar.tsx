import React from 'react';
import { 
  LayoutDashboard, 
  DollarSign, 
  TrendingUp, 
  BarChart3, 
  MousePointer2, 
  ShoppingCart, 
  Users, 
  GitFork, 
  Package, 
  Bell, 
  Webhook, 
  Link2, 
  Settings, 
  LogOut,
  Radio,
  CreditCard,
  Store,
} from 'lucide-react';
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
  SidebarSeparator,
  useSidebar,
} from '@/components/ui/sidebar';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

export type AdminSection = 
  | 'resumo' 
  | 'faturamento' 
  | 'campanhas' 
  | 'produtos' 
  | 'catalogo'
  | 'heatmap' 
  | 'pedidos' 
  | 'tempo-real' 
  | 'abandonados' 
  | 'recusados' 
  | 'alertas' 
  | 'utmify'
  | 'webhooks' 
  | 'config';

interface MenuItem {
  id: AdminSection;
  label: string;
  icon: React.ElementType;
  badge?: number;
  badgeColor?: string;
}

interface MenuGroup {
  label: string;
  items: MenuItem[];
}

interface AdminSidebarProps {
  activeSection: AdminSection;
  onSectionChange: (section: AdminSection) => void;
  onSignOut: () => void;
  liveVisitors?: number;
  transactionsCount?: number;
  abandonedCount?: number;
  refusedCount?: number;
}

export const AdminSidebar: React.FC<AdminSidebarProps> = ({
  activeSection,
  onSectionChange,
  onSignOut,
  liveVisitors = 0,
  transactionsCount = 0,
  abandonedCount = 0,
  refusedCount = 0,
}) => {
  const { state } = useSidebar();
  const isCollapsed = state === 'collapsed';

  const menuGroups: MenuGroup[] = [
    {
      label: 'Visão Geral',
      items: [
        { id: 'resumo', label: 'Resumo', icon: LayoutDashboard },
        { id: 'tempo-real', label: 'Tempo Real', icon: Users, badge: liveVisitors, badgeColor: 'bg-green-500' },
      ],
    },
    {
      label: 'Catálogo',
      items: [
        { id: 'catalogo', label: 'Produtos', icon: Package },
      ],
    },
    {
      label: 'Vendas',
      items: [
        { id: 'pedidos', label: 'Pedidos', icon: ShoppingCart, badge: transactionsCount, badgeColor: 'bg-green-500' },
        { id: 'faturamento', label: 'Campanhas', icon: DollarSign },
        { id: 'abandonados', label: 'Abandonados', icon: GitFork, badge: abandonedCount, badgeColor: 'bg-orange-500' },
        { id: 'recusados', label: 'Recusados', icon: CreditCard, badge: refusedCount, badgeColor: 'bg-red-500' },
      ],
    },
    {
      label: 'Analytics',
      items: [
        { id: 'produtos', label: 'Analytics Produtos', icon: TrendingUp },
        { id: 'heatmap', label: 'Heatmap', icon: MousePointer2 },
        { id: 'alertas', label: 'Alertas', icon: Bell },
      ],
    },
    {
      label: 'Integrações',
      items: [
        { id: 'utmify', label: 'UTMify', icon: Link2 },
        { id: 'webhooks', label: 'Webhooks', icon: Webhook },
        { id: 'config', label: 'Configurações', icon: Settings },
      ],
    },
  ];

  return (
    <Sidebar collapsible="icon" className="border-r border-border bg-background">
      <SidebarHeader className="border-b border-border p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <BarChart3 className="h-4 w-4" />
          </div>
          {!isCollapsed && (
            <div className="flex flex-col">
              <span className="text-sm font-semibold">Analytics</span>
              <span className="text-[10px] text-muted-foreground">Painel Admin</span>
            </div>
          )}
        </div>
      </SidebarHeader>

      <SidebarContent className="px-2 py-4">
        {/* Live indicator button */}
        <div className="mb-4 px-2">
          <Button
            variant={activeSection === 'tempo-real' ? 'default' : 'outline'}
            size="sm"
            className={cn(
              "w-full justify-start gap-2 font-medium",
              activeSection === 'tempo-real' 
                ? 'bg-green-600 hover:bg-green-700 text-white' 
                : 'border-green-500/50 text-green-600 hover:bg-green-50'
            )}
            onClick={() => onSectionChange('tempo-real')}
          >
            <Radio className="h-4 w-4" />
            {!isCollapsed && (
              <>
                <span>AO VIVO</span>
                {liveVisitors > 0 && (
                  <Badge variant="secondary" className="ml-auto bg-white/20 text-white">
                    {liveVisitors}
                  </Badge>
                )}
              </>
            )}
            {liveVisitors > 0 && (
              <span className="absolute right-2 top-1/2 -translate-y-1/2 h-2 w-2 rounded-full bg-green-400 animate-pulse" />
            )}
          </Button>
        </div>

        <SidebarSeparator className="mb-4" />

        {menuGroups.map((group, groupIndex) => (
          <SidebarGroup key={group.label}>
            <SidebarGroupLabel className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold px-2">
              {!isCollapsed && group.label}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item) => {
                  const isActive = activeSection === item.id;
                  const Icon = item.icon;
                  
                  return (
                    <SidebarMenuItem key={item.id}>
                      <SidebarMenuButton
                        onClick={() => onSectionChange(item.id)}
                        tooltip={item.label}
                        className={cn(
                          "w-full justify-start gap-3 rounded-lg transition-all duration-200",
                          isActive 
                            ? "bg-primary/10 text-primary font-medium" 
                            : "text-muted-foreground hover:bg-muted hover:text-foreground"
                        )}
                      >
                        <Icon className={cn(
                          "h-4 w-4 flex-shrink-0",
                          isActive ? "text-primary" : "text-muted-foreground"
                        )} />
                        {!isCollapsed && (
                          <>
                            <span className="flex-1">{item.label}</span>
                            {item.badge !== undefined && item.badge > 0 && (
                              <Badge 
                                variant="secondary" 
                                className={cn(
                                  "text-[10px] px-1.5 py-0 h-5 min-w-[20px] justify-center text-white",
                                  item.badgeColor || 'bg-muted-foreground'
                                )}
                              >
                                {item.badge}
                              </Badge>
                            )}
                          </>
                        )}
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
            {groupIndex < menuGroups.length - 1 && (
              <SidebarSeparator className="my-3" />
            )}
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter className="border-t border-border p-4">
        <div className="flex flex-col gap-2">
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start gap-2 text-muted-foreground hover:text-foreground"
            onClick={() => window.location.href = '/'}
          >
            <Store className="h-4 w-4" />
            {!isCollapsed && <span>Voltar à Loja</span>}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start gap-2 text-red-500 hover:text-red-600 hover:bg-red-50"
            onClick={onSignOut}
          >
            <LogOut className="h-4 w-4" />
            {!isCollapsed && <span>Sair</span>}
          </Button>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
};
