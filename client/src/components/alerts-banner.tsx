import { useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  AlertTriangle, 
  AlertCircle, 
  Clock, 
  Package, 
  X,
  Bell
} from "lucide-react";

interface StockAlert {
  id: string;
  alertType: string;
  message: string;
  isRead: boolean;
  createdAt: string;
  batch?: {
    medicine?: {
      name: string;
    };
  };
}

export default function AlertsBanner() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [dismissedAlerts, setDismissedAlerts] = useState<Set<string>>(new Set());

  const { data: alerts, isLoading, error } = useQuery({
    queryKey: ["/api/stock-alerts"],
    retry: false,
  });

  const { data: inventory } = useQuery({
    queryKey: ["/api/inventory"],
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

  const markAsReadMutation = useMutation({
    mutationFn: async (alertId: string) => {
      await apiRequest("PUT", `/api/stock-alerts/${alertId}/read`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/stock-alerts"] });
    },
    onError: (error) => {
      if (isUnauthorizedError(error as Error)) {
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
    },
  });

  const dismissAlert = (alertId: string) => {
    setDismissedAlerts(prev => new Set(prev).add(alertId));
    markAsReadMutation.mutate(alertId);
  };

  const getAlertIcon = (alertType: string) => {
    switch (alertType) {
      case 'expiry_warning':
        return <Clock className="h-5 w-5" />;
      case 'low_stock':
        return <Package className="h-5 w-5" />;
      case 'out_of_stock':
        return <AlertTriangle className="h-5 w-5" />;
      default:
        return <AlertCircle className="h-5 w-5" />;
    }
  };

  const getAlertVariant = (alertType: string): "default" | "destructive" => {
    switch (alertType) {
      case 'expiry_warning':
      case 'out_of_stock':
        return 'destructive';
      default:
        return 'default';
    }
  };

  const getAlertPriority = (alertType: string) => {
    switch (alertType) {
      case 'out_of_stock':
      case 'expiry_warning':
        return 'critical';
      case 'low_stock':
        return 'warning';
      default:
        return 'info';
    }
  };

  // Generate alerts from inventory data
  const generateInventoryAlerts = () => {
    if (!inventory) return [];
    
    const generatedAlerts: any[] = [];
    let criticalCount = 0;
    let lowStockCount = 0;

    Array.isArray(inventory) && inventory.forEach((item: any) => {
      // Check for expiring medicines
      if (item.batch?.expiryDate) {
        const expiryDate = new Date(item.batch.expiryDate);
        const now = new Date();
        const daysToExpiry = Math.ceil((expiryDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
        
        if (daysToExpiry <= 7 && daysToExpiry > 0) {
          criticalCount++;
        }
      }

      // Check for low stock
      if (item.status === 'low_stock') {
        lowStockCount++;
      }
    });

    if (criticalCount > 0) {
      generatedAlerts.push({
        id: 'expiry-alert',
        alertType: 'expiry_warning',
        message: `${criticalCount} medicines expire within 7 days`,
        isRead: false,
        createdAt: new Date().toISOString(),
        priority: 'critical'
      });
    }

    if (lowStockCount > 0) {
      generatedAlerts.push({
        id: 'low-stock-alert',
        alertType: 'low_stock',
        message: `${lowStockCount} medicines are running low in stock`,
        isRead: false,
        createdAt: new Date().toISOString(),
        priority: 'warning'
      });
    }

    return generatedAlerts;
  };

  const inventoryAlerts = generateInventoryAlerts();
  const dbAlerts = Array.isArray(alerts) ? alerts.filter((alert: StockAlert) => !alert.isRead) : [];
  const allAlerts = [...inventoryAlerts, ...dbAlerts];
  
  // Filter out dismissed alerts and show only unread ones
  const visibleAlerts = allAlerts.filter(alert => 
    !dismissedAlerts.has(alert.id) && !alert.isRead
  );

  if (isLoading || visibleAlerts.length === 0) {
    return null;
  }

  return (
    <div className="space-y-3" data-testid="alerts-banner">
      {visibleAlerts.slice(0, 3).map((alert) => {
        const priority = getAlertPriority(alert.alertType);
        const icon = getAlertIcon(alert.alertType);
        const variant = getAlertVariant(alert.alertType);
        
        return (
          <Alert
            key={alert.id}
            variant={variant}
            className="relative"
            data-testid={`alert-${alert.id}`}
          >
            <div className="flex items-center space-x-3">
              <div className="flex-shrink-0">
                {variant === 'destructive' ? (
                  <div className="text-destructive">
                    {icon}
                  </div>
                ) : (
                  <div className="text-amber-600">
                    {icon}
                  </div>
                )}
              </div>
              <div className="flex-1">
                <AlertDescription className="flex items-center space-x-2">
                  <Badge 
                    variant={priority === 'critical' ? 'destructive' : 'secondary'}
                    className="text-xs"
                    data-testid={`badge-priority-${alert.id}`}
                  >
                    {priority.toUpperCase()}
                  </Badge>
                  <span data-testid={`alert-message-${alert.id}`}>
                    {alert.message}
                  </span>
                </AlertDescription>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => dismissAlert(alert.id)}
                className="absolute top-2 right-2 h-6 w-6 p-0"
                disabled={markAsReadMutation.isPending}
                data-testid={`button-dismiss-${alert.id}`}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </Alert>
        );
      })}
      
      {allAlerts.length > 3 && (
        <div className="flex items-center justify-center">
          <Button variant="outline" size="sm" data-testid="button-view-all-alerts">
            <Bell className="h-4 w-4 mr-2" />
            View All Alerts ({allAlerts.length - visibleAlerts.slice(0, 3).length} more)
          </Button>
        </div>
      )}
    </div>
  );
}
