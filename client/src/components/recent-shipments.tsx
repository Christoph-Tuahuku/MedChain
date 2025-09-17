import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Truck, CheckCircle, AlertTriangle, Clock } from "lucide-react";

export default function RecentShipments() {
  const { data: shipments, isLoading } = useQuery({
    queryKey: ["/api/shipments"],
    retry: false,
  });

  if (isLoading) {
    return (
      <Card data-testid="recent-shipments-loading">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Recent Shipments</CardTitle>
            <Skeleton className="h-4 w-16" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="flex items-center space-x-4 p-4 bg-muted/50 rounded-lg">
                <Skeleton className="w-10 h-10 rounded-lg" />
                <div className="flex-1">
                  <Skeleton className="h-4 w-32 mb-1" />
                  <Skeleton className="h-3 w-24" />
                </div>
                <div className="text-right">
                  <Skeleton className="h-6 w-20 mb-1" />
                  <Skeleton className="h-3 w-16" />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'delivered':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'in_transit':
        return <Truck className="h-4 w-4 text-blue-600" />;
      case 'delayed':
        return <AlertTriangle className="h-4 w-4 text-amber-600" />;
      default:
        return <Clock className="h-4 w-4 text-gray-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'delivered':
        return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400';
      case 'in_transit':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400';
      case 'delayed':
        return 'bg-amber-100 text-amber-800 dark:bg-amber-900/20 dark:text-amber-400';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
    }
  };

  const recentShipments = Array.isArray(shipments) ? shipments.slice(0, 3) : [];

  return (
    <Card data-testid="recent-shipments">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Recent Shipments</CardTitle>
          <Button variant="ghost" size="sm" data-testid="button-view-all-shipments">
            View All
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {recentShipments.length === 0 ? (
          <div className="text-center py-8">
            <Truck className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-foreground mb-2">No Shipments</h3>
            <p className="text-muted-foreground">No recent shipments found.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {recentShipments.map((shipment: any) => (
              <div
                key={shipment.id}
                className="flex items-center space-x-4 p-4 bg-muted/50 rounded-lg hover:bg-muted/70 transition-colors"
                data-testid={`shipment-item-${shipment.id}`}
              >
                <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center flex-shrink-0">
                  <Truck className="text-primary-foreground" size={16} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate" data-testid={`shipment-number-${shipment.id}`}>
                    {shipment.shipmentNumber}
                  </p>
                  <p className="text-sm text-muted-foreground" data-testid={`shipment-route-${shipment.id}`}>
                    {shipment.origin} → {shipment.destination}
                  </p>
                </div>
                <div className="text-right flex-shrink-0">
                  <Badge 
                    className={getStatusColor(shipment.status)}
                    data-testid={`shipment-status-${shipment.id}`}
                  >
                    <div className="flex items-center space-x-1">
                      {getStatusIcon(shipment.status)}
                      <span className="capitalize">{shipment.status.replace('_', ' ')}</span>
                    </div>
                  </Badge>
                  <p className="text-xs text-muted-foreground mt-1" data-testid={`shipment-eta-${shipment.id}`}>
                    {shipment.status === 'delivered' ? 'Delivered' : 
                     shipment.estimatedDelivery ? `ETA: ${new Date(shipment.estimatedDelivery).toLocaleDateString()}` : 'No ETA'}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
