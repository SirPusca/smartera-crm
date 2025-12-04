import {
  users,
  clients,
  appointments,
  contacts,
  quotes,
  sales,
  targets,
  pipelineStages,
  type User,
  type InsertUser,
  type Client,
  type InsertClient,
  type Appointment,
  type InsertAppointment,
  type Contact,
  type InsertContact,
  type Quote,
  type InsertQuote,
  type Sale,
  type InsertSale,
  type Target,
  type InsertTarget,
  type PipelineStage,
  type InsertPipelineStage,
  type DashboardStats,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, gte, lte, desc, sql, asc } from "drizzle-orm";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, user: Partial<InsertUser>): Promise<User | undefined>;
  deleteUser(id: string): Promise<boolean>;
  getAllUsers(): Promise<User[]>;

  // Clients
  getClient(id: string): Promise<Client | undefined>;
  getClients(userId?: string): Promise<Client[]>;
  createClient(client: InsertClient): Promise<Client>;
  updateClient(id: string, client: Partial<InsertClient>): Promise<Client | undefined>;
  deleteClient(id: string): Promise<boolean>;

  // Appointments
  getAppointment(id: string): Promise<Appointment | undefined>;
  getAppointments(userId?: string): Promise<Appointment[]>;
  createAppointment(appointment: InsertAppointment): Promise<Appointment>;
  updateAppointment(id: string, appointment: Partial<InsertAppointment>): Promise<Appointment | undefined>;
  deleteAppointment(id: string): Promise<boolean>;

  // Contacts
  getContact(id: string): Promise<Contact | undefined>;
  getContacts(userId?: string): Promise<Contact[]>;
  getContactsByClient(clientId: string): Promise<Contact[]>;
  createContact(contact: InsertContact): Promise<Contact>;

  // Quotes
  getQuote(id: string): Promise<Quote | undefined>;
  getQuotes(userId?: string): Promise<Quote[]>;
  createQuote(quote: InsertQuote): Promise<Quote>;
  updateQuote(id: string, quote: Partial<InsertQuote>): Promise<Quote | undefined>;
  deleteQuote(id: string): Promise<boolean>;

  // Sales
  getSale(id: string): Promise<Sale | undefined>;
  getSales(userId?: string): Promise<Sale[]>;
  createSale(sale: InsertSale): Promise<Sale>;
  updateSale(id: string, sale: Partial<InsertSale>): Promise<Sale | undefined>;
  deleteSale(id: string): Promise<boolean>;

  // Targets
  getTargets(userId: string): Promise<Target[]>;
  getCurrentTarget(userId: string): Promise<Target | undefined>;
  createTarget(target: InsertTarget): Promise<Target>;
  updateTarget(id: string, target: Partial<InsertTarget>): Promise<Target | undefined>;

  // Pipeline Stages
  getPipelineStages(): Promise<PipelineStage[]>;
  createPipelineStage(stage: InsertPipelineStage): Promise<PipelineStage>;
  updatePipelineStage(id: string, stage: Partial<InsertPipelineStage>): Promise<PipelineStage | undefined>;
  deletePipelineStage(id: string): Promise<boolean>;

  // Dashboard
  getDashboardStats(userId?: string): Promise<DashboardStats>;
  getWeeklyChartData(userId?: string): Promise<Array<{
    name: string;
    appuntamenti: number;
    preventivi: number;
    vendite: number;
  }>>;
}

export class DatabaseStorage implements IStorage {
  // Users
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async updateUser(id: string, user: Partial<InsertUser>): Promise<User | undefined> {
    const [updated] = await db.update(users).set(user).where(eq(users.id, id)).returning();
    return updated || undefined;
  }

  async deleteUser(id: string): Promise<boolean> {
    const result = await db.delete(users).where(eq(users.id, id)).returning();
    return result.length > 0;
  }

  async getAllUsers(): Promise<User[]> {
    return db.select().from(users);
  }

  // Clients
  async getClient(id: string): Promise<Client | undefined> {
    const [client] = await db.select().from(clients).where(eq(clients.id, id));
    return client || undefined;
  }

  async getClients(userId?: string): Promise<Client[]> {
    if (userId) {
      return db.select().from(clients).where(eq(clients.userId, userId)).orderBy(desc(clients.createdAt));
    }
    return db.select().from(clients).orderBy(desc(clients.createdAt));
  }

  async createClient(client: InsertClient): Promise<Client> {
    const [created] = await db.insert(clients).values(client).returning();
    return created;
  }

  async updateClient(id: string, client: Partial<InsertClient>): Promise<Client | undefined> {
    const [updated] = await db.update(clients).set(client).where(eq(clients.id, id)).returning();
    return updated || undefined;
  }

  async deleteClient(id: string): Promise<boolean> {
    const result = await db.delete(clients).where(eq(clients.id, id)).returning();
    return result.length > 0;
  }

  // Appointments
  async getAppointment(id: string): Promise<Appointment | undefined> {
    const [appointment] = await db.select().from(appointments).where(eq(appointments.id, id));
    return appointment || undefined;
  }

