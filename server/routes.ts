import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { 
  insertMedicineSchema, 
  insertMedicineBatchSchema, 
  insertInventorySchema,
  insertTransactionSchema,
  insertShipmentSchema,
  insertStockAlertSchema 
} from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      console.log("DEBUG: Getting user with ID:", userId);
      const user = await storage.getUser(userId);
      console.log("DEBUG: User from database:", JSON.stringify(user, null, 2));
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Medicine routes
  app.get("/api/medicines", isAuthenticated, async (req, res) => {
    try {
      const medicines = await storage.getMedicines();
      res.json(medicines);
    } catch (error) {
      console.error("Error fetching medicines:", error);
      res.status(500).json({ message: "Failed to fetch medicines" });
    }
  });

  app.post("/api/medicines", isAuthenticated, async (req, res) => {
    try {
      const medicineData = insertMedicineSchema.parse(req.body);
      const medicine = await storage.createMedicine(medicineData);
      res.json(medicine);
    } catch (error) {
      console.error("Error creating medicine:", error);
      res.status(400).json({ message: "Invalid medicine data" });
    }
  });

  // Medicine batch routes
  app.get("/api/medicine-batches", isAuthenticated, async (req, res) => {
    try {
      const batches = await storage.getMedicineBatches();
      res.json(batches);
    } catch (error) {
      console.error("Error fetching medicine batches:", error);
      res.status(500).json({ message: "Failed to fetch medicine batches" });
    }
  });

  app.post("/api/medicine-batches", isAuthenticated, async (req: any, res) => {
    try {
      const batchData = insertMedicineBatchSchema.parse({
        ...req.body,
        supplierId: req.user.claims.sub,
      });
      const batch = await storage.createMedicineBatch(batchData);
      res.json(batch);
    } catch (error) {
      console.error("Error creating medicine batch:", error);
      res.status(400).json({ message: "Invalid batch data" });
    }
  });

  // Inventory routes
  app.get("/api/inventory", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const inventory = await storage.getInventoryByOwner(userId);
      res.json(inventory);
    } catch (error) {
      console.error("Error fetching inventory:", error);
      res.status(500).json({ message: "Failed to fetch inventory" });
    }
  });

  app.get("/api/inventory/all", isAuthenticated, async (req, res) => {
    try {
      const inventory = await storage.getInventory();
      res.json(inventory);
    } catch (error) {
      console.error("Error fetching all inventory:", error);
      res.status(500).json({ message: "Failed to fetch inventory" });
    }
  });

  app.post("/api/inventory", isAuthenticated, async (req: any, res) => {
    try {
      const inventoryData = insertInventorySchema.parse({
        ...req.body,
        ownerId: req.user.claims.sub,
      });
      const inventory = await storage.createInventoryRecord(inventoryData);
      res.json(inventory);
    } catch (error) {
      console.error("Error creating inventory record:", error);
      res.status(400).json({ message: "Invalid inventory data" });
    }
  });

  // Add complete medicine stock (medicine + batch + inventory)
  app.post("/api/inventory/add-stock", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const {
        medicineName,
        manufacturer,
        dosage,
        batchNumber,
        quantity,
        unitCost,
        expiryDate,
        location
      } = req.body;

      // Create or find medicine
      let medicine = await storage.getMedicines().then(medicines => 
        medicines.find(m => m.name === medicineName && m.manufacturer === manufacturer)
      );
      
      if (!medicine) {
        medicine = await storage.createMedicine({
          name: medicineName,
          manufacturer,
          dosage: dosage || null,
        });
      }

      // Create medicine batch
      const batch = await storage.createMedicineBatch({
        batchNumber,
        medicineId: medicine.id,
        expiryDate: new Date(expiryDate),
        quantity: parseInt(quantity),
        unitCost: parseFloat(unitCost),
        supplierId: userId,
      });

      // Create inventory record
      const inventory = await storage.createInventoryRecord({
        batchId: batch.id,
        ownerId: userId,
        currentQuantity: parseInt(quantity),
        location: location || null,
      });

      res.json({ medicine, batch, inventory });
    } catch (error) {
      console.error("Error adding stock:", error);
      res.status(400).json({ message: "Failed to add stock", error: error.message });
    }
  });

  app.put("/api/inventory/:batchId/quantity", isAuthenticated, async (req: any, res) => {
    try {
      const { batchId } = req.params;
      const { quantity } = req.body;
      const userId = req.user.claims.sub;
      
      await storage.updateInventoryQuantity(batchId, userId, quantity);
      res.json({ message: "Inventory updated successfully" });
    } catch (error) {
      console.error("Error updating inventory:", error);
      res.status(500).json({ message: "Failed to update inventory" });
    }
  });

  // Transaction routes
  app.get("/api/transactions", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const transactions = await storage.getTransactionsByUser(userId);
      res.json(transactions);
    } catch (error) {
      console.error("Error fetching transactions:", error);
      res.status(500).json({ message: "Failed to fetch transactions" });
    }
  });

  app.get("/api/transactions/all", isAuthenticated, async (req, res) => {
    try {
      const transactions = await storage.getTransactions();
      res.json(transactions);
    } catch (error) {
      console.error("Error fetching all transactions:", error);
      res.status(500).json({ message: "Failed to fetch transactions" });
    }
  });

  app.post("/api/transactions", isAuthenticated, async (req: any, res) => {
    try {
      const transactionData = insertTransactionSchema.parse(req.body);
      const transaction = await storage.createTransaction(transactionData);
      res.json(transaction);
    } catch (error) {
      console.error("Error creating transaction:", error);
      res.status(400).json({ message: "Invalid transaction data" });
    }
  });

  // Shipment routes
  app.get("/api/shipments", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const shipments = await storage.getShipmentsByUser(userId);
      res.json(shipments);
    } catch (error) {
      console.error("Error fetching shipments:", error);
      res.status(500).json({ message: "Failed to fetch shipments" });
    }
  });

  app.get("/api/shipments/all", isAuthenticated, async (req, res) => {
    try {
      const shipments = await storage.getShipments();
      res.json(shipments);
    } catch (error) {
      console.error("Error fetching all shipments:", error);
      res.status(500).json({ message: "Failed to fetch shipments" });
    }
  });

  app.post("/api/shipments", isAuthenticated, async (req: any, res) => {
    try {
      const shipmentData = insertShipmentSchema.parse(req.body);
      const shipment = await storage.createShipment(shipmentData);
      res.json(shipment);
    } catch (error) {
      console.error("Error creating shipment:", error);
      res.status(400).json({ message: "Invalid shipment data" });
    }
  });

  app.put("/api/shipments/:id/status", isAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      const { status } = req.body;
      await storage.updateShipmentStatus(id, status);
      res.json({ message: "Shipment status updated successfully" });
    } catch (error) {
      console.error("Error updating shipment status:", error);
      res.status(500).json({ message: "Failed to update shipment status" });
    }
  });

  // Stock alert routes
  app.get("/api/stock-alerts", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const alerts = await storage.getStockAlerts(userId);
      res.json(alerts);
    } catch (error) {
      console.error("Error fetching stock alerts:", error);
      res.status(500).json({ message: "Failed to fetch stock alerts" });
    }
  });

  app.post("/api/stock-alerts", isAuthenticated, async (req: any, res) => {
    try {
      const alertData = insertStockAlertSchema.parse({
        ...req.body,
        userId: req.user.claims.sub,
      });
      const alert = await storage.createStockAlert(alertData);
      res.json(alert);
    } catch (error) {
      console.error("Error creating stock alert:", error);
      res.status(400).json({ message: "Invalid alert data" });
    }
  });

  app.put("/api/stock-alerts/:id/read", isAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      await storage.markAlertAsRead(id);
      res.json({ message: "Alert marked as read" });
    } catch (error) {
      console.error("Error marking alert as read:", error);
      res.status(500).json({ message: "Failed to mark alert as read" });
    }
  });

  // Dashboard statistics
  app.get("/api/dashboard/stats", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const stats = await storage.getDashboardStats(userId);
      res.json(stats);
    } catch (error) {
      console.error("Error fetching dashboard stats:", error);
      res.status(500).json({ message: "Failed to fetch dashboard statistics" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
