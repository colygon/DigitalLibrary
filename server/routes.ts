import type { Express } from "express";
import { createServer, type Server } from "http";
import { setupAuth } from "./auth";
import { storage } from "./storage";
import { insertEventSchema, insertTicketSchema } from "@shared/schema";

export function registerRoutes(app: Express): Server {
  setupAuth(app);

  app.get("/api/events", async (req, res) => {
    const events = await storage.getEvents();
    res.json(events);
  });

  app.get("/api/events/:id", async (req, res) => {
    const event = await storage.getEvent(parseInt(req.params.id));
    if (!event) return res.status(404).send("Event not found");
    res.json(event);
  });

  app.post("/api/events", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    
    const parsed = insertEventSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).send(parsed.error.message);
    
    const event = await storage.createEvent({
      ...parsed.data,
      userId: req.user.id,
    });
    res.status(201).json(event);
  });

  app.get("/api/events/:id/ticket", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    
    const ticket = await storage.getTicket(
      parseInt(req.params.id),
      req.user.id
    );
    if (!ticket) return res.sendStatus(404);
    res.json(ticket);
  });

  app.post("/api/events/:id/register", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);

    const event = await storage.getEvent(parseInt(req.params.id));
    if (!event) return res.status(404).send("Event not found");

    const existingTicket = await storage.getTicket(event.id, req.user.id);
    if (existingTicket) return res.status(400).send("Already registered");

    const ticket = await storage.createTicket({
      eventId: event.id,
      userId: req.user.id,
      status: "registered"
    });
    
    res.status(201).json(ticket);
  });

  const httpServer = createServer(app);
  return httpServer;
}