  async getAppointments(userId?: string): Promise<Appointment[]> {
    if (userId) {
      return db.select().from(appointments).where(eq(appointments.userId, userId)).orderBy(desc(appointments.startTime));
    }
    return db.select().from(appointments).orderBy(desc(appointments.startTime));
  }

  async createAppointment(appointment: InsertAppointment): Promise<Appointment> {
    const [created] = await db.insert(appointments).values(appointment).returning();
    return created;
  }

  async updateAppointment(id: string, appointment: Partial<InsertAppointment>): Promise<Appointment | undefined> {
    const [updated] = await db.update(appointments).set(appointment).where(eq(appointments.id, id)).returning();
    return updated || undefined;
  }

  async deleteAppointment(id: string): Promise<boolean> {
    const result = await db.delete(appointments).where(eq(appointments.id, id)).returning();
    return result.length > 0;
  }

  // Contacts
  async getContact(id: string): Promise<Contact | undefined> {
    const [contact] = await db.select().from(contacts).where(eq(contacts.id, id));
    return contact || undefined;
  }

  async getContacts(userId?: string): Promise<Contact[]> {
    if (userId) {
      return db.select().from(contacts).where(eq(contacts.userId, userId)).orderBy(desc(contacts.createdAt));
    }
    return db.select().from(contacts).orderBy(desc(contacts.createdAt));
  }

  async getContactsByClient(clientId: string): Promise<Contact[]> {
    return db.select().from(contacts).where(eq(contacts.clientId, clientId)).orderBy(desc(contacts.createdAt));
  }

  async createContact(contact: InsertContact): Promise<Contact> {
    const [created] = await db.insert(contacts).values(contact).returning();
    return created;
  }

  // Quotes
  async getQuote(id: string): Promise<Quote | undefined> {
    const [quote] = await db.select().from(quotes).where(eq(quotes.id, id));
    return quote || undefined;
  }

  async getQuotes(userId?: string): Promise<Quote[]> {
    if (userId) {
      return db.select().from(quotes).where(eq(quotes.userId, userId)).orderBy(desc(quotes.createdAt));
    }
    return db.select().from(quotes).orderBy(desc(quotes.createdAt));
  }

  async createQuote(quote: InsertQuote): Promise<Quote> {
    const [created] = await db.insert(quotes).values(quote).returning();
    return created;
  }

  async updateQuote(id: string, quote: Partial<InsertQuote>): Promise<Quote | undefined> {
    const [updated] = await db.update(quotes).set(quote).where(eq(quotes.id, id)).returning();
    return updated || undefined;
  }

  async deleteQuote(id: string): Promise<boolean> {
    const result = await db.delete(quotes).where(eq(quotes.id, id)).returning();
    return result.length > 0;
  }

  // Sales
  async getSale(id: string): Promise<Sale | undefined> {
    const [sale] = await db.select().from(sales).where(eq(sales.id, id));
    return sale || undefined;
  }

  async getSales(userId?: string): Promise<Sale[]> {
    if (userId) {
      return db.select().from(sales).where(eq(sales.userId, userId)).orderBy(desc(sales.saleDate));
    }
    return db.select().from(sales).orderBy(desc(sales.saleDate));
  }

  async createSale(sale: InsertSale): Promise<Sale> {
    const [created] = await db.insert(sales).values(sale).returning();
    return created;
  }

  async updateSale(id: string, sale: Partial<InsertSale>): Promise<Sale | undefined> {
    const [updated] = await db.update(sales).set(sale).where(eq(sales.id, id)).returning();
    return updated || undefined;
  }

  async deleteSale(id: string): Promise<boolean> {
    const result = await db.delete(sales).where(eq(sales.id, id)).returning();
    return result.length > 0;
  }

  // Targets
  async getTargets(userId: string): Promise<Target[]> {
    return db.select().from(targets).where(eq(targets.userId, userId)).orderBy(desc(targets.periodStart));
  }

  async getCurrentTarget(userId: string): Promise<Target | undefined> {
    const today = new Date().toISOString().split('T')[0];
    const [target] = await db
      .select()
      .from(targets)
      .where(
        and(
          eq(targets.userId, userId),
          lte(targets.periodStart, today),
          gte(targets.periodEnd, today)
        )
      );
    return target || undefined;
  }

  async createTarget(target: InsertTarget): Promise<Target> {
    const [created] = await db.insert(targets).values(target).returning();
    return created;
  }

  async updateTarget(id: string, target: Partial<InsertTarget>): Promise<Target | undefined> {
    const [updated] = await db.update(targets).set(target).where(eq(targets.id, id)).returning();
    return updated || undefined;
  }

  // Pipeline Stages
  async getPipelineStages(): Promise<PipelineStage[]> {
    return db.select().from(pipelineStages).orderBy(asc(pipelineStages.order));
  }

  async createPipelineStage(stage: InsertPipelineStage): Promise<PipelineStage> {
    const [created] = await db.insert(pipelineStages).values(stage).returning();
    return created;
  }

