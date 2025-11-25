import {
  Activity,
  Users,
  Shield,
  Gauge,
  Globe,
  Snowflake,
  Brain,
  RefreshCw,
  Network,
  UsersRound,
  Fingerprint,
  LogOut,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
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
} from "@/components/ui/sidebar";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";

const corePages = [
  { title: "Network Health", url: "/", icon: Activity },
  { title: "Users & Censorship", url: "/users-censorship", icon: Users },
  { title: "Relays & Bridges", url: "/relays-bridges", icon: Shield },
  { title: "Performance", url: "/performance", icon: Gauge },
  { title: "Onion Services", url: "/onion-services", icon: Globe },
  { title: "Snowflake & PTs", url: "/snowflake", icon: Snowflake },
  { title: "Predictive Analytics", url: "/predictive-analytics", icon: Brain },
];

const advancedPages = [
  { title: "Network Resilience", url: "/network-resilience", icon: Network },
  { title: "Operator Families", url: "/operator-families", icon: UsersRound },
  { title: "Sybil Detection", url: "/sybil-detection", icon: Fingerprint },
  { title: "Exit Capacity", url: "/exit-capacity", icon: LogOut },
  { title: "Censorship Engine", url: "/censorship-correlation", icon: ShieldAlert },
  { title: "Guard Stability", url: "/guard-stability", icon: ShieldCheck },
];

export function AppSidebar() {
  const [location] = useLocation();
  const { toast } = useToast();
  const [isSyncing, setIsSyncing] = useState(false);

  const handleSyncDatabase = async () => {
    try {
      setIsSyncing(true);
      
      // Start the sync (returns 202 immediately)
      const response = await fetch('/api/admin/seed-database', {
        method: 'POST',
      });
      
      const contentType = response.headers.get('content-type');
      let data: { status?: string; message?: string; error?: string } = {};
      if (contentType?.includes('application/json')) {
        data = await response.json();
      }
      
      // If sync is already running or just started
      if (response.status === 202 || response.status === 409) {
        toast({
          title: "Syncing Database",
          description: "Fetching live data from Tor network sources. This may take up to 2 minutes...",
        });
        
        // Poll for completion
        const pollStatus = async () => {
          const maxAttempts = 60; // 2 minutes max (2s intervals)
          let attempts = 0;
          
          while (attempts < maxAttempts) {
            await new Promise(resolve => setTimeout(resolve, 2000));
            attempts++;
            
            try {
              const statusRes = await fetch('/api/admin/sync-status');
              const status = await statusRes.json();
              
              if (status.status === 'completed') {
                toast({
                  title: "Database Synced",
                  description: status.progress || "Successfully synced with live Tor network data",
                });
                setTimeout(() => window.location.reload(), 1500);
                return;
              } else if (status.status === 'failed') {
                toast({
                  title: "Sync Failed",
                  description: status.error || "Failed to sync database",
                  variant: "destructive",
                });
                return;
              }
              // Still running, continue polling
            } catch {
              // Network error during poll, continue trying
            }
          }
          
          // Timeout after max attempts
          toast({
            title: "Sync Timeout",
            description: "Sync is taking longer than expected. Please refresh to check status.",
            variant: "destructive",
          });
        };
        
        await pollStatus();
      } else if (response.ok) {
        // Legacy sync completed directly (shouldn't happen with new code)
        toast({
          title: "Database Synced",
          description: data.message || "Successfully synced with live Tor network data",
        });
        setTimeout(() => window.location.reload(), 1500);
      } else {
        toast({
          title: "Sync Failed",
          description: data.error || "Failed to sync database",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to connect to server",
        variant: "destructive",
      });
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <Sidebar>
      <SidebarHeader className="p-6 pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-primary">
            <Activity className="h-5 w-5 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-lg font-semibold">InspecTor</h1>
            <p className="text-xs text-muted-foreground">Tor Network Analysis</p>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Core Analysis</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {corePages.map((page) => (
                <SidebarMenuItem key={page.title}>
                  <SidebarMenuButton
                    asChild
                    isActive={location === page.url}
                    data-testid={`link-${page.title.toLowerCase().replace(/\s+/g, "-")}`}
                  >
                    <Link href={page.url}>
                      <page.icon className="h-4 w-4" />
                      <span>{page.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        <SidebarGroup>
          <SidebarGroupLabel>Advanced Analytics</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {advancedPages.map((page) => (
                <SidebarMenuItem key={page.title}>
                  <SidebarMenuButton
                    asChild
                    isActive={location === page.url}
                    data-testid={`link-${page.title.toLowerCase().replace(/\s+/g, "-")}`}
                  >
                    <Link href={page.url}>
                      <page.icon className="h-4 w-4" />
                      <span>{page.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="p-4">
        <Button
          onClick={handleSyncDatabase}
          disabled={isSyncing}
          variant="outline"
          className="w-full"
          data-testid="button-sync-database"
        >
          <RefreshCw className={`h-4 w-4 mr-2 ${isSyncing ? 'animate-spin' : ''}`} />
          {isSyncing ? 'Syncing...' : 'Sync Database'}
        </Button>
      </SidebarFooter>
    </Sidebar>
  );
}
