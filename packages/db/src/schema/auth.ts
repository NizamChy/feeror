import { boolean, pgEnum, pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { id, timestamps } from "./_shared.ts";

export const userRole = pgEnum("user_role", ["customer", "staff", "manager", "admin"]);

// Shape follows Better Auth's core schema (Better Auth uses text ids).
export const users = pgTable("users", {
  id: text().primaryKey(),
  name: text().notNull(),
  email: text().notNull().unique(),
  emailVerified: boolean().notNull().default(false),
  image: text(),
  phone: text().unique(),
  role: userRole().notNull().default("customer"),
  banned: boolean().notNull().default(false),
  ...timestamps,
});

export const sessions = pgTable("sessions", {
  id: text().primaryKey(),
  userId: text()
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  token: text().notNull().unique(),
  expiresAt: timestamp({ withTimezone: true }).notNull(),
  ipAddress: text(),
  userAgent: text(),
  ...timestamps,
});

export const accounts = pgTable("accounts", {
  id: text().primaryKey(),
  userId: text()
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  accountId: text().notNull(),
  providerId: text().notNull(),
  accessToken: text(),
  refreshToken: text(),
  idToken: text(),
  accessTokenExpiresAt: timestamp({ withTimezone: true }),
  refreshTokenExpiresAt: timestamp({ withTimezone: true }),
  scope: text(),
  password: text(),
  ...timestamps,
});

export const verifications = pgTable("verifications", {
  id: text().primaryKey(),
  identifier: text().notNull(),
  value: text().notNull(),
  expiresAt: timestamp({ withTimezone: true }).notNull(),
  ...timestamps,
});

export const addresses = pgTable("addresses", {
  id: id(),
  userId: text()
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  fullName: text().notNull(),
  phone: text().notNull(),
  division: text().notNull(),
  district: text().notNull(),
  area: text().notNull(),
  line1: text().notNull(),
  postcode: text(),
  isDefault: boolean().notNull().default(false),
  ...timestamps,
});
