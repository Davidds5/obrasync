import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { comparePassword, hashPassword, setSessionCookie, signToken } from "@/lib/auth";
import { USER_ROLES } from "@/types";
import { checkRateLimit } from "@/lib/rate-limit";
import { logPlatformAccess } from "@/lib/logger";
import { handleApiError, validateBody } from "@/lib/api-response";
import { authLoginSchema, authRegisterSchema } from "@/lib/validations";
import { TERMS_VERSION } from "@/lib/legal";

export async function POST(req: NextRequest) {
  try {
    // Limite estrito de 15 tentativas por minuto para login/cadastro (previne força bruta)
    const rate = await checkRateLimit(req, { limit: 15, windowMs: 60 * 1000 });
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Muitas tentativas em pouco tempo. Por favor, aguarde 1 minuto antes de tentar novamente." },
        { status: 429 }
      );
    }

    const rawBody = await req.json().catch(() => null);
    if (!rawBody || typeof rawBody !== "object") {
      return NextResponse.json({ error: "Corpo da requisição inválido ou ausente." }, { status: 400 });
    }

    const { action } = rawBody;

    // AÇÃO 1: REGISTRO DE NOVO ESCRITÓRIO/ARQUITETA (ONBOARDING)
    if (action === "register") {
      const validation = validateBody(authRegisterSchema, rawBody);
      if (!validation.success) {
        return validation.errorResponse;
      }

      const { officeName, slug, name, email, password } = validation.data;

      // Validar slug
      const cleanSlug = (slug || officeName)
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]/g, "-")
        .replace(/-+/g, "-");

      const existingTenant = await prisma.tenant.findUnique({
        where: { slug: cleanSlug },
      });

      if (existingTenant) {
        return NextResponse.json(
          { error: "Esse identificador de escritório (slug) já está em uso." },
          { status: 409 }
        );
      }

      const existingUser = await prisma.user.findUnique({
        where: { email: email.toLowerCase().trim() },
      });

      if (existingUser) {
        return NextResponse.json(
          { error: "Já existe uma conta cadastrada com este e-mail." },
          { status: 409 }
        );
      }

      const passwordHash = await hashPassword(password);

      // Criar Tenant e Usuário Dono (Owner) com registro de aceite LGPD
      const tenant = await prisma.tenant.create({
        data: {
          name: officeName,
          slug: cleanSlug,
          plan: "FREE",
          brandColor: "#0f172a",
          users: {
            create: {
              name,
              email: email.toLowerCase().trim(),
              passwordHash,
              role: USER_ROLES.OWNER,
              status: "ACTIVE",
              termsAcceptedAt: new Date(),
              termsVersion: TERMS_VERSION,
            },
          },
        },
        include: {
          users: true,
        },
      });

      const createdUser = tenant.users[0];
      const token = signToken({
        userId: createdUser.id,
        tenantId: tenant.id,
        email: createdUser.email,
        name: createdUser.name,
        role: createdUser.role,
        tokenVersion: createdUser.tokenVersion,
      });

      await setSessionCookie(token);

      // 📊 Registra log de acesso do primeiro cadastro/login do escritório
      logPlatformAccess({
        tenantId: tenant.id,
        userId: createdUser.id,
        role: createdUser.role,
        path: "/api/auth?action=register",
        ip: req.headers.get("x-forwarded-for")?.split(",")[0] || null,
        userAgent: req.headers.get("user-agent") || null,
      });

      return NextResponse.json({
        success: true,
        message: "Escritório cadastrado com sucesso!",
        user: {
          id: createdUser.id,
          name: createdUser.name,
          email: createdUser.email,
          role: createdUser.role,
          termsAcceptedAt: createdUser.termsAcceptedAt,
          termsVersion: createdUser.termsVersion,
        },
        tenant: {
          id: tenant.id,
          name: tenant.name,
          slug: tenant.slug,
        },
      });
    }

    // AÇÃO 2: LOGIN DA ARQUITETA / EQUIPE
    if (action === "login") {
      const validation = validateBody(authLoginSchema, rawBody);
      if (!validation.success) {
        return validation.errorResponse;
      }

      const { email, password } = validation.data;

      const user = await prisma.user.findUnique({
        where: { email: email.toLowerCase().trim() },
        include: { tenant: true },
      });

      // Super Admin não possui tenantId (tenantId: null)
      const isSuperAdmin = user?.role === USER_ROLES.SUPER_ADMIN;

      if (!user || !user.passwordHash || (!user.tenantId && !isSuperAdmin)) {
        return NextResponse.json(
          { error: "Credenciais inválidas. Verifique seu e-mail e senha." },
          { status: 401 }
        );
      }

      const isPasswordValid = await comparePassword(password, user.passwordHash);
      if (!isPasswordValid) {
        return NextResponse.json(
          { error: "Credenciais inválidas. Verifique seu e-mail e senha." },
          { status: 401 }
        );
      }

      // 🛡️ Validação de Status do Tenant (Ignorada para Super Admin)
      if (user.role !== USER_ROLES.SUPER_ADMIN && user.tenant) {
        if (user.tenant.status === "BLOCKED") {
          return NextResponse.json(
            { error: "Acesso bloqueado pela administração da plataforma. Entre em contato com o suporte." },
            { status: 403 }
          );
        }

        const isTrialExpired =
          user.tenant.status === "EXPIRED" ||
          (user.tenant.status === "TRIAL" &&
            user.tenant.trialEndsAt &&
            new Date(user.tenant.trialEndsAt) < new Date());

        if (isTrialExpired) {
          return NextResponse.json(
            { error: "Seu período de testes de 30 dias expirou. Entre em contato para assinar o plano PRO." },
            { status: 403 }
          );
        }
      }

      const token = signToken({
        userId: user.id,
        tenantId: user.tenantId,
        email: user.email,
        name: user.name,
        role: user.role,
        tokenVersion: user.tokenVersion,
      });

      await setSessionCookie(token);

      // 📊 Registra log de acesso do login
      logPlatformAccess({
        tenantId: user.tenantId,
        userId: user.id,
        role: user.role,
        path: "/api/auth?action=login",
        ip: req.headers.get("x-forwarded-for")?.split(",")[0] || null,
        userAgent: req.headers.get("user-agent") || null,
      });

      return NextResponse.json({
        success: true,
        message: "Login realizado com sucesso!",
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
        tenant: user.tenant,
      });
    }

    return NextResponse.json({ error: "Ação não suportada. Escolha 'register' ou 'login'." }, { status: 400 });
  } catch (error: unknown) {
    return handleApiError(error, "Erro interno no servidor de autenticação.");
  }
}
