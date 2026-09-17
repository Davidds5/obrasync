import { NextResponse } from "next/server";

export interface ApiErrorOptions {
  status?: number;
  logMessage?: string;
  context?: Record<string, unknown>;
}

/**
 * Retorna uma resposta de erro HTTP sanitizada e segura.
 * Em produção, omite detalhes de stack trace, SQL e erros internos do Prisma
 * prevenindo Information Exposure (CWE-209 / OWASP Top 10).
 */
export function handleApiError(
  error: unknown,
  userMessage: string = "Ocorreu um erro interno no servidor.",
  options: ApiErrorOptions = {}
) {
  const status = options.status || 500;
  const isDev = process.env.NODE_ENV === "development";
  const errorMessage = error instanceof Error ? error.message : String(error);

  // Log completo no console do servidor (Render/Cloudwatch)
  console.error(`[API Error ${status}] ${options.logMessage || userMessage}:`, error);

  return NextResponse.json(
    {
      error: userMessage,
      ...(isDev && { details: errorMessage }),
    },
    { status }
  );
}
