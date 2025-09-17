import {
  users,
  medicines,
  medicineBatches,
  inventory,
  transactions,
  shipments,
  shipmentItems,
  stockAlerts,
  type User,
  type UpsertUser,
  type Medicine,
  type InsertMedicine,
  type MedicineBatch,
  type InsertMedicineBatch,
  type Inventory,
  type InsertInventory,
  type Transaction,
  type InsertTransaction,
  type Shipment,
  type InsertShipment,
  type ShipmentItem,
  type InsertShipmentItem,
  type StockAlert,
  type InsertStockAlert,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, lt, lte, sql, count, sum } from "drizzle-orm";

export interface IStorage {
  // User operations (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Medicine operations
  getMedicines(): Promise<Medicine[]>;
  getMedicine(id: string): Promise<Medicine | undefined>;
  createMedicine(medicine: InsertMedicine): Promise<Medicine>;
  
  // Medicine batch operations
  getMedicineBatches(): Promise<(MedicineBatch & { medicine: Medicine; supplier: User })[]>;
  getMedicineBatch(id: string): Promise<(MedicineBatch & { medicine: Medicine; supplier: User }) | undefined>;
  createMedicineBatch(batch: InsertMedicineBatch): Promise<MedicineBatch>;
  
  // Inventory operations
  getInventoryByOwner(ownerId: string): Promise<(Inventory & { batch: MedicineBatch & { medicine: Medicine } })[]>;
  getInventory(): Promise<(Inventory & { batch: MedicineBatch & { medicine: Medicine }; owner: User })[]>;
  updateInventoryQuantity(batchId: string, ownerId: string, quantity: number): Promise<void>;
  createInventoryRecord(inventory: InsertInventory): Promise<Inventory>;
  
  // Transaction operations
  getTransactions(): Promise<(Transaction & { batch: MedicineBatch & { medicine: Medicine }; sender: User; receiver: User })[]>;
  getTransactionsByUser(userId: string): Promise<(Transaction & { batch: MedicineBatch & { medicine: Medicine }; sender: User; receiver: User })[]>;
  createTransaction(transaction: InsertTransaction): Promise<Transaction>;
  
  // Shipment operations
  getShipments(): Promise<(Shipment & { sender: User; recipient: User })[]>;
  getShipmentsByUser(userId: string): Promise<(Shipment & { sender: User; recipient: User })[]>;
  getShipment(id: string): Promise<(Shipment & { sender: User; recipient: User; items: (ShipmentItem & { batch: MedicineBatch & { medicine: Medicine } })[] }) | undefined>;
  createShipment(shipment: InsertShipment): Promise<Shipment>;
  updateShipmentStatus(id: string, status: "pending" | "in_transit" | "delivered" | "delayed" | "cancelled"): Promise<void>;
  
  // Stock alert operations
  getStockAlerts(userId: string): Promise<(StockAlert & { batch: MedicineBatch & { medicine: Medicine } })[]>;
  createStockAlert(alert: InsertStockAlert): Promise<StockAlert>;
  markAlertAsRead(id: string): Promise<void>;
  
