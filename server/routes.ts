import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertClientSchema, 
  insertAppointmentSchema, 
  insertQuoteSchema, 
  insertSaleSchema,
  insertContactSchema,
  insertTargetSchema,
  insertPipelineStageSchema,
  insertUserSchema,
  type User
} from "@shared/schema";
import { z } from "zod";
import { requireAuth, requireRole, hashPassword, verifyPassword, seedAdminUser, getSessionUser, AuthUser } from "./auth";

// Helper function to check if user has access to a record
function checkOwnership(user: AuthUser, recordUserId: string | null): boolean {
  // Admin can access all records
  if (user.role === 'admin') return true;
  // Non-admin can only access their own records
  return recordUserId === user.id;
}

// Partial update schemas for PATCH operations
const updateClientSchema = insertClientSchema.omit({ userId: true }).partial();
const updateAppointmentSchema = insertAppointmentSchema.omit({ userId: true }).partial();
const updateQuoteSchema = insertQuoteSchema.omit({ userId: true }).partial();
const updateSaleSchema = insertSaleSchema.omit({ userId: true }).partial();
const updateTargetSchema = insertTargetSchema.omit({ userId: true }).partial();
const updatePipelineStageSchema = insertPipelineStageSchema.partial();
const updateUserSchema = insertUserSchema.partial();

// Login schema
const loginSchema = z.object({
  email: z.string().email("Email non valida"),
  password: z.string().min(1, "Password richiesta"),
});

