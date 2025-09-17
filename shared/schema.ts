import { sql, relations } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
  decimal,
  boolean,
  pgEnum,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table for Replit Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User roles enum
export const userRoleEnum = pgEnum("user_role", ["supplier", "distributor", "pharmacy", "hospital", "government"]);

// Shipment status enum
export const shipmentStatusEnum = pgEnum("shipment_status", ["pending", "in_transit", "delivered", "delayed", "cancelled"]);

// Medicine status enum
export const medicineStatusEnum = pgEnum("medicine_status", ["active", "discontinued", "recalled"]);

// Stock status enum
export const stockStatusEnum = pgEnum("stock_status", ["in_stock", "low_stock", "out_of_stock", "expired"]);

// Users table for Replit Auth with role-based access
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  role: userRoleEnum("role").notNull().default("pharmacy"),
  organizationName: varchar("organization_name"),
  contactNumber: varchar("contact_number"),
  address: text("address"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Medicines master table
export const medicines = pgTable("medicines", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(),
  genericName: varchar("generic_name"),
  manufacturer: varchar("manufacturer").notNull(),
  dosage: varchar("dosage"),
  form: varchar("form"), // tablet, capsule, liquid, injection
  description: text("description"),
  status: medicineStatusEnum("status").default("active"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Medicine batches for tracking
export const medicineBatches = pgTable("medicine_batches", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  batchNumber: varchar("batch_number").notNull(),
  medicineId: varchar("medicine_id").notNull(),
  manufacturingDate: timestamp("manufacturing_date"),
  expiryDate: timestamp("expiry_date").notNull(),
  quantity: integer("quantity").notNull(),
  unitCost: decimal("unit_cost", { precision: 10, scale: 2 }),
  qrCode: text("qr_code"),
  supplierId: varchar("supplier_id").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Inventory management
export const inventory = pgTable("inventory", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  batchId: varchar("batch_id").notNull(),
  ownerId: varchar("owner_id").notNull(), // user who owns this stock
  currentQuantity: integer("current_quantity").notNull().default(0),
  reservedQuantity: integer("reserved_quantity").notNull().default(0),
  location: varchar("location"),
  status: stockStatusEnum("status").default("in_stock"),
  lastUpdated: timestamp("last_updated").defaultNow(),
});

// Supply chain transactions
export const transactions = pgTable("transactions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  batchId: varchar("batch_id").notNull(),
  fromUserId: varchar("from_user_id").notNull(),
  toUserId: varchar("to_user_id").notNull(),
  quantity: integer("quantity").notNull(),
  unitPrice: decimal("unit_price", { precision: 10, scale: 2 }),
  totalPrice: decimal("total_price", { precision: 10, scale: 2 }),
  markup: decimal("markup", { precision: 5, scale: 2 }), // percentage
  transactionDate: timestamp("transaction_date").defaultNow(),
  notes: text("notes"),
});

// Shipments tracking
export const shipments = pgTable("shipments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  shipmentNumber: varchar("shipment_number").notNull(),
  fromUserId: varchar("from_user_id").notNull(),
  toUserId: varchar("to_user_id").notNull(),
  status: shipmentStatusEnum("status").default("pending"),
  origin: varchar("origin"),
  destination: varchar("destination"),
  estimatedDelivery: timestamp("estimated_delivery"),
  actualDelivery: timestamp("actual_delivery"),
  trackingInfo: text("tracking_info"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Shipment items
export const shipmentItems = pgTable("shipment_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  shipmentId: varchar("shipment_id").notNull(),
  batchId: varchar("batch_id").notNull(),
  quantity: integer("quantity").notNull(),
});

// Stock alerts
export const stockAlerts = pgTable("stock_alerts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  batchId: varchar("batch_id").notNull(),
  alertType: varchar("alert_type").notNull(), // low_stock, expiry_warning, out_of_stock
  message: text("message"),
  isRead: boolean("is_read").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const userRelations = relations(users, ({ many }) => ({
  suppliedBatches: many(medicineBatches, { relationName: "supplier" }),
  inventory: many(inventory, { relationName: "owner" }),
  sentTransactions: many(transactions, { relationName: "sender" }),
  receivedTransactions: many(transactions, { relationName: "receiver" }),
  sentShipments: many(shipments, { relationName: "shipper" }),
  receivedShipments: many(shipments, { relationName: "recipient" }),
  stockAlerts: many(stockAlerts),
}));

export const medicineRelations = relations(medicines, ({ many }) => ({
  batches: many(medicineBatches),
}));

export const medicineBatchRelations = relations(medicineBatches, ({ one, many }) => ({
  medicine: one(medicines, {
    fields: [medicineBatches.medicineId],
    references: [medicines.id],
  }),
  supplier: one(users, {
    fields: [medicineBatches.supplierId],
    references: [users.id],
    relationName: "supplier",
  }),
  inventory: many(inventory),
  transactions: many(transactions),
  shipmentItems: many(shipmentItems),
  alerts: many(stockAlerts),
}));

export const inventoryRelations = relations(inventory, ({ one }) => ({
  batch: one(medicineBatches, {
    fields: [inventory.batchId],
    references: [medicineBatches.id],
  }),
  owner: one(users, {
    fields: [inventory.ownerId],
    references: [users.id],
    relationName: "owner",
  }),
}));

export const transactionRelations = relations(transactions, ({ one }) => ({
  batch: one(medicineBatches, {
    fields: [transactions.batchId],
    references: [medicineBatches.id],
  }),
  sender: one(users, {
    fields: [transactions.fromUserId],
    references: [users.id],
    relationName: "sender",
  }),
  receiver: one(users, {
    fields: [transactions.toUserId],
    references: [users.id],
    relationName: "receiver",
  }),
}));

export const shipmentRelations = relations(shipments, ({ one, many }) => ({
  sender: one(users, {
    fields: [shipments.fromUserId],
    references: [users.id],
    relationName: "shipper",
  }),
  recipient: one(users, {
    fields: [shipments.toUserId],
    references: [users.id],
    relationName: "recipient",
  }),
  items: many(shipmentItems),
}));

export const shipmentItemRelations = relations(shipmentItems, ({ one }) => ({
  shipment: one(shipments, {
    fields: [shipmentItems.shipmentId],
    references: [shipments.id],
  }),
  batch: one(medicineBatches, {
    fields: [shipmentItems.batchId],
    references: [medicineBatches.id],
  }),
}));

export const stockAlertRelations = relations(stockAlerts, ({ one }) => ({
  user: one(users, {
    fields: [stockAlerts.userId],
    references: [users.id],
  }),
  batch: one(medicineBatches, {
    fields: [stockAlerts.batchId],
    references: [medicineBatches.id],
  }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertMedicineSchema = createInsertSchema(medicines).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertMedicineBatchSchema = createInsertSchema(medicineBatches).omit({
  id: true,
  createdAt: true,
});

export const insertInventorySchema = createInsertSchema(inventory).omit({
  id: true,
  lastUpdated: true,
});

export const insertTransactionSchema = createInsertSchema(transactions).omit({
  id: true,
  transactionDate: true,
});

export const insertShipmentSchema = createInsertSchema(shipments).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertShipmentItemSchema = createInsertSchema(shipmentItems).omit({
  id: true,
});

export const insertStockAlertSchema = createInsertSchema(stockAlerts).omit({
  id: true,
  createdAt: true,
});

// Types
export type User = typeof users.$inferSelect;
export type UpsertUser = typeof users.$inferInsert;
export type Medicine = typeof medicines.$inferSelect;
export type InsertMedicine = z.infer<typeof insertMedicineSchema>;
export type MedicineBatch = typeof medicineBatches.$inferSelect;
export type InsertMedicineBatch = z.infer<typeof insertMedicineBatchSchema>;
export type Inventory = typeof inventory.$inferSelect;
export type InsertInventory = z.infer<typeof insertInventorySchema>;
export type Transaction = typeof transactions.$inferSelect;
export type InsertTransaction = z.infer<typeof insertTransactionSchema>;
export type Shipment = typeof shipments.$inferSelect;
export type InsertShipment = z.infer<typeof insertShipmentSchema>;
export type ShipmentItem = typeof shipmentItems.$inferSelect;
export type InsertShipmentItem = z.infer<typeof insertShipmentItemSchema>;
export type StockAlert = typeof stockAlerts.$inferSelect;
export type InsertStockAlert = z.infer<typeof insertStockAlertSchema>;
