import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import Header from "@/components/header";
import Sidebar from "@/components/sidebar";
import AlertsBanner from "@/components/alerts-banner";
import StatsOverview from "@/components/stats-overview";
import RecentShipments from "@/components/recent-shipments";
import PriceTransparency from "@/components/price-transparency";
import InventoryTable from "@/components/inventory-table";

export default function Dashboard() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();

  // Redirect to home if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="flex">
        <Sidebar activeSection="dashboard" />
        <main className="flex-1 p-6 space-y-6" data-testid="main-dashboard">
          <AlertsBanner />
          <StatsOverview />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <RecentShipments />
            <PriceTransparency />
          </div>
          <InventoryTable showPagination={false} limit={3} />
        </main>
      </div>
    </div>
  );
}
