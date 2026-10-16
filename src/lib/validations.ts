import { z } from "zod";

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
  startDateExpected: z.any().optional().nullable(),
  endDateExpected: z.any().optional().nullable(),
  coverImageUrl: z.string().url("URL da imagem de capa inválida.").optional().nullable().or(z.literal("")),
  stages: z
    .array(
      z.object({
        name: z.string().min(1, "Nome da etapa é obrigatório."),
        order: z.number().int().optional(),
        weight: z.number().int().positive().optional(),
        status: z.enum(["NOT_STARTED", "IN_PROGRESS", "COMPLETED", "DELAYED"]).optional(),
        completionPercent: z.number().min(0).max(100).optional(),
        dateExpectedStart: z.any().optional(),
        dateExpectedEnd: z.any().optional(),
      })
    )
    .optional()
    .nullable(),
});

export const updateProjectSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  address: z.string().trim().max(255).optional().nullable(),
  clientName: z.string().trim().max(100).optional().nullable(),
  clientEmail: z.string().trim().email("E-mail inválido.").optional().nullable().or(z.literal("")),
  clientPhone: z.string().trim().max(30).optional().nullable(),
  startDateExpected: z.any().optional(),
  endDateExpected: z.any().optional(),
  status: z.enum(["PLANNING", "IN_PROGRESS", "COMPLETED", "PAUSED"]).optional(),
  coverImageUrl: z.string().url().optional().nullable().or(z.literal("")),
  portalPin: z
    .string()
    .trim()
    .min(3, "O PIN deve ter no mínimo 3 caracteres.")
    .max(20, "O PIN deve ter no máximo 20 caracteres.")
    .optional()
    .nullable()
    .or(z.literal("")),
});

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
  stageId: z.string().cuid().optional().nullable().or(z.literal("")),
  images: z.array(z.string().url("URL de foto inválida.")).optional().default([]),
  visibleToClient: z.boolean().optional().default(true),
});
