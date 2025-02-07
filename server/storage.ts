import createMemoryStore from "memorystore";
import session from "express-session";
import type { Event, InsertEvent, Ticket, InsertTicket, User, InsertUser } from "@shared/schema";

const MemoryStore = createMemoryStore(session);

export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  getEvents(): Promise<Event[]>;
  getEvent(id: number): Promise<Event | undefined>;
  createEvent(event: InsertEvent & { userId: number }): Promise<Event>;
  
  getTicket(eventId: number, userId: number): Promise<Ticket | undefined>;
  createTicket(ticket: InsertTicket & { eventId: number, userId: number }): Promise<Ticket>;
  
  sessionStore: session.SessionStore;
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private events: Map<number, Event>;
  private tickets: Map<string, Ticket>;
  private currentUserId: number;
  private currentEventId: number;
  private currentTicketId: number;
  public sessionStore: session.SessionStore;

  constructor() {
    this.users = new Map();
    this.events = new Map();
    this.tickets = new Map();
    this.currentUserId = 1;
    this.currentEventId = 1;
    this.currentTicketId = 1;
    this.sessionStore = new MemoryStore({
      checkPeriod: 86400000,
    });
  }

  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.currentUserId++;
    const user = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getEvents(): Promise<Event[]> {
    return Array.from(this.events.values());
  }

  async getEvent(id: number): Promise<Event | undefined> {
    return this.events.get(id);
  }

  async createEvent(event: InsertEvent & { userId: number }): Promise<Event> {
    const id = this.currentEventId++;
    const newEvent = { ...event, id };
    this.events.set(id, newEvent);
    return newEvent;
  }

  async getTicket(eventId: number, userId: number): Promise<Ticket | undefined> {
    const key = `${eventId}-${userId}`;
    return this.tickets.get(key);
  }

  async createTicket(ticket: InsertTicket & { eventId: number, userId: number }): Promise<Ticket> {
    const id = this.currentTicketId++;
    const key = `${ticket.eventId}-${ticket.userId}`;
    const newTicket = { ...ticket, id };
    this.tickets.set(key, newTicket);
    return newTicket;
  }
}

export const storage = new MemStorage();
