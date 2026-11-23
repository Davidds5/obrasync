import { z } from "zod";

/**
 * Validação de URL segura (HTTPS) e domínio Cloudinary
 */
export const cloudinaryUrlSchema = z
  .string()
  .trim()
  .url("URL inválida.")
  .refine(
    (url) => {
      try {
        const parsed = new URL(url);
        return (
          parsed.protocol === "https:" &&
          (parsed.hostname === "res.cloudinary.com" || parsed.hostname.endsWith(".cloudinary.com"))
        );
      } catch {
        return false;
      }
    },
    {
      message: "A URL deve ser segura (HTTPS) e hospedada no Cloudinary (res.cloudinary.com).",
    }
  );

export const coverImageUrlSchema = z
  .string()
  .trim()
  .url("URL da imagem de capa inválida.")
  .refine(
    (url) => {
      try {
        const parsed = new URL(url);
        return (
          parsed.protocol === "https:" &&
          (parsed.hostname === "res.cloudinary.com" || parsed.hostname.endsWith(".cloudinary.com"))
        );
      } catch {
        return false;
      }
    },
    {
      message: "A imagem de capa deve ser uma URL segura (HTTPS) hospedada no Cloudinary.",
    }
  )
  .optional()
  .nullable()
  .or(z.literal(""));

// -------------------------------------------------------------
// 🔐 AUTH SCHEMAS (/api/auth & /api/account)
// -------------------------------------------------------------

export const authRegisterSchema = z.object({
  action: z.literal("register"),
  officeName: z
    .string()
    .trim()
    .min(2, "O nome do escritório deve ter pelo menos 2 caracteres.")
    .max(100, "O nome do escritório pode ter no máximo 100 caracteres."),
  slug: z
    .string()
    .trim()
    .max(100)
    .optional()
    .nullable()
    .or(z.literal("")),
  name: z
    .string()
    .trim()
    .min(2, "Seu nome deve ter pelo menos 2 caracteres.")
    .max(100, "Seu nome pode ter no máximo 100 caracteres."),
  email: z
    .string()
    .trim()
    .email("E-mail inválido.")
    .max(150, "O e-mail pode ter no máximo 150 caracteres."),
  password: z
    .string()
    .min(10, "A senha deve ter no mínimo 10 caracteres.")
    .max(100, "A senha pode ter no máximo 100 caracteres."),
  acceptTerms: z.literal(true, {
    message: "Você deve ler e concordar com os Termos de Uso e a Política de Privacidade para criar uma conta.",
  }),
});

export const authLoginSchema = z.object({
  action: z.literal("login"),
  email: z
    .string()
    .trim()
    .email("E-mail inválido."),
  password: z
    .string()
    .min(1, "A senha é obrigatória."),
});

export const authActionSchema = z.discriminatedUnion("action", [
  authRegisterSchema,
  authLoginSchema,
]);

export const deleteAccountSchema = z
  .object({
    password: z.string().optional(),
    confirmationText: z.string().optional(),
  })
  .refine(
    (data) => (data.password && data.password.length > 0) || data.confirmationText === "EXCLUIR",
    {
      message: "Para confirmar a exclusão definitiva da sua conta, informe sua senha atual ou digite exatamente 'EXCLUIR'.",
    }
  );

// -------------------------------------------------------------
// 🏗️ PROJECTS SCHEMAS (/api/projects & /api/projects/[id])
// -------------------------------------------------------------

export const createProjectSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "O nome da obra deve ter pelo menos 2 caracteres.")
    .max(100, "O nome da obra pode ter no máximo 100 caracteres."),
  address: z.string().trim().max(255).optional().nullable(),
  clientName: z.string().trim().max(100).optional().nullable(),
  clientEmail: z
    .string()
    .trim()
    .email("E-mail do cliente inválido.")
    .optional()
    .nullable()
    .or(z.literal("")),
  clientPhone: z.string().trim().max(30).optional().nullable(),
  startDateExpected: z.union([z.string(), z.date()]).optional().nullable(),
  endDateExpected: z.union([z.string(), z.date()]).optional().nullable(),
  coverImageUrl: coverImageUrlSchema,
  portalPin: z
    .string()
    .trim()
    .min(3, "O PIN deve ter no mínimo 3 caracteres.")
    .max(20, "O PIN deve ter no máximo 20 caracteres.")
    .optional()
    .nullable()
    .or(z.literal("")),
  stages: z
    .array(
      z.object({
        name: z.string().min(1, "Nome da etapa é obrigatório."),
        order: z.number().int().optional(),
        weight: z.number().int().positive().optional(),
        status: z.enum(["NOT_STARTED", "IN_PROGRESS", "COMPLETED", "DELAYED"]).optional(),
        completionPercent: z.number().min(0).max(100).optional(),
        dateExpectedStart: z.union([z.string(), z.date()]).optional().nullable(),
        dateExpectedEnd: z.union([z.string(), z.date()]).optional().nullable(),
      })
    )
    .optional()
    .nullable(),
});

