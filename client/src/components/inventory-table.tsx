import { useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { 
  PillBottle, 
  QrCode, 
  Eye, 
  Edit, 
  Plus, 
  Download,
  ChevronLeft,
  ChevronRight
} from "lucide-react";

// Form schema for adding stock
const addStockSchema = z.object({
  medicineName: z.string().min(1, "Medicine name is required"),
  manufacturer: z.string().min(1, "Manufacturer is required"),
  dosage: z.string().optional(),
  batchNumber: z.string().min(1, "Batch number is required"),
  quantity: z.string().min(1, "Quantity is required").refine(val => !isNaN(Number(val)) && Number(val) > 0, "Quantity must be a positive number"),
  unitCost: z.string().min(1, "Unit cost is required").refine(val => !isNaN(Number(val)) && Number(val) > 0, "Unit cost must be a positive number"),
  expiryDate: z.string().min(1, "Expiry date is required"),
  location: z.string().optional(),
});

type AddStockForm = z.infer<typeof addStockSchema>;

interface InventoryTableProps {
  showPagination?: boolean;
  limit?: number;
}

export default function InventoryTable({ showPagination = true, limit }: InventoryTableProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [currentPage, setCurrentPage] = useState(1);
  const [isAddStockOpen, setIsAddStockOpen] = useState(false);
  const itemsPerPage = limit || 10;

  const form = useForm<AddStockForm>({
    resolver: zodResolver(addStockSchema),
    defaultValues: {
      medicineName: "",
      manufacturer: "",
      dosage: "",
      batchNumber: "",
      quantity: "",
      unitCost: "",
      expiryDate: "",
      location: "",
    },
  });

  const { data: inventory, isLoading, error } = useQuery({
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

  const addStockMutation = useMutation({
    mutationFn: async (data: AddStockForm) => {
      await apiRequest("POST", "/api/inventory/add-stock", data);
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Stock added successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/inventory"] });
      form.reset();
      setIsAddStockOpen(false);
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
      toast({
        title: "Error",
        description: "Failed to add stock",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: AddStockForm) => {
    addStockMutation.mutate(data);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'in_stock':
        return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400';
      case 'low_stock':
        return 'bg-amber-100 text-amber-800 dark:bg-amber-900/20 dark:text-amber-400';
      case 'out_of_stock':
        return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400';
      case 'expired':
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
    }
  };

  const getStockPercentage = (current: number, total: number = 1000) => {
    return Math.round((current / total) * 100);
  };

  const getStockBarColor = (percentage: number) => {
    if (percentage === 0) return 'bg-red-500';
    if (percentage < 20) return 'bg-red-500';
    if (percentage < 50) return 'bg-amber-500';
    return 'bg-green-500';
  };

  const getDaysToExpiry = (expiryDate: string) => {
    const expiry = new Date(expiryDate);
    const now = new Date();
    const diffTime = expiry.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) return { text: 'Expired', color: 'text-red-600' };
    if (diffDays < 7) return { text: `${diffDays} days left`, color: 'text-red-600' };
    if (diffDays < 30) return { text: `${diffDays} days left`, color: 'text-amber-600' };
    if (diffDays < 90) return { text: `${Math.ceil(diffDays / 30)} months left`, color: 'text-green-600' };
    return { text: `${Math.ceil(diffDays / 30)} months left`, color: 'text-green-600' };
  };

  if (isLoading) {
    return (
      <Card data-testid="inventory-table-loading">
        <CardHeader>
          <div className="flex items-center justify-between">
            <Skeleton className="h-6 w-48" />
            <div className="flex space-x-3">
              <Skeleton className="h-10 w-32" />
              <Skeleton className="h-10 w-24" />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[...Array(limit || 3)].map((_, i) => (
              <div key={i} className="flex items-center space-x-4 p-4 border rounded-lg">
                <Skeleton className="w-10 h-10 rounded-lg" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-3 w-24" />
                </div>
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-6 w-16" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  const inventoryData = Array.isArray(inventory) ? inventory : [];
  const displayData = limit ? inventoryData.slice(0, limit) : inventoryData;
  const paginatedData = showPagination 
    ? inventoryData.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)
    : displayData;
  
  const totalPages = Math.ceil(inventoryData.length / itemsPerPage);

  return (
    <Card data-testid="inventory-table">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>
            {limit ? "Inventory Overview" : "Inventory Management"}
          </CardTitle>
          <div className="flex items-center space-x-3">
            <Dialog open={isAddStockOpen} onOpenChange={setIsAddStockOpen}>
              <DialogTrigger asChild>
                <Button data-testid="button-add-stock">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Stock
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[600px]">
                <DialogHeader>
                  <DialogTitle>Add New Medicine Stock</DialogTitle>
                </DialogHeader>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="medicineName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Medicine Name</FormLabel>
                            <FormControl>
                              <Input placeholder="e.g., Paracetamol 500mg" {...field} data-testid="input-medicine-name" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="manufacturer"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Manufacturer</FormLabel>
                            <FormControl>
                              <Input placeholder="e.g., Namibia Pharma Ltd" {...field} data-testid="input-manufacturer" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="dosage"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Dosage (Optional)</FormLabel>
                            <FormControl>
                              <Input placeholder="e.g., 500mg" {...field} data-testid="input-dosage" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="batchNumber"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Batch Number</FormLabel>
                            <FormControl>
                              <Input placeholder="e.g., PAR001" {...field} data-testid="input-batch-number" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="quantity"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Quantity</FormLabel>
                            <FormControl>
                              <Input type="number" placeholder="e.g., 1000" {...field} data-testid="input-quantity" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="unitCost"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Unit Cost (N$)</FormLabel>
                            <FormControl>
                              <Input type="number" step="0.01" placeholder="e.g., 5.50" {...field} data-testid="input-unit-cost" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="expiryDate"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Expiry Date</FormLabel>
                            <FormControl>
                              <Input type="date" {...field} data-testid="input-expiry-date" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="location"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Storage Location (Optional)</FormLabel>
                            <FormControl>
                              <Input placeholder="e.g., Warehouse A, Shelf 1" {...field} data-testid="input-location" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    <div className="flex justify-end space-x-2">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setIsAddStockOpen(false)}
                        data-testid="button-cancel"
                      >
                        Cancel
                      </Button>
                      <Button
                        type="submit"
                        disabled={addStockMutation.isPending}
                        data-testid="button-submit-medicine"
                      >
                        {addStockMutation.isPending ? "Adding..." : "Add Stock"}
                      </Button>
                    </div>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
            <Button variant="outline" data-testid="button-export">
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>
          </div>
        </div>
      </CardHeader>
      
      <CardContent>
        {paginatedData.length === 0 ? (
          <div className="text-center py-8">
            <PillBottle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-foreground mb-2">No Inventory Found</h3>
            <p className="text-muted-foreground">No inventory records available yet.</p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="text-left px-6 py-4 text-sm font-medium text-muted-foreground">
                      Medicine
                    </th>
                    <th className="text-left px-6 py-4 text-sm font-medium text-muted-foreground">
                      Batch ID
                    </th>
                    <th className="text-left px-6 py-4 text-sm font-medium text-muted-foreground">
                      Stock Level
                    </th>
                    <th className="text-left px-6 py-4 text-sm font-medium text-muted-foreground">
                      Expiry Date
                    </th>
                    <th className="text-left px-6 py-4 text-sm font-medium text-muted-foreground">
                      Location
                    </th>
                    <th className="text-left px-6 py-4 text-sm font-medium text-muted-foreground">
                      Status
                    </th>
                    <th className="text-center px-6 py-4 text-sm font-medium text-muted-foreground">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {paginatedData.map((item: any) => {
                    const stockPercentage = getStockPercentage(item.currentQuantity);
                    const expiryInfo = getDaysToExpiry(item.batch?.expiryDate);
                    
                    return (
                      <tr 
                        key={item.id} 
                        className="hover:bg-muted/50 transition-colors"
                        data-testid={`inventory-row-${item.id}`}
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                              <PillBottle className="text-primary" size={20} />
                            </div>
                            <div>
                              <p className="text-sm font-medium text-foreground" data-testid={`medicine-name-${item.id}`}>
                                {item.batch?.medicine?.name || 'Unknown Medicine'}
                              </p>
                              <p className="text-xs text-muted-foreground" data-testid={`manufacturer-${item.id}`}>
                                {item.batch?.medicine?.manufacturer || 'Unknown Manufacturer'}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center space-x-2">
                            <span className="text-sm font-mono text-foreground" data-testid={`batch-id-${item.id}`}>
                              {item.batch?.batchNumber || 'N/A'}
                            </span>
                            <Button variant="ghost" size="sm" data-testid={`button-qr-${item.id}`}>
                              <QrCode className="h-4 w-4 text-primary" />
                            </Button>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center space-x-3">
                            <div className="flex-1">
                              <div className="flex items-center justify-between mb-1">
                                <span className="text-sm font-medium text-foreground" data-testid={`current-stock-${item.id}`}>
                                  {item.currentQuantity}
                                </span>
                                <span className="text-xs text-muted-foreground">
                                  / {item.batch?.quantity || 1000}
                                </span>
                              </div>
                              <div className="w-full bg-muted rounded-full h-2">
                                <div 
                                  className={`h-2 rounded-full ${getStockBarColor(stockPercentage)}`}
                                  style={{ width: `${Math.max(stockPercentage, 2)}%` }}
                                  data-testid={`stock-progress-${item.id}`}
                                />
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-sm text-foreground" data-testid={`expiry-date-${item.id}`}>
                            {item.batch?.expiryDate ? new Date(item.batch.expiryDate).toLocaleDateString() : 'N/A'}
                          </span>
                          <p className={`text-xs ${expiryInfo.color}`} data-testid={`days-to-expiry-${item.id}`}>
                            {expiryInfo.text}
                          </p>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-sm text-foreground" data-testid={`location-${item.id}`}>
                            {item.location || 'Warehouse'}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <Badge 
                            className={getStatusColor(item.status)}
                            data-testid={`status-${item.id}`}
                          >
                            {item.status?.replace('_', ' ') || 'Unknown'}
                          </Badge>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <div className="flex items-center justify-center space-x-2">
                            <Button 
                              variant="ghost" 
                              size="sm"
                              data-testid={`button-view-${item.id}`}
                            >
                              <Eye className="h-4 w-4 text-primary" />
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="sm"
                              data-testid={`button-edit-${item.id}`}
                            >
                              <Edit className="h-4 w-4 text-muted-foreground" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {showPagination && totalPages > 1 && (
              <div className="px-6 py-4 border-t border-border">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-muted-foreground">
                    Showing <span className="font-medium">{(currentPage - 1) * itemsPerPage + 1}</span> to{' '}
                    <span className="font-medium">
                      {Math.min(currentPage * itemsPerPage, inventoryData.length)}
                    </span> of{' '}
                    <span className="font-medium" data-testid="total-inventory-count">
                      {inventoryData.length}
                    </span> results
                  </p>
                  <div className="flex items-center space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(currentPage - 1)}
                      disabled={currentPage === 1}
                      data-testid="button-prev-page"
                    >
                      <ChevronLeft className="h-4 w-4 mr-1" />
                      Previous
                    </Button>
                    
                    {[...Array(Math.min(totalPages, 5))].map((_, i) => {
                      const pageNum = i + 1;
                      return (
                        <Button
                          key={pageNum}
                          variant={currentPage === pageNum ? "default" : "outline"}
                          size="sm"
                          onClick={() => setCurrentPage(pageNum)}
                          data-testid={`button-page-${pageNum}`}
                        >
                          {pageNum}
                        </Button>
                      );
                    })}
                    
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(currentPage + 1)}
                      disabled={currentPage === totalPages}
                      data-testid="button-next-page"
                    >
                      Next
                      <ChevronRight className="h-4 w-4 ml-1" />
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