// Register schema (for admin to create users)
const registerSchema = z.object({
  username: z.string().min(3, "Username deve essere almeno 3 caratteri"),
  email: z.string().email("Email non valida"),
  password: z.string().min(8, "Password deve essere almeno 8 caratteri"),
  fullName: z.string().min(2, "Nome completo richiesto"),
  role: z.enum(["admin", "venditore"]),
  phone: z.string().optional(),
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // Seed admin user on startup
  await seedAdminUser();

  // ========== Auth Routes ==========
  
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = loginSchema.parse(req.body);
      
      const user = await storage.getUserByEmail(email);
      if (!user) {
        return res.status(401).json({ error: "Credenziali non valide" });
      }
      
      const isValidPassword = await verifyPassword(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ error: "Credenziali non valide" });
      }
      
      req.session.user = {
        id: user.id,
        username: user.username,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
      };
      
      // Explicitly save session before sending response
      req.session.save((err) => {
        if (err) {
          console.error("Session save error:", err);
          return res.status(500).json({ error: "Errore durante il login" });
        }
        
        res.json({
          id: user.id,
          username: user.username,
          fullName: user.fullName,
          email: user.email,
          role: user.role,
        });
      });
    } catch (error) {
      console.error("Login error:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Dati non validi", details: error.errors });
      }
      res.status(500).json({ error: "Errore durante il login" });
    }
  });
  
  app.post("/api/auth/logout", (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ error: "Errore durante il logout" });
      }
      res.clearCookie("connect.sid");
      res.json({ message: "Logout effettuato" });
    });
  });
  
  app.get("/api/auth/me", (req, res) => {
    const user = getSessionUser(req);
    if (!user) {
      return res.status(401).json({ error: "Non autenticato" });
    }
    res.json(user);
  });

  // Helper function to add username to records for admin view
  async function addUsernameToRecords<T extends { userId: string }>(
    records: T[],
    isAdmin: boolean
  ): Promise<(T & { username?: string })[]> {
    if (!isAdmin) return records;
    
    const allUsers = await storage.getAllUsers();
    const userMap = new Map(allUsers.map(u => [u.id, u.username]));
    
    return records.map(record => ({
      ...record,
      username: userMap.get(record.userId) || 'Sconosciuto',
    }));
  }

  // ========== Dashboard Routes ==========
  
  app.get("/api/dashboard/stats", requireAuth, async (req, res) => {
    try {
      const user = getSessionUser(req)!;
      // Admin sees all data, salespeople see only their own
      const userId = user.role === 'admin' ? undefined : user.id;
      const stats = await storage.getDashboardStats(userId);
      res.json(stats);
    } catch (error) {
      console.error("Error fetching dashboard stats:", error);
      res.status(500).json({ error: "Failed to fetch dashboard stats" });
    }
  });

  app.get("/api/dashboard/chart", requireAuth, async (req, res) => {
    try {
      const user = getSessionUser(req)!;
      const userId = user.role === 'admin' ? undefined : user.id;
      const chartData = await storage.getWeeklyChartData(userId);
      res.json(chartData);
    } catch (error) {
      console.error("Error fetching chart data:", error);
      res.status(500).json({ error: "Failed to fetch chart data" });
    }
  });

  // ========== Clients Routes ==========
  
  app.get("/api/clients", requireAuth, async (req, res) => {
    try {
      const user = getSessionUser(req)!;
      const isAdmin = user.role === 'admin';
      const userId = isAdmin ? undefined : user.id;
      const clients = await storage.getClients(userId);
      const clientsWithUsername = await addUsernameToRecords(clients, isAdmin);
      res.json(clientsWithUsername);
    } catch (error) {
      console.error("Error fetching clients:", error);
      res.status(500).json({ error: "Failed to fetch clients" });
    }
  });

  app.get("/api/clients/:id", requireAuth, async (req, res) => {
    try {
      const user = getSessionUser(req)!;
      const client = await storage.getClient(req.params.id);
      if (!client) {
        return res.status(404).json({ error: "Client not found" });
      }
      // Check ownership for non-admin users
      if (!checkOwnership(user, client.userId)) {
        return res.status(403).json({ error: "Accesso non autorizzato" });
      }
      res.json(client);
    } catch (error) {
      console.error("Error fetching client:", error);
      res.status(500).json({ error: "Failed to fetch client" });
    }
  });

  app.post("/api/clients", requireAuth, async (req, res) => {
    try {
      const user = getSessionUser(req)!;
      const validated = insertClientSchema.parse({
        ...req.body,
        userId: user.id,
      });
      const client = await storage.createClient(validated);
      res.status(201).json(client);
    } catch (error) {
      console.error("Error creating client:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Validation failed", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create client" });
    }
  });

  app.patch("/api/clients/:id", requireAuth, async (req, res) => {
    try {
      const user = getSessionUser(req)!;
      // First check if client exists and user has access
      const existingClient = await storage.getClient(req.params.id);
      if (!existingClient) {
        return res.status(404).json({ error: "Client not found" });
      }
      if (!checkOwnership(user, existingClient.userId)) {
        return res.status(403).json({ error: "Accesso non autorizzato" });
      }
      
      const validated = updateClientSchema.parse(req.body);
      const client = await storage.updateClient(req.params.id, validated);
      res.json(client);
    } catch (error) {
      console.error("Error updating client:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Validation failed", details: error.errors });
      }
      res.status(500).json({ error: "Failed to update client" });
    }
  });

  app.delete("/api/clients/:id", requireAuth, async (req, res) => {
    try {
      const user = getSessionUser(req)!;
      // First check if client exists and user has access
      const existingClient = await storage.getClient(req.params.id);
      if (!existingClient) {
        return res.status(404).json({ error: "Client not found" });
      }
      if (!checkOwnership(user, existingClient.userId)) {
        return res.status(403).json({ error: "Accesso non autorizzato" });
      }
      
      await storage.deleteClient(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting client:", error);
      res.status(500).json({ error: "Failed to delete client" });
    }
  });

  // ========== Appointments Routes ==========
  
  app.get("/api/appointments", requireAuth, async (req, res) => {
    try {
      const user = getSessionUser(req)!;
      const isAdmin = user.role === 'admin';
      const userId = isAdmin ? undefined : user.id;
      const appointments = await storage.getAppointments(userId);
      const appointmentsWithUsername = await addUsernameToRecords(appointments, isAdmin);
      res.json(appointmentsWithUsername);
    } catch (error) {
      console.error("Error fetching appointments:", error);
      res.status(500).json({ error: "Failed to fetch appointments" });
    }
  });

  app.get("/api/appointments/:id", requireAuth, async (req, res) => {
    try {
      const user = getSessionUser(req)!;
      const appointment = await storage.getAppointment(req.params.id);
      if (!appointment) {
        return res.status(404).json({ error: "Appointment not found" });
      }
      if (!checkOwnership(user, appointment.userId)) {
        return res.status(403).json({ error: "Accesso non autorizzato" });
      }
      res.json(appointment);
    } catch (error) {
      console.error("Error fetching appointment:", error);
      res.status(500).json({ error: "Failed to fetch appointment" });
    }
  });

  app.post("/api/appointments", requireAuth, async (req, res) => {
    try {
      const user = getSessionUser(req)!;
      
      // Parse dates from string to Date objects
      const data = {
        ...req.body,
        userId: user.id,
        startTime: new Date(req.body.startTime),
        endTime: new Date(req.body.endTime),
      };
      
      const validated = insertAppointmentSchema.parse(data);
      const appointment = await storage.createAppointment(validated);
      res.status(201).json(appointment);
    } catch (error) {
      console.error("Error creating appointment:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Validation failed", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create appointment" });
    }
  });

  app.patch("/api/appointments/:id", requireAuth, async (req, res) => {
    try {
      const user = getSessionUser(req)!;
      const existingAppointment = await storage.getAppointment(req.params.id);
      if (!existingAppointment) {
        return res.status(404).json({ error: "Appointment not found" });
      }
      if (!checkOwnership(user, existingAppointment.userId)) {
        return res.status(403).json({ error: "Accesso non autorizzato" });
      }
      
      const updateData: any = { ...req.body };
      if (req.body.startTime) {
        updateData.startTime = new Date(req.body.startTime);
      }
      if (req.body.endTime) {
        updateData.endTime = new Date(req.body.endTime);
      }
      
      const validated = updateAppointmentSchema.parse(updateData);
      const appointment = await storage.updateAppointment(req.params.id, validated);
      res.json(appointment);
    } catch (error) {
      console.error("Error updating appointment:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Validation failed", details: error.errors });
      }
      res.status(500).json({ error: "Failed to update appointment" });
    }
  });

  app.delete("/api/appointments/:id", requireAuth, async (req, res) => {
    try {
      const user = getSessionUser(req)!;
      const existingAppointment = await storage.getAppointment(req.params.id);
      if (!existingAppointment) {
        return res.status(404).json({ error: "Appointment not found" });
      }
      if (!checkOwnership(user, existingAppointment.userId)) {
        return res.status(403).json({ error: "Accesso non autorizzato" });
      }
      
      await storage.deleteAppointment(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting appointment:", error);
      res.status(500).json({ error: "Failed to delete appointment" });
    }
  });

  // ========== Contacts Routes ==========
  
  app.get("/api/contacts", requireAuth, async (req, res) => {
    try {
      const user = getSessionUser(req)!;
      const userId = user.role === 'admin' ? undefined : user.id;
      const contacts = await storage.getContacts(userId);
      res.json(contacts);
    } catch (error) {
      console.error("Error fetching contacts:", error);
      res.status(500).json({ error: "Failed to fetch contacts" });
    }
  });

  app.post("/api/contacts", requireAuth, async (req, res) => {
    try {
      const user = getSessionUser(req)!;
      const validated = insertContactSchema.parse({
        ...req.body,
        userId: user.id,
      });
      const contact = await storage.createContact(validated);
      res.status(201).json(contact);
    } catch (error) {
      console.error("Error creating contact:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Validation failed", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create contact" });
    }
  });

  // ========== Quotes Routes ==========
  
  app.get("/api/quotes", requireAuth, async (req, res) => {
    try {
      const user = getSessionUser(req)!;
      const isAdmin = user.role === 'admin';
      const userId = isAdmin ? undefined : user.id;
      const quotes = await storage.getQuotes(userId);
      const quotesWithUsername = await addUsernameToRecords(quotes, isAdmin);
      res.json(quotesWithUsername);
    } catch (error) {
      console.error("Error fetching quotes:", error);
      res.status(500).json({ error: "Failed to fetch quotes" });
    }
  });

  app.get("/api/quotes/:id", requireAuth, async (req, res) => {
    try {
      const user = getSessionUser(req)!;
      const quote = await storage.getQuote(req.params.id);
      if (!quote) {
        return res.status(404).json({ error: "Quote not found" });
      }
      if (!checkOwnership(user, quote.userId)) {
        return res.status(403).json({ error: "Accesso non autorizzato" });
      }
      res.json(quote);
    } catch (error) {
      console.error("Error fetching quote:", error);
      res.status(500).json({ error: "Failed to fetch quote" });
    }
  });

  app.post("/api/quotes", requireAuth, async (req, res) => {
    try {
      const user = getSessionUser(req)!;
      const validated = insertQuoteSchema.parse({
        ...req.body,
        userId: user.id,
      });
      const quote = await storage.createQuote(validated);
      res.status(201).json(quote);
    } catch (error) {
      console.error("Error creating quote:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Validation failed", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create quote" });
    }
  });

  app.patch("/api/quotes/:id", requireAuth, async (req, res) => {
    try {
      const user = getSessionUser(req)!;
      const existingQuote = await storage.getQuote(req.params.id);
      if (!existingQuote) {
        return res.status(404).json({ error: "Quote not found" });
      }
      if (!checkOwnership(user, existingQuote.userId)) {
        return res.status(403).json({ error: "Accesso non autorizzato" });
      }
      
      const validated = updateQuoteSchema.parse(req.body);
      const quote = await storage.updateQuote(req.params.id, validated);
      res.json(quote);
    } catch (error) {
      console.error("Error updating quote:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Validation failed", details: error.errors });
      }
      res.status(500).json({ error: "Failed to update quote" });
    }
  });

  app.delete("/api/quotes/:id", requireAuth, async (req, res) => {
    try {
      const user = getSessionUser(req)!;
      const existingQuote = await storage.getQuote(req.params.id);
      if (!existingQuote) {
        return res.status(404).json({ error: "Quote not found" });
      }
      if (!checkOwnership(user, existingQuote.userId)) {
        return res.status(403).json({ error: "Accesso non autorizzato" });
      }
      
      await storage.deleteQuote(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting quote:", error);
      res.status(500).json({ error: "Failed to delete quote" });
    }
  });

  // ========== Sales Routes ==========
  
  app.get("/api/sales", requireAuth, async (req, res) => {
    try {
      const user = getSessionUser(req)!;
      const isAdmin = user.role === 'admin';
      const userId = isAdmin ? undefined : user.id;
      const sales = await storage.getSales(userId);
      const salesWithUsername = await addUsernameToRecords(sales, isAdmin);
      res.json(salesWithUsername);
    } catch (error) {
      console.error("Error fetching sales:", error);
      res.status(500).json({ error: "Failed to fetch sales" });
    }
  });

  app.get("/api/sales/:id", requireAuth, async (req, res) => {
    try {
      const user = getSessionUser(req)!;
      const sale = await storage.getSale(req.params.id);
      if (!sale) {
        return res.status(404).json({ error: "Sale not found" });
      }
      if (!checkOwnership(user, sale.userId)) {
        return res.status(403).json({ error: "Accesso non autorizzato" });
      }
      res.json(sale);
    } catch (error) {
      console.error("Error fetching sale:", error);
      res.status(500).json({ error: "Failed to fetch sale" });
    }
  });

  app.post("/api/sales", requireAuth, async (req, res) => {
    try {
      const user = getSessionUser(req)!;
      // Pre-process: convert empty strings to null for optional fields
      // clientId is required and cannot be null
      const body = {
        ...req.body,
        quoteId: req.body.quoteId || null,
        // Convert amount to string if number (decimal type), handle empty strings
        amount: req.body.amount != null && req.body.amount !== '' ? String(req.body.amount) : undefined,
        // Convert commission to string, default to "0" if empty
        commission: req.body.commission != null && req.body.commission !== '' ? String(req.body.commission) : "0",
      };
      const validated = insertSaleSchema.parse({
        ...body,
        userId: user.id,
      });
      const sale = await storage.createSale(validated);
      res.status(201).json(sale);
    } catch (error) {
      console.error("Error creating sale:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Validation failed", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create sale" });
    }
  });

  app.patch("/api/sales/:id", requireAuth, async (req, res) => {
    try {
      const user = getSessionUser(req)!;
      const existingSale = await storage.getSale(req.params.id);
      if (!existingSale) {
        return res.status(404).json({ error: "Sale not found" });
      }
      if (!checkOwnership(user, existingSale.userId)) {
        return res.status(403).json({ error: "Accesso non autorizzato" });
      }
      
      // Pre-process: convert empty strings to null for optional fields, handle numeric fields
      const body = {
        ...req.body,
        ...(req.body.quoteId !== undefined && { quoteId: req.body.quoteId || null }),
        ...(req.body.amount !== undefined && { 
          amount: req.body.amount != null && req.body.amount !== '' ? String(req.body.amount) : existingSale.amount 
        }),
        ...(req.body.commission !== undefined && { 
          commission: req.body.commission != null && req.body.commission !== '' ? String(req.body.commission) : "0" 
        }),
      };
      const validated = updateSaleSchema.parse(body);
      const sale = await storage.updateSale(req.params.id, validated);
      res.json(sale);
    } catch (error) {
      console.error("Error updating sale:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Validation failed", details: error.errors });
      }
      res.status(500).json({ error: "Failed to update sale" });
    }
  });

  app.delete("/api/sales/:id", requireAuth, async (req, res) => {
    try {
      const user = getSessionUser(req)!;
      const existingSale = await storage.getSale(req.params.id);
      if (!existingSale) {
        return res.status(404).json({ error: "Sale not found" });
      }
      if (!checkOwnership(user, existingSale.userId)) {
        return res.status(403).json({ error: "Accesso non autorizzato" });
      }
      
      await storage.deleteSale(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting sale:", error);
      res.status(500).json({ error: "Failed to delete sale" });
    }
  });

  // ========== Users Routes (Admin only) ==========
  
  app.get("/api/users", requireAuth, requireRole('admin'), async (req, res) => {
    try {
      const users = await storage.getAllUsers();
      // Don't send passwords
      const safeUsers = users.map(({ password, ...user }) => user);
      res.json(safeUsers);
    } catch (error) {
      console.error("Error fetching users:", error);
      res.status(500).json({ error: "Failed to fetch users" });
    }
  });

  app.post("/api/users", requireAuth, requireRole('admin'), async (req, res) => {
    try {
      const validated = registerSchema.parse(req.body);
      
      // Check if email already exists
      const existingUser = await storage.getUserByEmail(validated.email);
      if (existingUser) {
        return res.status(400).json({ error: "Email già in uso" });
      }
      
      // Hash password and create user
      const hashedPassword = await hashPassword(validated.password);
      const user = await storage.createUser({
        ...validated,
        password: hashedPassword,
      });
      
      // Don't send password back
      const { password, ...safeUser } = user;
      res.status(201).json(safeUser);
    } catch (error) {
      console.error("Error creating user:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Dati non validi", details: error.errors });
      }
      res.status(500).json({ error: "Errore durante la creazione dell'utente" });
    }
  });

  app.patch("/api/users/:id", requireAuth, requireRole('admin'), async (req, res) => {
    try {
      const validated = updateUserSchema.parse(req.body);
      
      // If password is being updated, hash it
      if (validated.password) {
        validated.password = await hashPassword(validated.password);
      }
      
      const user = await storage.updateUser(req.params.id, validated);
      if (!user) {
        return res.status(404).json({ error: "Utente non trovato" });
      }
      
      // Don't send password back
      const { password, ...safeUser } = user;
      res.json(safeUser);
    } catch (error) {
      console.error("Error updating user:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Dati non validi", details: error.errors });
      }
      res.status(500).json({ error: "Errore durante l'aggiornamento dell'utente" });
    }
  });

  app.delete("/api/users/:id", requireAuth, requireRole('admin'), async (req, res) => {
    try {
      const currentUser = getSessionUser(req)!;
      
      // Prevent admin from deleting themselves
      if (currentUser.id === req.params.id) {
        return res.status(400).json({ error: "Non puoi eliminare il tuo account" });
      }
      
      const success = await storage.deleteUser(req.params.id);
      if (!success) {
        return res.status(404).json({ error: "Utente non trovato" });
      }
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting user:", error);
      res.status(500).json({ error: "Errore durante l'eliminazione dell'utente" });
    }
  });

  // ========== Targets Routes (Admin only) ==========
  
  app.get("/api/targets", requireAuth, requireRole('admin'), async (req, res) => {
    try {
      const user = getSessionUser(req)!;
      const targets = await storage.getTargets(user.id);
      res.json(targets);
    } catch (error) {
      console.error("Error fetching targets:", error);
      res.status(500).json({ error: "Failed to fetch targets" });
    }
  });

  app.get("/api/targets/current", requireAuth, async (req, res) => {
    try {
      const user = getSessionUser(req)!;
      const target = await storage.getCurrentTarget(user.id);
      res.json(target || null);
    } catch (error) {
      console.error("Error fetching current target:", error);
      res.status(500).json({ error: "Failed to fetch current target" });
    }
  });

  app.post("/api/targets", requireAuth, requireRole('admin'), async (req, res) => {
    try {
      const user = getSessionUser(req)!;
      // Pre-process: convert salesAmountTarget to string if number
      const body = {
        ...req.body,
        salesAmountTarget: req.body.salesAmountTarget != null 
          ? String(req.body.salesAmountTarget) 
          : undefined,
      };
      const validated = insertTargetSchema.parse({
        ...body,
        userId: user.id,
      });
      const target = await storage.createTarget(validated);
      res.status(201).json(target);
    } catch (error) {
      console.error("Error creating target:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Validation failed", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create target" });
    }
  });

  app.patch("/api/targets/:id", requireAuth, requireRole('admin'), async (req, res) => {
    try {
      // Pre-process: convert salesAmountTarget to string if number
      const body = {
        ...req.body,
        ...(req.body.salesAmountTarget != null && { 
          salesAmountTarget: String(req.body.salesAmountTarget) 
        }),
      };
      const validated = updateTargetSchema.parse(body);
      const target = await storage.updateTarget(req.params.id, validated);
      if (!target) {
        return res.status(404).json({ error: "Target not found" });
      }
      res.json(target);
    } catch (error) {
      console.error("Error updating target:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Validation failed", details: error.errors });
      }
      res.status(500).json({ error: "Failed to update target" });
    }
  });

  // ========== Pipeline Stages Routes (Admin only) ==========
  
  app.get("/api/pipeline-stages", requireAuth, async (req, res) => {
    try {
      const stages = await storage.getPipelineStages();
      res.json(stages);
    } catch (error) {
      console.error("Error fetching pipeline stages:", error);
      res.status(500).json({ error: "Failed to fetch pipeline stages" });
    }
  });

  app.post("/api/pipeline-stages", requireAuth, requireRole('admin'), async (req, res) => {
    try {
      const validated = insertPipelineStageSchema.parse(req.body);
      const stage = await storage.createPipelineStage(validated);
      res.status(201).json(stage);
    } catch (error) {
      console.error("Error creating pipeline stage:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Validation failed", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create pipeline stage" });
    }
  });

  app.patch("/api/pipeline-stages/:id", requireAuth, requireRole('admin'), async (req, res) => {
    try {
      const validated = updatePipelineStageSchema.parse(req.body);
      const stage = await storage.updatePipelineStage(req.params.id, validated);
      if (!stage) {
        return res.status(404).json({ error: "Pipeline stage not found" });
      }
      res.json(stage);
    } catch (error) {
      console.error("Error updating pipeline stage:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Validation failed", details: error.errors });
      }
      res.status(500).json({ error: "Failed to update pipeline stage" });
    }
  });

  app.delete("/api/pipeline-stages/:id", requireAuth, requireRole('admin'), async (req, res) => {
    try {
      const success = await storage.deletePipelineStage(req.params.id);
      if (!success) {
        return res.status(404).json({ error: "Pipeline stage not found" });
      }
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting pipeline stage:", error);
      res.status(500).json({ error: "Failed to delete pipeline stage" });
    }
  });

  return httpServer;
}
