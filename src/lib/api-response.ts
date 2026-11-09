import { NextResponse } from "next/server";
import { ZodError, ZodType } from "zod";

export interface ApiErrorOptions {
  status?: number;
  logMessage?: string;
  context?: Record<string, unknown>;
}

/**
 * Trata erros do Zod e formata uma resposta HTTP 400 padronizada e legível.
 */
export function handleValidationError(error: ZodError) {
  const firstIssue = error.issues[0];
  const userMessage = firstIssue?.message || "Dados de requisição inválidos.";
  const details = error.issues.map((issue) => ({
    path: issue.path.join("."),
    message: issue.message,
    code: issue.code,
  }));

  return NextResponse.json(
    {
      error: userMessage,
      details,
    },
    { status: 400 }
  );
}

/**
 * Helper utilitário para validar com safeParse e retornar resposta imediata em caso de falha.
 */
export function validateBody<T>(schema: ZodType<T>, data: unknown): {
  success: true;
  data: T;
  errorResponse?: null;
} | {
  success: false;
  data?: null;
  errorResponse: NextResponse;
} {
  const result = schema.safeParse(data);
  if (!result.success) {
    return {
      success: false,
      errorResponse: handleValidationError(result.error),
    };
  }

  return {
    success: true,
    data: result.data,
  };
}

/**
 * Retorna uma resposta de erro HTTP sanitizada e segura.
 * Trata ZodError automaticamente se lançado.
 */
export function handleApiError(
  error: unknown,
  userMessage: string = "Ocorreu um erro interno no servidor.",
  options: ApiErrorOptions = {}
) {
  if (error instanceof ZodError) {
    return handleValidationError(error);
  }

  const status = options.status || 500;
  const isDev = process.env.NODE_ENV === "development";
  const errorMessage = error instanceof Error ? error.message : String(error);

  console.error(`[API Error ${status}] ${options.logMessage || userMessage}:`, error);

  return NextResponse.json(
    {
      error: userMessage,
      ...(isDev && { details: errorMessage }),
    },
    { status }
  );
}
