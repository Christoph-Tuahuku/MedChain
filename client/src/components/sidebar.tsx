import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { 
  LayoutDashboard, 
  BarChart3, 
  Package, 
  QrCode, 
  Clock, 
  Truck, 
  Eye, 
  Handshake, 
  ShoppingCart, 
  FileText,
  ChartBar,
  DollarSign
} from "lucide-react";

interface SidebarProps {
  activeSection?: string;
}

export default function Sidebar({ activeSection = "dashboard" }: SidebarProps) {
  const [location] = useLocation();

  const navigationItems = [
    {
      section: "Overview",
      items: [
        { 
          id: "dashboard", 
          label: "Dashboard", 
          href: "/", 
          icon: LayoutDashboard,
          active: location === "/" 
        },
        { 
          id: "analytics", 
          label: "Analytics", 
          href: "/analytics", 
          icon: BarChart3,
          active: location === "/analytics" 
        },
      ],
    },
    {
      section: "Inventory",
      items: [
        { 
          id: "inventory", 
          label: "Stock Levels", 
          href: "/inventory", 
          icon: Package,
          active: location === "/inventory" 
        },
        { 
          id: "batch-tracking", 
          label: "Batch Tracking", 
          href: "/batch-tracking", 
          icon: QrCode,
          active: location === "/batch-tracking" 
        },
        { 
          id: "expiry-alerts", 
          label: "Expiry Alerts", 
          href: "/expiry-alerts", 
          icon: Clock, 
          badge: "12",
          badgeVariant: "destructive",
          active: location === "/expiry-alerts" 
        },
      ],
    },
    {
      section: "Supply Chain",
      items: [
        { 
          id: "shipments", 
          label: "Shipment Tracking", 
          href: "/shipments", 
          icon: Truck,
          active: location === "/shipments" 
        },
        { 
          id: "transparency", 
          label: "Transparency View", 
          href: "/transparency", 
          icon: Eye,
          active: location === "/transparency" 
        },
        { 
          id: "suppliers", 
          label: "Suppliers", 
          href: "/suppliers", 
          icon: Handshake,
          active: location === "/suppliers" 
        },
      ],
    },
    {
      section: "Orders",
      items: [
        { 
          id: "purchase-orders", 
          label: "Purchase Orders", 
          href: "/purchase-orders", 
          icon: ShoppingCart,
          active: location === "/purchase-orders" 
        },
        { 
          id: "transactions", 
          label: "Transactions", 
          href: "/transactions", 
          icon: FileText,
          active: location === "/transactions" 
        },
      ],
    },
    {
      section: "Reports",
      items: [
        { 
          id: "stock-reports", 
          label: "Stock Reports", 
          href: "/stock-reports", 
          icon: ChartBar,
          active: location === "/stock-reports" 
        },
        { 
          id: "cost-analysis", 
          label: "Cost Analysis", 
          href: "/cost-analysis", 
          icon: DollarSign,
          active: location === "/cost-analysis" 
        },
      ],
    },
  ];

  return (
    <aside className="w-64 bg-card border-r border-border" data-testid="sidebar">
      <nav className="p-6">
        <div className="space-y-6">
          {navigationItems.map((section) => (
            <div key={section.section}>
              <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">
                {section.section}
              </h3>
              <ul className="space-y-1">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <li key={item.id}>
                      <Link href={item.href}>
                        <a
                          className={cn(
                            "flex items-center justify-between space-x-3 px-3 py-2 text-sm font-medium rounded-lg transition-colors",
                            item.active
                              ? "bg-accent text-accent-foreground"
                              : "text-muted-foreground hover:text-foreground hover:bg-accent"
                          )}
                          data-testid={`link-${item.id}`}
                        >
                          <div className="flex items-center space-x-3">
                            <Icon className="w-4 h-4" />
                            <span>{item.label}</span>
                          </div>
                          {item.badge && (
                            <span 
                              className={cn(
                                "text-xs px-2 py-1 rounded-full",
                                item.badgeVariant === "destructive" 
                                  ? "bg-destructive text-destructive-foreground" 
                                  : "bg-accent text-accent-foreground"
                              )}
                              data-testid={`badge-${item.id}`}
                            >
                              {item.badge}
                            </span>
                          )}
                        </a>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </nav>
    </aside>
  );
}
