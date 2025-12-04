import { sql, relations } from "drizzle-orm";
import { pgTable, text, varchar, integer, decimal, timestamp, boolean, date } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Users table - venditori e manager
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  fullName: text("full_name").notNull(),
  email: text("email").notNull(),
  role: text("role").notNull().default("venditore"), // venditore, manager
  phone: text("phone"),
  avatarUrl: text("avatar_url"),
});

export const usersRelations = relations(users, ({ many }) => ({
  clients: many(clients),
  appointments: many(appointments),
  contacts: many(contacts),
  quotes: many(quotes),
  sales: many(sales),
  targets: many(targets),
}));

// Clients/Companies table - anagrafica clienti
export const clients = pgTable("clients", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  companyName: text("company_name").notNull(),
  contactName: text("contact_name").notNull(),
  email: text("email"),
  phone: text("phone"),
  address: text("address"),
  city: text("city"),
  postalCode: text("postal_code"),
  website: text("website"),
  notes: text("notes"),
  status: text("status").notNull().default("nuovo_lead"), // nuovo_lead, in_trattativa, preventivo_inviato, venduto, perso
  userId: varchar("user_id").notNull().references(() => users.id),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const clientsRelations = relations(clients, ({ one, many }) => ({
  user: one(users, {
    fields: [clients.userId],
    references: [users.id],
  }),
  appointments: many(appointments),
  contacts: many(contacts),
  quotes: many(quotes),
  sales: many(sales),
}));

// Pipeline stages - fasi della pipeline di vendita configurabili
export const pipelineStages = pgTable("pipeline_stages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  order: integer("order").notNull(),
  color: text("color").notNull().default("#3B82F6"),
});

// Appointments table - appuntamenti
export const appointments = pgTable("appointments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description"),
  clientId: varchar("client_id").notNull().references(() => clients.id),
  userId: varchar("user_id").notNull().references(() => users.id),
  startTime: timestamp("start_time").notNull(),
  endTime: timestamp("end_time").notNull(),
  location: text("location"),
  type: text("type").notNull().default("primo_appuntamento"), // telefonata, primo_appuntamento, secondo_appuntamento, vendita
  status: text("status").notNull().default("programmato"), // programmato, completato, annullato
  notes: text("notes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const appointmentsRelations = relations(appointments, ({ one }) => ({
  client: one(clients, {
    fields: [appointments.clientId],
    references: [clients.id],
  }),
  user: one(users, {
    fields: [appointments.userId],
    references: [users.id],
  }),
}));

// Contacts table - contatti/attività (telefonate, email, etc.)
export const contacts = pgTable("contacts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  clientId: varchar("client_id").notNull().references(() => clients.id),
  userId: varchar("user_id").notNull().references(() => users.id),
  type: text("type").notNull(), // telefonata, email, whatsapp, incontro
  subject: text("subject").notNull(),
  content: text("content"),
  outcome: text("outcome"), // positivo, negativo, neutro, in_attesa
  followUpDate: date("follow_up_date"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const contactsRelations = relations(contacts, ({ one }) => ({
  client: one(clients, {
    fields: [contacts.clientId],
    references: [clients.id],
  }),
  user: one(users, {
    fields: [contacts.userId],
    references: [users.id],
  }),
}));

// Quotes table - preventivi
export const quotes = pgTable("quotes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  quoteNumber: text("quote_number").notNull(),
  clientId: varchar("client_id").notNull().references(() => clients.id),
  userId: varchar("user_id").notNull().references(() => users.id),
  title: text("title").notNull(),
  description: text("description"),
  category: text("category").notNull(), // immobili_residenziali, immobili_commerciali, terreni, affitti, etc.
  amount: decimal("amount", { precision: 12, scale: 2 }).notNull(),
  status: text("status").notNull().default("bozza"), // bozza, inviato, in_trattativa, accettato, rifiutato
  validUntil: date("valid_until"),
  pdfUrl: text("pdf_url"),
  notes: text("notes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const quotesRelations = relations(quotes, ({ one, many }) => ({
  client: one(clients, {
    fields: [quotes.clientId],
    references: [clients.id],
  }),
  user: one(users, {
    fields: [quotes.userId],
    references: [users.id],
  }),
  sales: many(sales),
}));

// Sales table - vendite concluse
export const sales = pgTable("sales", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  saleNumber: text("sale_number").notNull(),
  clientId: varchar("client_id").notNull().references(() => clients.id),
  userId: varchar("user_id").notNull().references(() => users.id),
  quoteId: varchar("quote_id").references(() => quotes.id),
  title: text("title").notNull(),
  description: text("description"),
  category: text("category").notNull(),
  amount: decimal("amount", { precision: 12, scale: 2 }).notNull(),
  commission: decimal("commission", { precision: 12, scale: 2 }),
  saleDate: date("sale_date").notNull(),
  notes: text("notes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const salesRelations = relations(sales, ({ one }) => ({
  client: one(clients, {
    fields: [sales.clientId],
    references: [clients.id],
  }),
  user: one(users, {
    fields: [sales.userId],
    references: [users.id],
  }),
  quote: one(quotes, {
    fields: [sales.quoteId],
    references: [quotes.id],
  }),
}));

