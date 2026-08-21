import { NextRequest, NextResponse } from "next/server";

interface RateLimitStore {
  [key: string]: {
    count: number;
    resetTime: number;
  };
}

// Armazenamento em memória (Token Bucket com limpeza periódica)
const rateLimitMap: RateLimitStore = {};

// Limpar chaves expiradas periodicamente a cada 5 minutos
setInterval(() => {
  const now = Date.now();
  for (const ip in rateLimitMap) {
    if (rateLimitMap[ip].resetTime < now) {
      delete rateLimitMap[ip];
    }
  }
}, 5 * 60 * 1000);

export interface RateLimitOptions {
  limit?: number; // Máximo de requisições
  windowMs?: number; // Janela de tempo em milissegundos
}

/**
 * Função de Rate Limiting por IP
 * Retorna { success: true } ou { success: false, response: NextResponse }
 */
export function checkRateLimit(
  req: NextRequest,
  options: RateLimitOptions = {}
): { allowed: boolean; remaining: number; resetTime: number } {
  const limit = options.limit || 30; // 30 reqs por padrão
  const windowMs = options.windowMs || 60 * 1000; // 1 minuto por padrão

  // Obter IP do cliente de headers de proxy (Render, Cloudflare, etc) ou fallback
  const forwardedFor = req.headers.get("x-forwarded-for");
  const ip = forwardedFor ? forwardedFor.split(",")[0].trim() : "anonymous-client";

  const now = Date.now();
  const record = rateLimitMap[ip];

  if (!record || record.resetTime < now) {
    rateLimitMap[ip] = {
      count: 1,
      resetTime: now + windowMs,
    };
    return {
      allowed: true,
      remaining: limit - 1,
      resetTime: now + windowMs,
    };
  }

  if (record.count >= limit) {
    return {
      allowed: false,
      remaining: 0,
      resetTime: record.resetTime,
    };
  }

  record.count += 1;
  return {
    allowed: true,
    remaining: limit - record.count,
    resetTime: record.resetTime,
  };
}
