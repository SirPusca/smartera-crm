import { Request, Response, NextFunction } from "express";
import bcrypt from "bcrypt";
import { storage } from "./storage";

declare module "express-session" {
  interface SessionData {
    user: {
      id: string;
      username: string;
      fullName: string;
      email: string;
      role: string;
    };
  }
}

export interface AuthUser {
  id: string;
  username: string;
  fullName: string;
  email: string;
  role: string;
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (!req.session.user) {
    return res.status(401).json({ error: "Non autenticato" });
  }
  next();
}

export function requireRole(...roles: string[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.session.user) {
      return res.status(401).json({ error: "Non autenticato" });
    }
    if (!roles.includes(req.session.user.role)) {
      return res.status(403).json({ error: "Accesso non autorizzato" });
    }
    next();
  };
}

export async function hashPassword(password: string): Promise<string> {
  const saltRounds = 10;
  return bcrypt.hash(password, saltRounds);
}

export async function verifyPassword(
  password: string,
  hashedPassword: string
): Promise<boolean> {
  return bcrypt.compare(password, hashedPassword);
}

export async function seedAdminUser() {
  const adminEmail = "puscastanislav@gmail.com";
  
  try {
    const existingUser = await storage.getUserByEmail(adminEmail);
    
    if (!existingUser) {
      const hashedPassword = await hashPassword("Qwerty12345@!");
      
      await storage.createUser({
        username: "immobilclub",
        password: hashedPassword,
        fullName: "Immobilclub",
        email: adminEmail,
        role: "admin",
        phone: "",
      });
      
      console.log("Admin account created successfully");
    } else {
      console.log("Admin account already exists");
    }
  } catch (error) {
    console.error("Error seeding admin user:", error);
  }
}

export function getSessionUser(req: Request): AuthUser | null {
  return req.session.user || null;
}
