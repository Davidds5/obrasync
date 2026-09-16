import { NextRequest } from "next/server";
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

interface RateLimitStore {
  [key: string]: {
    count: number;
    resetTime: number;
  };
}

// Fallback em memória (para desenvolvimento local ou caso Upstash não esteja configurado)
const rateLimitMap: RateLimitStore = {};

if (typeof setInterval !== "undefined") {
  setInterval(() => {
    const now = Date.now();
    for (const ip in rateLimitMap) {
      if (rateLimitMap[ip].resetTime < now) {
        delete rateLimitMap[ip];
      }
    }
  }, 5 * 60 * 1000);
}

// Inicializa cliente Upstash Redis se as variáveis existirem no ambiente
const redisUrl = process.env.UPSTASH_REDIS_REST_URL;
const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN;

const redis =
  redisUrl && redisToken
    ? new Redis({
        url: redisUrl,
        token: redisToken,
      })
    : null;

export interface RateLimitOptions {
  limit?: number; // Máximo de requisições
  windowMs?: number; // Janela de tempo em milissegundos
}

/**
 * Função de Rate Limiting Distribuído (Upstash Redis) com Fallback In-Memory Local
 */
export async function checkRateLimit(
  req: NextRequest,
  options: RateLimitOptions = {}
): Promise<{ allowed: boolean; remaining: number; resetTime: number }> {
  const limit = options.limit || 30;
  const windowMs = options.windowMs || 60 * 1000;
  const windowSeconds = Math.max(1, Math.floor(windowMs / 1000));

  // Obter IP do cliente via headers de proxy (Render, Cloudflare, AWS)
  const forwardedFor = req.headers.get("x-forwarded-for");
  const ip = forwardedFor ? forwardedFor.split(",")[0].trim() : "anonymous-client";

  // 1. Se Upstash Redis estiver configurado, usa rate limit distribuído multi-instâncias
  if (redis) {
    try {
      const ratelimit = new Ratelimit({
        redis,
        limiter: Ratelimit.slidingWindow(limit, `${windowSeconds} s`),
        analytics: false,
        prefix: "@obrasync/ratelimit",
      });

      const { success, remaining, reset } = await ratelimit.limit(ip);
      return {
        allowed: success,
        remaining,
        resetTime: reset,
      };
    } catch (err) {
      console.warn("[RateLimit] Falha temporária no Upstash Redis. Usando fallback in-memory:", err);
    }
  }

  // 2. Fallback In-Memory (quando sem Redis ou em oscilações)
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