  async updatePipelineStage(id: string, stage: Partial<InsertPipelineStage>): Promise<PipelineStage | undefined> {
    const [updated] = await db.update(pipelineStages).set(stage).where(eq(pipelineStages.id, id)).returning();
    return updated || undefined;
  }

  async deletePipelineStage(id: string): Promise<boolean> {
    const result = await db.delete(pipelineStages).where(eq(pipelineStages.id, id));
    return true;
  }

  // Dashboard
  async getDashboardStats(userId?: string): Promise<DashboardStats> {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);

    // Get counts for current month
    let appointmentsQuery = db.select().from(appointments);
    let quotesQuery = db.select().from(quotes);
    let salesQuery = db.select().from(sales);

    if (userId) {
      appointmentsQuery = appointmentsQuery.where(eq(appointments.userId, userId)) as any;
      quotesQuery = quotesQuery.where(eq(quotes.userId, userId)) as any;
      salesQuery = salesQuery.where(eq(sales.userId, userId)) as any;
    }

    const allAppointments = await appointmentsQuery;
    const allQuotes = await quotesQuery;
    const allSales = await salesQuery;

    // Filter by month
    const monthAppointments = allAppointments.filter((a) => {
      const date = new Date(a.startTime);
      return date >= startOfMonth && date <= endOfMonth;
    });

    const monthQuotes = allQuotes.filter((q) => {
      const date = new Date(q.createdAt);
      return date >= startOfMonth && date <= endOfMonth;
    });

    const monthSales = allSales.filter((s) => {
      const date = new Date(s.saleDate);
      return date >= startOfMonth && date <= endOfMonth;
    });

    const salesAmount = monthSales.reduce((sum, s) => sum + parseFloat(s.amount), 0);

    // Get target if exists
    let target: Target | undefined;
    if (userId) {
      target = await this.getCurrentTarget(userId);
    }

    // Build recent activities
    const recentActivities: DashboardStats['recentActivities'] = [];

    // Add recent appointments
    allAppointments.slice(0, 5).forEach((a) => {
      recentActivities.push({
        id: a.id,
        type: 'appointment',
        title: a.title,
        clientName: 'Cliente', // We'd need to join for actual name
        timestamp: new Date(a.startTime),
      });
    });

    // Add recent quotes
    allQuotes.slice(0, 5).forEach((q) => {
      recentActivities.push({
        id: q.id,
        type: 'quote',
        title: q.title,
        clientName: 'Cliente',
        timestamp: new Date(q.createdAt),
      });
    });

    // Add recent sales
    allSales.slice(0, 5).forEach((s) => {
      recentActivities.push({
        id: s.id,
        type: 'sale',
        title: s.title,
        clientName: 'Cliente',
        timestamp: new Date(s.saleDate),
      });
    });

    // Sort by timestamp and take top 10
    recentActivities.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());

    return {
      appointmentsCount: monthAppointments.length,
      appointmentsTarget: target?.appointmentsTarget || 15,
      quotesCount: monthQuotes.length,
      quotesTarget: target?.quotesTarget || 10,
      salesCount: monthSales.length,
      salesTarget: target?.salesTarget || 5,
      salesAmount,
      salesAmountTarget: target?.salesAmountTarget ? parseFloat(target.salesAmountTarget) : 100000,
      recentActivities: recentActivities.slice(0, 10),
    };
  }

  async getWeeklyChartData(userId?: string): Promise<Array<{
    name: string;
    appuntamenti: number;
    preventivi: number;
    vendite: number;
  }>> {
    const days = ['Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab', 'Dom'];
    const now = new Date();
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay() + 1); // Monday
    startOfWeek.setHours(0, 0, 0, 0);

    let allAppointments = await db.select().from(appointments);
    let allQuotes = await db.select().from(quotes);
    let allSales = await db.select().from(sales);

    if (userId) {
      allAppointments = allAppointments.filter((a) => a.userId === userId);
      allQuotes = allQuotes.filter((q) => q.userId === userId);
      allSales = allSales.filter((s) => s.userId === userId);
    }

    return days.map((name, index) => {
      const dayStart = new Date(startOfWeek);
      dayStart.setDate(startOfWeek.getDate() + index);
      const dayEnd = new Date(dayStart);
      dayEnd.setHours(23, 59, 59, 999);

      const dayAppointments = allAppointments.filter((a) => {
        const date = new Date(a.startTime);
        return date >= dayStart && date <= dayEnd;
      });

      const dayQuotes = allQuotes.filter((q) => {
        const date = new Date(q.createdAt);
        return date >= dayStart && date <= dayEnd;
      });

      const daySales = allSales.filter((s) => {
        const date = new Date(s.saleDate);
        return date >= dayStart && date <= dayEnd;
      });

      return {
        name,
        appuntamenti: dayAppointments.length,
        preventivi: dayQuotes.length,
        vendite: daySales.length,
      };
    });
  }
}

export const storage = new DatabaseStorage();
