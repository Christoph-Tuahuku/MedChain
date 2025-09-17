import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";
import { isUnauthorizedError } from "@/lib/authUtils";
import Header from "@/components/header";
import Sidebar from "@/components/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Truck, Package, Clock, CheckCircle, AlertTriangle, X } from "lucide-react";

export default function Shipments() {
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

  const { data: shipments, isLoading: shipmentsLoading, error } = useQuery({
    queryKey: ["/api/shipments"],
    retry: false,
  });

  useEffect(() => {
    if (error && isUnauthorizedError(error as Error)) {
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
  }, [error, toast]);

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

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'delivered':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'in_transit':
        return <Truck className="h-4 w-4 text-blue-600" />;
      case 'delayed':
        return <AlertTriangle className="h-4 w-4 text-amber-600" />;
      case 'cancelled':
        return <X className="h-4 w-4 text-red-600" />;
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
      case 'cancelled':
        return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="flex">
        <Sidebar activeSection="supply-chain" />
        <main className="flex-1 p-6" data-testid="main-shipments">
          <div className="mb-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-foreground">Shipment Tracking</h1>
                <p className="text-muted-foreground">Monitor medicine shipments in real-time</p>
              </div>
              <Button data-testid="button-new-shipment">
                <Package className="h-4 w-4 mr-2" />
                New Shipment
              </Button>
            </div>
          </div>

          {shipmentsLoading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : !Array.isArray(shipments) || shipments.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-8">
                <Truck className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold text-foreground mb-2">No Shipments Found</h3>
                <p className="text-muted-foreground text-center mb-4">
                  You don't have any shipments yet. Create your first shipment to start tracking.
                </p>
                <Button data-testid="button-create-first-shipment">
                  <Package className="h-4 w-4 mr-2" />
                  Create First Shipment
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
              {Array.isArray(shipments) && shipments.map((shipment: any) => (
                <Card key={shipment.id} className="hover:shadow-lg transition-shadow" data-testid={`card-shipment-${shipment.id}`}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg font-semibold">
                        {shipment.shipmentNumber}
                      </CardTitle>
                      <Badge 
                        className={getStatusColor(shipment.status)}
                        data-testid={`status-${shipment.id}`}
                      >
                        <div className="flex items-center space-x-1">
                          {getStatusIcon(shipment.status)}
                          <span className="capitalize">{shipment.status.replace('_', ' ')}</span>
                        </div>
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div>
                        <p className="text-sm font-medium text-foreground">Route</p>
                        <p className="text-sm text-muted-foreground" data-testid={`route-${shipment.id}`}>
                          {shipment.origin} → {shipment.destination}
                        </p>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <p className="text-sm font-medium text-foreground">From</p>
                          <p className="text-xs text-muted-foreground" data-testid={`sender-${shipment.id}`}>
                            {shipment.sender?.organizationName || `${shipment.sender?.firstName} ${shipment.sender?.lastName}`}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-foreground">To</p>
                          <p className="text-xs text-muted-foreground" data-testid={`recipient-${shipment.id}`}>
                            {shipment.recipient?.organizationName || `${shipment.recipient?.firstName} ${shipment.recipient?.lastName}`}
                          </p>
                        </div>
                      </div>

                      {shipment.estimatedDelivery && (
                        <div>
                          <p className="text-sm font-medium text-foreground">
                            {shipment.status === 'delivered' ? 'Delivered' : 'ETA'}
                          </p>
                          <p className="text-sm text-muted-foreground" data-testid={`eta-${shipment.id}`}>
                            {new Date(shipment.actualDelivery || shipment.estimatedDelivery).toLocaleDateString()}
                          </p>
                        </div>
                      )}

                      <div className="flex items-center justify-between pt-3 border-t border-border">
                        <Button variant="outline" size="sm" data-testid={`button-view-${shipment.id}`}>
                          View Details
                        </Button>
                        {shipment.status === 'in_transit' && (
                          <Button variant="outline" size="sm" data-testid={`button-track-${shipment.id}`}>
                            <Truck className="h-3 w-3 mr-1" />
                            Track
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
