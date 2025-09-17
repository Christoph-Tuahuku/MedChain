import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PillBottle, Truck, Eye, Shield, CheckCircle, BarChart3 } from "lucide-react";

export default function Landing() {
  const handleLogin = () => {
    window.location.href = "/api/login";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      {/* Header */}
      <header className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm border-b border-gray-200 dark:border-gray-700 sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
              <PillBottle className="text-primary-foreground" size={24} />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground">MedChain</h1>
              <p className="text-sm text-muted-foreground">Supply Chain Management</p>
            </div>
          </div>
          
          <Button onClick={handleLogin} data-testid="button-login">
            Sign In
          </Button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-6 py-16 text-center">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-5xl font-bold text-foreground mb-6">
            Transforming Medicine Supply Chain in
            <span className="text-primary block mt-2">Namibia</span>
          </h2>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Digitizing the entire supply chain from supplier to patient with real-time tracking, 
            transparency, and reduced costs for better healthcare access.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" onClick={handleLogin} className="text-lg px-8 py-3" data-testid="button-get-started">
              Get Started
            </Button>
            <Button size="lg" variant="outline" className="text-lg px-8 py-3" data-testid="button-learn-more">
              Learn More
            </Button>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="container mx-auto px-6 py-16">
        <div className="text-center mb-12">
          <h3 className="text-3xl font-bold text-foreground mb-4">Key Features</h3>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Comprehensive tools to manage medicine supply chains with transparency and efficiency
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center mb-4">
                <Truck className="text-blue-600 dark:text-blue-400" size={24} />
              </div>
              <CardTitle>End-to-End Tracking</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Monitor medicine flow from supplier through distributor to pharmacy/hospital with real-time updates.
              </p>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="w-12 h-12 bg-green-100 dark:bg-green-900/20 rounded-lg flex items-center justify-center mb-4">
                <BarChart3 className="text-green-600 dark:text-green-400" size={24} />
              </div>
              <CardTitle>Real-Time Stock Management</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Automatic stock updates and low-stock alerts to prevent medicine shortages.
              </p>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/20 rounded-lg flex items-center justify-center mb-4">
                <Eye className="text-purple-600 dark:text-purple-400" size={24} />
              </div>
              <CardTitle>Price Transparency</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Clear visibility into price markup at each supply chain stage for accountability.
              </p>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="w-12 h-12 bg-orange-100 dark:bg-orange-900/20 rounded-lg flex items-center justify-center mb-4">
                <Shield className="text-orange-600 dark:text-orange-400" size={24} />
              </div>
              <CardTitle>Batch Tracking & QR Codes</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Comprehensive batch verification with QR codes for authenticity and traceability.
              </p>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="w-12 h-12 bg-red-100 dark:bg-red-900/20 rounded-lg flex items-center justify-center mb-4">
                <CheckCircle className="text-red-600 dark:text-red-400" size={24} />
              </div>
              <CardTitle>Expiry Alerts</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Automated notifications when medicines approach expiry to prevent waste.
              </p>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="w-12 h-12 bg-teal-100 dark:bg-teal-900/20 rounded-lg flex items-center justify-center mb-4">
                <PillBottle className="text-teal-600 dark:text-teal-400" size={24} />
              </div>
              <CardTitle>Multi-Role Access</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Role-based access for Suppliers, Distributors, Pharmacies, Hospitals, and Government.
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Impact Section */}
      <section className="bg-primary/5 dark:bg-primary/10 py-16">
        <div className="container mx-auto px-6">
          <div className="text-center mb-12">
            <h3 className="text-3xl font-bold text-foreground mb-4">Impact on Healthcare</h3>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Transforming Namibia's healthcare supply chain for better patient outcomes
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-primary mb-2">45%</div>
              <p className="text-muted-foreground">Cost Reduction</p>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-primary mb-2">85%</div>
              <p className="text-muted-foreground">Fewer Shortages</p>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-primary mb-2">60%</div>
              <p className="text-muted-foreground">Faster Delivery</p>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-primary mb-2">90%</div>
              <p className="text-muted-foreground">Waste Reduction</p>
            </div>
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="container mx-auto px-6 py-16 text-center">
        <div className="max-w-2xl mx-auto">
          <h3 className="text-3xl font-bold text-foreground mb-4">
            Ready to Transform Your Supply Chain?
          </h3>
          <p className="text-muted-foreground mb-8">
            Join healthcare providers across Namibia who are already benefiting from transparent, 
            efficient medicine supply chain management.
          </p>
          <Button size="lg" onClick={handleLogin} className="text-lg px-8 py-3" data-testid="button-start-now">
            Start Now
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-card border-t border-border py-8">
        <div className="container mx-auto px-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <PillBottle className="text-primary-foreground" size={16} />
              </div>
              <div>
                <p className="font-semibold text-foreground">MedChain</p>
                <p className="text-xs text-muted-foreground">Supply Chain Management</p>
              </div>
            </div>
            <p className="text-sm text-muted-foreground">
              © 2024 MedChain. Improving healthcare access in Namibia.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
