import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Factory, Truck, Store, ArrowDown, CheckCircle } from "lucide-react";

interface PriceStage {
  name: string;
  organization: string;
  price: number;
  icon: typeof Factory;
  color: string;
  bgColor: string;
}

interface MedicinePricing {
  medicine: string;
  stages: PriceStage[];
  traditionalPrice: number;
  savings: number;
}

export default function PriceTransparency() {
  const [selectedMedicine, setSelectedMedicine] = useState("paracetamol");

  const pricingData: Record<string, MedicinePricing> = {
    paracetamol: {
      medicine: "Paracetamol 500mg",
      stages: [
        {
          name: "Supplier Price",
          organization: "PharmaCorp Ltd.",
          price: 2.50,
          icon: Factory,
          color: "text-green-900",
          bgColor: "bg-green-50 border-green-200",
        },
        {
          name: "Distributor Price", 
          organization: "MedDistrib Namibia",
          price: 2.88,
          icon: Truck,
          color: "text-blue-900",
          bgColor: "bg-blue-50 border-blue-200",
        },
        {
          name: "Retail Price",
          organization: "Patient pays",
          price: 3.60,
          icon: Store,
          color: "text-primary",
          bgColor: "bg-primary/10 border-primary/20",
        },
      ],
      traditionalPrice: 6.45,
      savings: 44,
    },
    amoxicillin: {
      medicine: "Amoxicillin 250mg",
      stages: [
        {
          name: "Supplier Price",
          organization: "Global Pharma",
          price: 4.20,
          icon: Factory,
          color: "text-green-900",
          bgColor: "bg-green-50 border-green-200",
        },
        {
          name: "Distributor Price",
          organization: "MedDistrib Namibia", 
          price: 4.95,
          icon: Truck,
          color: "text-blue-900",
          bgColor: "bg-blue-50 border-blue-200",
        },
        {
          name: "Retail Price",
          organization: "Patient pays",
          price: 6.19,
          icon: Store,
          color: "text-primary",
          bgColor: "bg-primary/10 border-primary/20",
        },
      ],
      traditionalPrice: 11.50,
      savings: 46,
    },
    ibuprofen: {
      medicine: "Ibuprofen 400mg",
      stages: [
        {
          name: "Supplier Price",
          organization: "MedCore Namibia",
          price: 3.80,
          icon: Factory,
          color: "text-green-900",
          bgColor: "bg-green-50 border-green-200",
        },
        {
          name: "Distributor Price",
          organization: "MedDistrib Namibia",
          price: 4.37,
          icon: Truck,
          color: "text-blue-900", 
          bgColor: "bg-blue-50 border-blue-200",
        },
        {
          name: "Retail Price",
          organization: "Patient pays",
          price: 5.46,
          icon: Store,
          color: "text-primary",
          bgColor: "bg-primary/10 border-primary/20",
        },
      ],
      traditionalPrice: 9.85,
      savings: 45,
    },
  };

  const currentData = pricingData[selectedMedicine];

  const calculateMarkup = (currentPrice: number, previousPrice: number) => {
    return Math.round(((currentPrice - previousPrice) / previousPrice) * 100);
  };

  return (
    <Card data-testid="price-transparency">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Price Transparency</CardTitle>
          <Select value={selectedMedicine} onValueChange={setSelectedMedicine}>
            <SelectTrigger className="w-48" data-testid="select-medicine">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="paracetamol">Paracetamol 500mg</SelectItem>
              <SelectItem value="amoxicillin">Amoxicillin 250mg</SelectItem>
              <SelectItem value="ibuprofen">Ibuprofen 400mg</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {currentData.stages.map((stage, index) => {
            const Icon = stage.icon;
            const isLast = index === currentData.stages.length - 1;
            const previousPrice = index > 0 ? currentData.stages[index - 1].price : 0;
            const markup = index > 0 ? calculateMarkup(stage.price, previousPrice) : 0;
            
            return (
              <div key={stage.name}>
                <div 
                  className={`flex items-center justify-between p-4 ${stage.bgColor} border rounded-lg`}
                  data-testid={`price-stage-${index}`}
                >
                  <div className="flex items-center space-x-3">
                    <div className={`w-8 h-8 ${stage.color.includes('primary') ? 'bg-primary' : stage.color.includes('green') ? 'bg-green-600' : 'bg-blue-600'} rounded-full flex items-center justify-center`}>
                      <Icon className="text-white" size={16} />
                    </div>
                    <div>
                      <p className={`text-sm font-medium ${stage.color}`}>{stage.name}</p>
                      <p className={`text-xs ${stage.color.replace('900', '700')}`}>{stage.organization}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`${isLast ? 'text-xl' : 'text-lg'} font-bold ${stage.color}`} data-testid={`price-value-${index}`}>
                      N$ {stage.price.toFixed(2)}
                    </p>
                    <p className="text-xs text-muted-foreground">per unit</p>
                  </div>
                </div>
                
                {!isLast && (
                  <div className="flex items-center justify-center my-2">
                    <div className="flex items-center space-x-2 text-amber-600">
                      <ArrowDown size={16} />
                      <span className="text-sm font-medium" data-testid={`markup-${index}`}>
                        +{markup}% markup
                      </span>
                      <ArrowDown size={16} />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
          
          {/* Savings Indicator */}
          <div className="mt-4 p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
            <p className="text-sm text-green-800 dark:text-green-400 text-center" data-testid="savings-indicator">
              <CheckCircle className="inline-block h-4 w-4 mr-2" />
              <strong>{currentData.savings}% savings</strong> vs traditional supply chain (N$ {currentData.traditionalPrice.toFixed(2)})
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
