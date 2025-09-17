import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";
import { isUnauthorizedError } from "@/lib/authUtils";
import Header from "@/components/header";
import Sidebar from "@/components/sidebar";
import PriceTransparency from "@/components/price-transparency";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Eye, DollarSign, TrendingUp, TrendingDown } from "lucide-react";

export default function Transparency() {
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

  const { data: transactions, isLoading: transactionsLoading, error } = useQuery({
    queryKey: ["/api/transactions/all"],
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

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="flex">
        <Sidebar activeSection="supply-chain" />
        <main className="flex-1 p-6 space-y-6" data-testid="main-transparency">
          <div className="mb-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-foreground">Price Transparency</h1>
                <p className="text-muted-foreground">Track price changes and markups across the supply chain</p>
              </div>
              <Select defaultValue="all">
                <SelectTrigger className="w-48" data-testid="select-medicine-filter">
                  <SelectValue placeholder="Filter by medicine" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Medicines</SelectItem>
                  <SelectItem value="paracetamol">Paracetamol 500mg</SelectItem>
                  <SelectItem value="amoxicillin">Amoxicillin 250mg</SelectItem>
                  <SelectItem value="ibuprofen">Ibuprofen 400mg</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Overview Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Average Markup</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-foreground">18.5%</div>
                <p className="text-xs text-muted-foreground">Across all supply chain stages</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Cost Savings</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">N$ 45,892</div>
                <p className="text-xs text-muted-foreground">Compared to traditional supply</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Transparency Score</CardTitle>
                <Eye className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-primary">94%</div>
                <p className="text-xs text-muted-foreground">Supply chain visibility</p>
              </CardContent>
            </Card>
          </div>

          {/* Price Transparency Component */}
          <PriceTransparency />

          {/* Recent Transactions */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Price Transactions</CardTitle>
            </CardHeader>
            <CardContent>
              {transactionsLoading ? (
                <div className="flex items-center justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                </div>
              ) : !Array.isArray(transactions) || transactions.length === 0 ? (
                <div className="text-center py-8">
                  <DollarSign className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-foreground mb-2">No Transactions Found</h3>
                  <p className="text-muted-foreground">No price transactions available yet.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {Array.isArray(transactions) && transactions.slice(0, 10).map((transaction: any) => (
                    <div key={transaction.id} className="flex items-center justify-between p-4 bg-muted/50 rounded-lg" data-testid={`transaction-${transaction.id}`}>
                      <div className="flex items-center space-x-4">
                        <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                          <DollarSign className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <p className="font-medium text-foreground" data-testid={`transaction-medicine-${transaction.id}`}>
                            {transaction.batch?.medicine?.name}
                          </p>
                          <p className="text-sm text-muted-foreground" data-testid={`transaction-route-${transaction.id}`}>
                            {transaction.sender?.organizationName || `${transaction.sender?.firstName} ${transaction.sender?.lastName}`}
                            {' → '}
                            {transaction.receiver?.organizationName || `${transaction.receiver?.firstName} ${transaction.receiver?.lastName}`}
                          </p>
                        </div>
                      </div>
                      
                      <div className="text-right">
                        <div className="flex items-center space-x-2">
                          <span className="text-lg font-bold text-foreground" data-testid={`transaction-price-${transaction.id}`}>
                            N$ {Number(transaction.unitPrice).toFixed(2)}
                          </span>
                          {transaction.markup && (
                            <Badge variant={Number(transaction.markup) > 20 ? "destructive" : "secondary"}>
                              {transaction.markup > 0 && '+'}
                              {Number(transaction.markup).toFixed(1)}%
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground" data-testid={`transaction-date-${transaction.id}`}>
                          {new Date(transaction.transactionDate).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </main>
      </div>
    </div>
  );
}