// Targets table - obiettivi settimanali/mensili
export const targets = pgTable("targets", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  period: text("period").notNull(), // weekly, monthly
  periodStart: date("period_start").notNull(),
  periodEnd: date("period_end").notNull(),
  appointmentsTarget: integer("appointments_target").notNull().default(0),
  quotesTarget: integer("quotes_target").notNull().default(0),
  salesTarget: integer("sales_target").notNull().default(0),
  salesAmountTarget: decimal("sales_amount_target", { precision: 12, scale: 2 }).notNull().default("0"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const targetsRelations = relations(targets, ({ one }) => ({
  user: one(users, {
    fields: [targets.userId],
    references: [users.id],
  }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({ id: true });
export const insertClientSchema = createInsertSchema(clients).omit({ id: true, createdAt: true });
export const insertPipelineStageSchema = createInsertSchema(pipelineStages).omit({ id: true });
export const insertAppointmentSchema = createInsertSchema(appointments).omit({ id: true, createdAt: true });
export const insertContactSchema = createInsertSchema(contacts).omit({ id: true, createdAt: true });
export const insertQuoteSchema = createInsertSchema(quotes).omit({ id: true, createdAt: true });
export const insertSaleSchema = createInsertSchema(sales).omit({ id: true, createdAt: true });
export const insertTargetSchema = createInsertSchema(targets).omit({ id: true, createdAt: true });

// Types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export type InsertClient = z.infer<typeof insertClientSchema>;
export type Client = typeof clients.$inferSelect;

export type InsertPipelineStage = z.infer<typeof insertPipelineStageSchema>;
export type PipelineStage = typeof pipelineStages.$inferSelect;

export type InsertAppointment = z.infer<typeof insertAppointmentSchema>;
export type Appointment = typeof appointments.$inferSelect;

export type InsertContact = z.infer<typeof insertContactSchema>;
export type Contact = typeof contacts.$inferSelect;

export type InsertQuote = z.infer<typeof insertQuoteSchema>;
export type Quote = typeof quotes.$inferSelect;

export type InsertSale = z.infer<typeof insertSaleSchema>;
export type Sale = typeof sales.$inferSelect;

export type InsertTarget = z.infer<typeof insertTargetSchema>;
export type Target = typeof targets.$inferSelect;

// Extended types with relations
export type ClientWithRelations = Client & {
  user?: User;
  appointments?: Appointment[];
  contacts?: Contact[];
  quotes?: Quote[];
  sales?: Sale[];
};

export type AppointmentWithRelations = Appointment & {
  client?: Client;
  user?: User;
};

export type QuoteWithRelations = Quote & {
  client?: Client;
  user?: User;
};

export type SaleWithRelations = Sale & {
  client?: Client;
  user?: User;
  quote?: Quote;
};

// Dashboard stats type
export type DashboardStats = {
  appointmentsCount: number;
  appointmentsTarget: number;
  quotesCount: number;
  quotesTarget: number;
  salesCount: number;
  salesTarget: number;
  salesAmount: number;
  salesAmountTarget: number;
  recentActivities: Array<{
    id: string;
    type: 'appointment' | 'contact' | 'quote' | 'sale';
    title: string;
    clientName: string;
    timestamp: Date;
  }>;
};
