import {
  Activity,
  Users,
  Shield,
  Gauge,
  Globe,
  Snowflake,
  Brain,
  RefreshCw,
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

const pages = [
  { title: "Network Health", url: "/", icon: Activity },
  { title: "Users & Censorship", url: "/users-censorship", icon: Users },
  { title: "Relays & Bridges", url: "/relays-bridges", icon: Shield },
  { title: "Performance", url: "/performance", icon: Gauge },
  { title: "Onion Services", url: "/onion-services", icon: Globe },
  { title: "Snowflake & PTs", url: "/snowflake", icon: Snowflake },
  { title: "Predictive Analytics", url: "/predictive-analytics", icon: Brain },
];

export function AppSidebar() {
  const [location] = useLocation();
  const { toast } = useToast();
  const [isSeeding, setIsSeeding] = useState(false);

  const handleSeedDatabase = async () => {
    try {
      setIsSeeding(true);
      const response = await fetch('/api/admin/seed-database', {
        method: 'POST',
      });
      
      const data = await response.json();
      
      if (response.ok) {
        toast({
          title: "Database Seeded",
          description: data.message,
        });
        // Reload page to show new data
        setTimeout(() => window.location.reload(), 1500);
      } else {
        toast({
          title: "Seeding Failed",
          description: data.error || "Failed to seed database",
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
      setIsSeeding(false);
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
            <p className="text-xs text-muted-foreground">Network Dashboard</p>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Pages</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {pages.map((page) => (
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
          onClick={handleSeedDatabase}
          disabled={isSeeding}
          variant="outline"
          className="w-full"
          data-testid="button-seed-database"
        >
          <RefreshCw className={`h-4 w-4 mr-2 ${isSeeding ? 'animate-spin' : ''}`} />
          {isSeeding ? 'Seeding...' : 'Seed Database'}
        </Button>
      </SidebarFooter>
    </Sidebar>
  );
}
