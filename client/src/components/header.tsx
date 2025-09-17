import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Bell, PillBottle, User } from "lucide-react";
import { useQuery } from "@tanstack/react-query";

export default function Header() {
  const { user } = useAuth();

  const { data: alerts } = useQuery({
    queryKey: ["/api/stock-alerts"],
    retry: false,
  });

  const unreadAlerts = Array.isArray(alerts) ? alerts.filter((alert: any) => !alert.isRead).length : 0;

  const handleLogout = () => {
    window.location.href = "/api/logout";
  };

  return (
    <header className="bg-card border-b border-border px-6 py-4 sticky top-0 z-50" data-testid="header">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
              <PillBottle className="text-primary-foreground" size={20} />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground" data-testid="text-app-name">MedChain</h1>
              <p className="text-sm text-muted-foreground">Supply Chain Management</p>
            </div>
          </div>
        </div>
        
        <div className="flex items-center space-x-4">
          {/* Notifications */}
          <Button 
            variant="ghost" 
            size="sm" 
            className="relative p-2 text-muted-foreground hover:text-foreground hover:bg-accent rounded-lg transition-colors"
            data-testid="button-notifications"
          >
            <Bell size={20} />
            {unreadAlerts > 0 && (
              <Badge 
                variant="destructive" 
                className="absolute -top-1 -right-1 w-5 h-5 p-0 text-xs flex items-center justify-center"
                data-testid="badge-notification-count"
              >
                {unreadAlerts > 9 ? '9+' : unreadAlerts}
              </Badge>
            )}
          </Button>
          
          {/* User Profile */}
          <div className="flex items-center space-x-3 border-l border-border pl-4">
            <div className="text-right">
              <p className="text-sm font-medium text-foreground" data-testid="text-user-name">
                {user && user.firstName && user.lastName ? `${user.firstName} ${user.lastName}` : user?.email || 'User'}
              </p>
              <p className="text-xs text-muted-foreground capitalize" data-testid="text-user-role">
                {user?.role?.replace('_', ' ') || 'pharmacy'}
              </p>
            </div>
            <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
              {user && user.profileImageUrl ? (
                <img 
                  src={user.profileImageUrl} 
                  alt="Profile" 
                  className="w-10 h-10 rounded-full object-cover"
                  data-testid="img-user-avatar"
                />
              ) : (
                <User className="text-primary-foreground" size={20} data-testid="icon-user-default" />
              )}
            </div>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={handleLogout}
              data-testid="button-logout"
            >
              Logout
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