export const updateProjectSchema = z.object({
  name: z.string().trim().min(2, "Nome deve ter ao menos 2 caracteres.").max(100).optional(),
  address: z.string().trim().max(255).optional().nullable(),
  clientName: z.string().trim().max(100).optional().nullable(),
  clientEmail: z.string().trim().email("E-mail inválido.").optional().nullable().or(z.literal("")),
  clientPhone: z.string().trim().max(30).optional().nullable(),
  startDateExpected: z.union([z.string(), z.date()]).optional().nullable(),
  endDateExpected: z.union([z.string(), z.date()]).optional().nullable(),
  status: z.enum(["PLANNING", "IN_PROGRESS", "COMPLETED", "PAUSED"]).optional(),
  coverImageUrl: coverImageUrlSchema,
  portalPin: z
    .string()
    .trim()
    .min(3, "O PIN deve ter no mínimo 3 caracteres.")
    .max(20, "O PIN deve ter no máximo 20 caracteres.")
    .optional()
    .nullable()
    .or(z.literal("")),
  magicTokenExpiresAt: z.union([z.string(), z.date()]).optional().nullable(),
});

// -------------------------------------------------------------
// 📸 UPDATES SCHEMAS (/api/projects/[id]/updates)
// -------------------------------------------------------------

export const createProjectUpdateSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "O título deve ter pelo menos 2 caracteres.")
    .max(150, "O título pode ter no máximo 150 caracteres."),
  description: z
    .string()
    .trim()
    .min(2, "A descrição deve ter pelo menos 2 caracteres."),
  stageId: z.string().trim().optional().nullable().or(z.literal("")),
  images: z.array(z.string().url("URL de foto inválida.")).optional().default([]),
  photos: z.array(z.string().url("URL de foto inválida.")).optional(),
  visibleToClient: z.boolean().optional().default(true),
});

// -------------------------------------------------------------
// 📅 STAGES SCHEMAS (/api/projects/[id]/stages)
// -------------------------------------------------------------

export const createStageSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "O nome da etapa é obrigatório.")
    .max(100, "O nome da etapa pode ter no máximo 100 caracteres."),
  weight: z
    .coerce
    .number()
    .int("O peso deve ser um número inteiro.")
    .positive("O peso deve ser maior que zero.")
    .optional()
    .default(1),
  dateExpectedStart: z.union([z.string(), z.date()]).optional().nullable(),
  dateExpectedEnd: z.union([z.string(), z.date()]).optional().nullable(),
});

export const updateStageSchema = z.object({
  stageId: z.string().min(1, "ID da etapa é obrigatório."),
  name: z.string().trim().min(1).max(100).optional(),
  weight: z.coerce.number().int().positive().optional(),
  status: z.enum(["NOT_STARTED", "IN_PROGRESS", "COMPLETED", "DELAYED"]).optional(),
  completionPercent: z.coerce.number().min(0).max(100).optional(),
  dateExpectedEnd: z.union([z.string(), z.date()]).optional().nullable(),
});

// -------------------------------------------------------------
// 📄 DOCUMENTS SCHEMAS (/api/projects/[id]/documents)
// -------------------------------------------------------------

export const createDocumentSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "O nome do documento é obrigatório.")
    .max(255, "O nome do documento pode ter no máximo 255 caracteres."),
  type: z
    .enum(["BLUEPRINT", "CONTRACT", "BUDGET", "REPORT", "OTHER"])
    .optional()
    .default("OTHER"),
  fileUrl: z
    .string()
    .trim()
    .url("URL do arquivo inválida."),
  fileSize: z
    .coerce
    .number()
    .int()
    .nonnegative()
    .optional()
    .nullable(),
});

// -------------------------------------------------------------
// 💳 BILLING SCHEMAS (/api/billing/checkout)
// -------------------------------------------------------------

export const billingCheckoutSchema = z.object({
  plan: z.string().optional().default("PRO"),
});

// -------------------------------------------------------------
// 🛡️ ADMIN SCHEMAS (/api/admin/*)
// -------------------------------------------------------------

export const adminBannerSchema = z.object({
  message: z
    .string()
    .trim()
    .min(2, "A mensagem do aviso deve ter ao menos 2 caracteres.")
    .max(500, "A mensagem do aviso pode ter no máximo 500 caracteres."),
  type: z.enum(["INFO", "AVISO", "URGENTE"]).optional().default("INFO"),
});

export const adminBlockTenantSchema = z.object({
  block: z.boolean().optional().default(true),
});

export const adminExtendTrialSchema = z.object({
  days: z
    .coerce
    .number()
    .int("Quantidade de dias deve ser um número inteiro.")
    .min(1, "Extensão mínima é de 1 dia.")
    .max(365, "Extensão máxima é de 365 dias.")
    .optional()
    .default(30),
});
