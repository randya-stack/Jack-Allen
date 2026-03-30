/**
 * Simple file-based database for the prototype.
 * In production, replace with PostgreSQL/Supabase/PlanetScale.
 */

import fs from "fs";
import path from "path";

const DB_PATH = path.join(process.cwd(), ".data");
const USERS_FILE = path.join(DB_PATH, "users.json");

export interface User {
  id: string;
  email?: string;
  plan: "free" | "pro" | "payg";
  credits: number; // for payg plan
  isPro: boolean;
  stripeCustomerId?: string;
  stripeSubscriptionId?: string;
  dailyUsage: Record<string, number>; // date -> count
  totalUsage: number;
  createdAt: string;
}

function ensureDbDir() {
  if (!fs.existsSync(DB_PATH)) {
    fs.mkdirSync(DB_PATH, { recursive: true });
  }
}

function readUsers(): Record<string, User> {
  ensureDbDir();
  if (!fs.existsSync(USERS_FILE)) {
    return {};
  }
  try {
    const data = fs.readFileSync(USERS_FILE, "utf-8");
    return JSON.parse(data);
  } catch {
    return {};
  }
}

function writeUsers(users: Record<string, User>): void {
  ensureDbDir();
  fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));
}

export function getUser(userId: string): User | null {
  const users = readUsers();
  return users[userId] ?? null;
}

export function getOrCreateUser(userId: string): User {
  const users = readUsers();
  if (!users[userId]) {
    users[userId] = {
      id: userId,
      plan: "free",
      credits: 0,
      isPro: false,
      dailyUsage: {},
      totalUsage: 0,
      createdAt: new Date().toISOString(),
    };
    writeUsers(users);
  }
  return users[userId];
}

export function updateUser(userId: string, updates: Partial<User>): User {
  const users = readUsers();
  users[userId] = { ...users[userId], ...updates };
  writeUsers(users);
  return users[userId];
}

export function getTodayKey(): string {
  return new Date().toISOString().split("T")[0];
}

export function getUserDailyUsage(userId: string): number {
  const user = getOrCreateUser(userId);
  const today = getTodayKey();
  return user.dailyUsage[today] ?? 0;
}

export function incrementUsage(userId: string): User {
  const user = getOrCreateUser(userId);
  const today = getTodayKey();
  const updated = {
    ...user,
    dailyUsage: {
      ...user.dailyUsage,
      [today]: (user.dailyUsage[today] ?? 0) + 1,
    },
    totalUsage: user.totalUsage + 1,
  };
  return updateUser(userId, updated);
}

export function decrementCredits(userId: string): User {
  const user = getOrCreateUser(userId);
  return updateUser(userId, { credits: Math.max(0, user.credits - 1) });
}

export function addCredits(userId: string, amount: number): User {
  const user = getOrCreateUser(userId);
  return updateUser(userId, { credits: user.credits + amount });
}

export function activatePro(
  userId: string,
  stripeCustomerId: string,
  stripeSubscriptionId: string
): User {
  return updateUser(userId, {
    plan: "pro",
    isPro: true,
    stripeCustomerId,
    stripeSubscriptionId,
  });
}

export function deactivatePro(userId: string): User {
  return updateUser(userId, {
    plan: "free",
    isPro: false,
    stripeSubscriptionId: undefined,
  });
}

export const FREE_DAILY_LIMIT = parseInt(
  process.env.FREE_REQUESTS_PER_DAY ?? "5"
);

export function canUserGenerate(userId: string): {
  allowed: boolean;
  reason?: string;
  remaining?: number;
} {
  const user = getOrCreateUser(userId);

  if (user.isPro) {
    return { allowed: true };
  }

  if (user.plan === "payg" && user.credits > 0) {
    return { allowed: true, remaining: user.credits };
  }

  const dailyUsage = getUserDailyUsage(userId);
  if (dailyUsage < FREE_DAILY_LIMIT) {
    return {
      allowed: true,
      remaining: FREE_DAILY_LIMIT - dailyUsage,
    };
  }

  return {
    allowed: false,
    reason: `Free tier limit reached (${FREE_DAILY_LIMIT}/day). Upgrade to Pro or buy credits to continue.`,
  };
}
