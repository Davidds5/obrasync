import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { TokenPayload, USER_ROLES } from "@/types";
import prisma, { prismaAdmin } from "@/lib/prisma";
import "@/lib/env";

const rawJwtSecret = process.env.JWT_SECRET;
if (!rawJwtSecret || rawJwtSecret.length < 32) {
  throw new Error("FATAL: JWT_SECRET environment variable is missing or shorter than 32 characters. The application cannot start securely.");
}
const JWT_SECRET: string = rawJwtSecret;
const AUTH_COOKIE_NAME = "obrasync_session";

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function comparePassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function signToken(payload: TokenPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "7d" });
}

export function verifyToken(token: string): TokenPayload | null {
  try {
    return (jwt.verify(token, JWT_SECRET) as unknown) as TokenPayload;
  } catch {
    return null;
  }
}

export async function setSessionCookie(token: string) {
  const cookieStore = await cookies();
  cookieStore.set(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7, // 7 dias
  });
}

export async function clearSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.set(AUTH_COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

export async function getCurrentUser(): Promise<TokenPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return null;
  
  const payload = verifyToken(token);
  if (!payload || !payload.userId) return null;

  // 🛡️ Validação de Revogação de Sessão em Banco (tokenVersion) e Tenant Status
  const dbUser = await prisma.user.findUnique({
    where: { id: payload.userId },
    select: {
      tokenVersion: true,
      status: true,
      tenantId: true,
      tenant: {
        select: {
          id: true,
          status: true,
          pastDueSince: true,
        },
      },
    },
  });

  if (!dbUser || dbUser.status !== "ACTIVE") {
    return null;
  }

  // Se o token possui tokenVersion gravado e é diferente da versão atual no banco, a sessão foi revogada
  if (
    payload.tokenVersion !== undefined &&
    payload.tokenVersion !== dbUser.tokenVersion
  ) {
    return null;
  }

  // 🛡️ Tratamento de PAST_DUE com período de graça de 7 dias e EXPIRED/BLOCKED
  if (dbUser.tenant) {
    const tenant = dbUser.tenant;
    if (tenant.status === "BLOCKED" || tenant.status === "EXPIRED") {
      return null;
    }

    if (tenant.status === "PAST_DUE") {
      const pastDueSince = tenant.pastDueSince ? new Date(tenant.pastDueSince) : new Date();
      const gracePeriodMs = 7 * 24 * 60 * 60 * 1000; // 7 dias de tolerância
      if (Date.now() - pastDueSince.getTime() > gracePeriodMs) {
        // Tolerância expirada: bloqueia como EXPIRED
        await prismaAdmin.tenant.update({
          where: { id: tenant.id },
          data: { status: "EXPIRED" },
        });
        return null;
      }
    }
  }

  return payload;
}

export async function revokeAllUserSessions(userId: string): Promise<void> {
  await prismaAdmin.user.update({
    where: { id: userId },
    data: {
      tokenVersion: {
        increment: 1,
      },
    },
  });
}

/**
 * 🛡️ Helper de Segurança Super Admin
 * Valida se a sessão atual pertence a um usuário com role SUPER_ADMIN.
 * Retorna o payload do usuário autenticado ou null caso não seja Super Admin.
 */
export async function requireSuperAdmin(): Promise<TokenPayload | null> {
  const user = await getCurrentUser();
  if (!user || user.role !== USER_ROLES.SUPER_ADMIN) {
    return null;
  }
  return user;
}

export async function getTenantContext() {
  const user = await getCurrentUser();
  if (!user || !user.tenantId) {
    return null;
  }

  const tenant = await prisma.tenant.findUnique({
    where: { id: user.tenantId },
    include: {
      users: {
        select: { id: true, name: true, email: true, role: true, status: true },
      },
    },
  });

  if (!tenant) {
    return null;
  }

  // 🛡️ Validação de Status do Escritório (BLOCKED / EXPIRED)
  if (tenant.status === "BLOCKED") {
    throw new Error("ACCOUNT_BLOCKED");
  }

  // 🛡️ Tratamento de PAST_DUE com período de graça de 7 dias
  if (tenant.status === "PAST_DUE") {
    const pastDueSince = tenant.pastDueSince ? new Date(tenant.pastDueSince) : new Date();
    const gracePeriodMs = 7 * 24 * 60 * 60 * 1000; // 7 dias de tolerância
    if (Date.now() - pastDueSince.getTime() > gracePeriodMs) {
      // Período de graça esgotado: bloqueia como EXPIRED
      await prismaAdmin.tenant.update({
        where: { id: tenant.id },
        data: { status: "EXPIRED" },
      });
      throw new Error("TRIAL_EXPIRED");
    }
  }

  // Verifica expiração de trial
  if (
    tenant.status === "EXPIRED" ||
    (tenant.status === "TRIAL" && tenant.trialEndsAt && new Date(tenant.trialEndsAt) < new Date())
  ) {
    throw new Error("TRIAL_EXPIRED");
  }

  return { user, tenant };
}
