import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { ThemeProvider } from "@/components/theme-provider";
import { ThemeToggle } from "@/components/theme-toggle";
import NetworkHealth from "@/pages/network-health";
import UsersCensorship from "@/pages/users-censorship";
import RelaysBridges from "@/pages/relays-bridges";
import Performance from "@/pages/performance";
import OnionServices from "@/pages/onion-services";
import Snowflake from "@/pages/snowflake";
import PredictiveAnalytics from "@/pages/predictive-analytics";
import NetworkResilience from "@/pages/network-resilience";
import OperatorFamilies from "@/pages/operator-families";
import SybilDetection from "@/pages/sybil-detection";
import ExitCapacity from "@/pages/exit-capacity";
import CensorshipCorrelation from "@/pages/censorship-correlation";
import GuardStability from "@/pages/guard-stability";
import Investigate from "@/pages/investigate";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={NetworkHealth} />
      <Route path="/users-censorship" component={UsersCensorship} />
      <Route path="/relays-bridges" component={RelaysBridges} />
      <Route path="/performance" component={Performance} />
      <Route path="/onion-services" component={OnionServices} />
      <Route path="/snowflake" component={Snowflake} />
      <Route path="/predictive-analytics" component={PredictiveAnalytics} />
      <Route path="/network-resilience" component={NetworkResilience} />
      <Route path="/operator-families" component={OperatorFamilies} />
      <Route path="/sybil-detection" component={SybilDetection} />
      <Route path="/exit-capacity" component={ExitCapacity} />
      <Route path="/censorship-correlation" component={CensorshipCorrelation} />
      <Route path="/guard-stability" component={GuardStability} />
      <Route path="/investigate" component={Investigate} />
      <Route component={NotFound} />
    </Switch>
  );
}

export default function App() {
  const style = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  };

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="dark">
        <TooltipProvider>
          <SidebarProvider style={style as React.CSSProperties}>
            <div className="flex h-screen w-full">
              <AppSidebar />
              <div className="flex flex-1 flex-col">
                <header className="flex items-center justify-between border-b bg-background px-6 py-3">
                  <SidebarTrigger data-testid="button-sidebar-toggle" />
                  <ThemeToggle />
                </header>
                <main className="flex-1 overflow-auto">
                  <Router />
                </main>
              </div>
            </div>
          </SidebarProvider>
          <Toaster />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
