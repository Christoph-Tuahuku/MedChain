import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { PillBottle, Truck, DollarSign, Clock, TrendingUp, TrendingDown } from "lucide-react";

export default function StatsOverview() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ["/api/dashboard/stats"],
    retry: false,
  });

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6" data-testid="stats-loading">
        {[...Array(4)].map((_, i) => (
          <Card key={i} className="p-6">
            <div className="flex items-center justify-between">
              <div className="space-y-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-8 w-16" />
              </div>
              <Skeleton className="w-12 h-12 rounded-lg" />
            </div>
            <div className="mt-4 flex items-center space-x-2">
              <Skeleton className="h-4 w-8" />
              <Skeleton className="h-4 w-20" />
            </div>
          </Card>
        ))}
      </div>
    );
  }

  const statsData = [
    {
      id: "total-medicines",
      title: "Total Medicines",
      value: (stats && typeof stats.totalMedicines === 'number') ? stats.totalMedicines : 0,
      icon: PillBottle,
      iconColor: "text-primary",
      iconBg: "bg-primary/10",
      change: "+12%",
      changeType: "positive",
      changeLabel: "from last month",
    },
    {
      id: "active-shipments", 
      title: "Active Shipments",
      value: (stats && typeof stats.activeShipments === 'number') ? stats.activeShipments : 0,
      icon: Truck,
      iconColor: "text-blue-500",
      iconBg: "bg-blue-500/10",
      change: "+8%",
      changeType: "positive", 
      changeLabel: "from last week",
    },
    {
      id: "cost-savings",
      title: "Cost Savings",
      value: `N$ ${(stats && typeof stats.costSavings === 'number') ? stats.costSavings.toLocaleString() : 0}`,
      icon: DollarSign,
      iconColor: "text-green-500",
      iconBg: "bg-green-500/10",
      change: "+23%",
      changeType: "positive",
      changeLabel: "vs traditional supply",
    },
    {
      id: "expiring-soon",
      title: "Expiring Soon",
      value: (stats && typeof stats.expiringSoon === 'number') ? stats.expiringSoon : 0,
      icon: Clock,
      iconColor: "text-destructive",
      iconBg: "bg-destructive/10",
      change: "",
      changeType: "neutral",
      changeLabel: "Next 30 days",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6" data-testid="stats-overview">
      {statsData.map((stat) => {
        const Icon = stat.icon;
        const isPositive = stat.changeType === "positive";
        const ChangeIcon = isPositive ? TrendingUp : stat.changeType === "negative" ? TrendingDown : null;
        
        return (
          <Card key={stat.id} className="p-6" data-testid={`card-stat-${stat.id}`}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">{stat.title}</p>
                <p className="text-3xl font-bold text-foreground" data-testid={`value-${stat.id}`}>
                  {stat.value}
                </p>
              </div>
              <div className={`w-12 h-12 ${stat.iconBg} rounded-lg flex items-center justify-center`}>
                <Icon className={`${stat.iconColor}`} size={24} />
              </div>
            </div>
            <div className="mt-4 flex items-center">
              {stat.change && (
                <div className={`flex items-center ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
                  {ChangeIcon && <ChangeIcon size={16} className="mr-1" />}
                  <span className="text-sm font-medium" data-testid={`change-${stat.id}`}>
                    {stat.change}
                  </span>
                </div>
              )}
              <span className="text-sm text-muted-foreground ml-2" data-testid={`change-label-${stat.id}`}>
                {stat.changeLabel}
              </span>
            </div>
          </Card>
        );
      })}
    </div>
  );
}