  // Dashboard statistics
  getDashboardStats(userId: string): Promise<{
    totalMedicines: number;
    activeShipments: number;
    costSavings: number;
    expiringSoon: number;
  }>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }
  
  // Medicine operations
  async getMedicines(): Promise<Medicine[]> {
    return await db.select().from(medicines).orderBy(desc(medicines.createdAt));
  }
  
  async getMedicine(id: string): Promise<Medicine | undefined> {
    const [medicine] = await db.select().from(medicines).where(eq(medicines.id, id));
    return medicine;
  }
  
  async createMedicine(medicine: InsertMedicine): Promise<Medicine> {
    const [created] = await db.insert(medicines).values(medicine).returning();
    return created;
  }
  
  // Medicine batch operations
  async getMedicineBatches(): Promise<(MedicineBatch & { medicine: Medicine; supplier: User })[]> {
    const results = await db
      .select()
      .from(medicineBatches)
      .leftJoin(medicines, eq(medicineBatches.medicineId, medicines.id))
      .leftJoin(users, eq(medicineBatches.supplierId, users.id))
      .orderBy(desc(medicineBatches.createdAt));
    
    return results.map(result => ({
      ...result.medicine_batches,
      medicine: result.medicines!,
      supplier: result.users!
    }));
  }
  
  async getMedicineBatch(id: string): Promise<(MedicineBatch & { medicine: Medicine; supplier: User }) | undefined> {
    const [result] = await db
      .select()
      .from(medicineBatches)
      .leftJoin(medicines, eq(medicineBatches.medicineId, medicines.id))
      .leftJoin(users, eq(medicineBatches.supplierId, users.id))
      .where(eq(medicineBatches.id, id));
    
    if (!result) return undefined;
    return {
      ...result.medicine_batches,
      medicine: result.medicines!,
      supplier: result.users!
    };
  }
  
  async createMedicineBatch(batch: InsertMedicineBatch): Promise<MedicineBatch> {
    const [created] = await db.insert(medicineBatches).values(batch).returning();
    return created;
  }
  
  // Inventory operations
  async getInventoryByOwner(ownerId: string): Promise<(Inventory & { batch: MedicineBatch & { medicine: Medicine } })[]> {
    const results = await db
      .select()
      .from(inventory)
      .leftJoin(medicineBatches, eq(inventory.batchId, medicineBatches.id))
      .leftJoin(medicines, eq(medicineBatches.medicineId, medicines.id))
      .where(eq(inventory.ownerId, ownerId))
      .orderBy(desc(inventory.lastUpdated));
    
    return results.map(result => ({
      ...result.inventory,
      batch: {
        ...result.medicine_batches!,
        medicine: result.medicines!
      }
    }));
  }
  
  async getInventory(): Promise<(Inventory & { batch: MedicineBatch & { medicine: Medicine }; owner: User })[]> {
    const results = await db
      .select()
      .from(inventory)
      .leftJoin(medicineBatches, eq(inventory.batchId, medicineBatches.id))
      .leftJoin(medicines, eq(medicineBatches.medicineId, medicines.id))
      .leftJoin(users, eq(inventory.ownerId, users.id))
      .orderBy(desc(inventory.lastUpdated));
    
    return results.map(result => ({
      ...result.inventory,
      batch: {
        ...result.medicine_batches!,
        medicine: result.medicines!
      },
      owner: result.users!
    }));
  }
  
  async updateInventoryQuantity(batchId: string, ownerId: string, quantity: number): Promise<void> {
    await db
      .update(inventory)
      .set({ 
        currentQuantity: quantity, 
        lastUpdated: new Date(),
        status: quantity === 0 ? "out_of_stock" : quantity < 50 ? "low_stock" : "in_stock"
      })
      .where(and(eq(inventory.batchId, batchId), eq(inventory.ownerId, ownerId)));
  }
  
  async createInventoryRecord(inventoryRecord: InsertInventory): Promise<Inventory> {
    const [created] = await db.insert(inventory).values(inventoryRecord).returning();
    return created;
  }
  
  // Transaction operations
  async getTransactions(): Promise<(Transaction & { batch: MedicineBatch & { medicine: Medicine }; sender: User; receiver: User })[]> {
    const results = await db
      .select({
        transaction: transactions,
        batch: medicineBatches,
        medicine: medicines,
        sender: sql`sender_user.*`.as('sender'),
        receiver: sql`receiver_user.*`.as('receiver')
      })
      .from(transactions)
      .leftJoin(medicineBatches, eq(transactions.batchId, medicineBatches.id))
      .leftJoin(medicines, eq(medicineBatches.medicineId, medicines.id))
      .leftJoin(sql`users as sender_user`, eq(transactions.fromUserId, sql`sender_user.id`))
      .leftJoin(sql`users as receiver_user`, eq(transactions.toUserId, sql`receiver_user.id`))
      .orderBy(desc(transactions.transactionDate));
    
    return results.map(result => ({
      ...result.transaction,
      batch: {
        ...result.batch!,
        medicine: result.medicine!
      },
      sender: result.sender as User,
      receiver: result.receiver as User
    }));
  }
  
  async getTransactionsByUser(userId: string): Promise<(Transaction & { batch: MedicineBatch & { medicine: Medicine }; sender: User; receiver: User })[]> {
    const results = await db
      .select({
        transaction: transactions,
        batch: medicineBatches,
        medicine: medicines,
        sender: sql`sender_user.*`.as('sender'),
        receiver: sql`receiver_user.*`.as('receiver')
      })
      .from(transactions)
      .leftJoin(medicineBatches, eq(transactions.batchId, medicineBatches.id))
      .leftJoin(medicines, eq(medicineBatches.medicineId, medicines.id))
      .leftJoin(sql`users as sender_user`, eq(transactions.fromUserId, sql`sender_user.id`))
      .leftJoin(sql`users as receiver_user`, eq(transactions.toUserId, sql`receiver_user.id`))
      .where(sql`${transactions.fromUserId} = ${userId} OR ${transactions.toUserId} = ${userId}`)
      .orderBy(desc(transactions.transactionDate));
    
    return results.map(result => ({
      ...result.transaction,
      batch: {
        ...result.batch!,
        medicine: result.medicine!
      },
      sender: result.sender as User,
      receiver: result.receiver as User
    }));
  }
  
  async createTransaction(transaction: InsertTransaction): Promise<Transaction> {
    const [created] = await db.insert(transactions).values(transaction).returning();
    return created;
  }
  
  // Shipment operations
  async getShipments(): Promise<(Shipment & { sender: User; recipient: User })[]> {
    const results = await db
      .select({
        shipment: shipments,
        sender: sql`sender_user.*`.as('sender'),
        recipient: sql`recipient_user.*`.as('recipient')
      })
      .from(shipments)
      .leftJoin(sql`users as sender_user`, eq(shipments.fromUserId, sql`sender_user.id`))
      .leftJoin(sql`users as recipient_user`, eq(shipments.toUserId, sql`recipient_user.id`))
      .orderBy(desc(shipments.createdAt));
    
    return results.map(result => ({
      ...result.shipment,
      sender: result.sender as User,
      recipient: result.recipient as User
    }));
  }
  
  async getShipmentsByUser(userId: string): Promise<(Shipment & { sender: User; recipient: User })[]> {
    const results = await db
      .select({
        shipment: shipments,
        sender: sql`sender_user.*`.as('sender'),
        recipient: sql`recipient_user.*`.as('recipient')
      })
      .from(shipments)
      .leftJoin(sql`users as sender_user`, eq(shipments.fromUserId, sql`sender_user.id`))
      .leftJoin(sql`users as recipient_user`, eq(shipments.toUserId, sql`recipient_user.id`))
      .where(sql`${shipments.fromUserId} = ${userId} OR ${shipments.toUserId} = ${userId}`)
      .orderBy(desc(shipments.createdAt));
    
    return results.map(result => ({
      ...result.shipment,
      sender: result.sender as User,
      recipient: result.recipient as User
    }));
  }
  
  async getShipment(id: string): Promise<(Shipment & { sender: User; recipient: User; items: (ShipmentItem & { batch: MedicineBatch & { medicine: Medicine } })[] }) | undefined> {
    const [shipment] = await db
      .select()
      .from(shipments)
      .leftJoin(users, eq(shipments.fromUserId, users.id))
      .leftJoin(users, eq(shipments.toUserId, users.id))
      .where(eq(shipments.id, id));
    
    if (!shipment) return undefined;
    
    const items = await db
      .select()
      .from(shipmentItems)
      .leftJoin(medicineBatches, eq(shipmentItems.batchId, medicineBatches.id))
      .leftJoin(medicines, eq(medicineBatches.medicineId, medicines.id))
      .where(eq(shipmentItems.shipmentId, id));
    
    return { ...shipment, items };
  }
  
  async createShipment(shipment: InsertShipment): Promise<Shipment> {
    const [created] = await db.insert(shipments).values(shipment).returning();
    return created;
  }
  
  async updateShipmentStatus(id: string, status: "pending" | "in_transit" | "delivered" | "delayed" | "cancelled"): Promise<void> {
    await db
      .update(shipments)
      .set({ status, updatedAt: new Date() })
      .where(eq(shipments.id, id));
  }
  
  // Stock alert operations
  async getStockAlerts(userId: string): Promise<(StockAlert & { batch: MedicineBatch & { medicine: Medicine } })[]> {
    const results = await db
      .select()
      .from(stockAlerts)
      .leftJoin(medicineBatches, eq(stockAlerts.batchId, medicineBatches.id))
      .leftJoin(medicines, eq(medicineBatches.medicineId, medicines.id))
      .where(eq(stockAlerts.userId, userId))
      .orderBy(desc(stockAlerts.createdAt));
    
    return results.map(result => ({
      ...result.stock_alerts,
      batch: {
        ...result.medicine_batches!,
        medicine: result.medicines!
      }
    }));
  }
  
  async createStockAlert(alert: InsertStockAlert): Promise<StockAlert> {
    const [created] = await db.insert(stockAlerts).values(alert).returning();
    return created;
  }
  
  async markAlertAsRead(id: string): Promise<void> {
    await db.update(stockAlerts).set({ isRead: true }).where(eq(stockAlerts.id, id));
  }
  
  // Dashboard statistics
  async getDashboardStats(userId: string): Promise<{
    totalMedicines: number;
    activeShipments: number;
    costSavings: number;
    expiringSoon: number;
  }> {
    // Get total medicines in user's inventory
    const [medicineCount] = await db
      .select({ count: count() })
      .from(inventory)
      .where(eq(inventory.ownerId, userId));
    
    // Get active shipments
    const [activeShipmentCount] = await db
      .select({ count: count() })
      .from(shipments)
      .where(sql`(${shipments.fromUserId} = ${userId} OR ${shipments.toUserId} = ${userId}) AND ${shipments.status} IN ('pending', 'in_transit')`);
    
    // Calculate cost savings (simplified calculation)
    const [costSavingsResult] = await db
      .select({ 
        totalCost: sum(sql`${transactions.totalPrice}`) 
      })
      .from(transactions)
      .where(eq(transactions.toUserId, userId));
    
    // Get medicines expiring in next 30 days
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
    
    const [expiringSoonCount] = await db
      .select({ count: count() })
      .from(inventory)
      .leftJoin(medicineBatches, eq(inventory.batchId, medicineBatches.id))
      .where(
        and(
          eq(inventory.ownerId, userId),
          lt(medicineBatches.expiryDate, thirtyDaysFromNow),
          lte(inventory.currentQuantity, 0)
        )
      );
    
    return {
      totalMedicines: medicineCount.count || 0,
      activeShipments: activeShipmentCount.count || 0,
      costSavings: Number(costSavingsResult.totalCost) * 0.15 || 0, // Assuming 15% savings
      expiringSoon: expiringSoonCount.count || 0,
    };
  }
}

export const storage = new DatabaseStorage();
