import { NextRequest } from "next/server";
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

interface RateLimitStore {
  [key: string]: {
    count: number;
    resetTime: number;
  };
}

const isProduction = process.env.NODE_ENV === "production";

// Fallback em memória (EXCLUSIVO para desenvolvimento local)
const rateLimitMap: RateLimitStore = {};

if (!isProduction && typeof setInterval !== "undefined") {
  const cleanupTimer = setInterval(() => {
    const now = Date.now();
    for (const id in rateLimitMap) {
      if (rateLimitMap[id].resetTime < now) {
        delete rateLimitMap[id];
      }
    }
  }, 5 * 60 * 1000);
  if (cleanupTimer.unref) {
    cleanupTimer.unref();
  }
}

// Inicializa cliente Upstash Redis se as variáveis existirem no ambiente
const redisUrl = process.env.UPSTASH_REDIS_REST_URL;
const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN;

if (isProduction && (!redisUrl || !redisToken)) {
  console.warn(
    "[RateLimit WARNING] ⚠️ Upstash Redis NÃO está configurado em ambiente de produção (UPSTASH_REDIS_REST_URL ou UPSTASH_REDIS_REST_TOKEN ausente). O rate limiting distribuído está desativado e o fallback em memória está inativo em produção."
  );
}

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
  key?: string; // Identificador customizado (ex: token + IP)
}

/**
 * Obtém o IP confiável do cliente no ambiente de deploy da Vercel / Next.js.
 * Na infraestrutura da Vercel, o IP real é validado na borda (Edge Network)
 * e disponibilizado na propriedade nativa `req.ip` ou nos headers `x-vercel-ip` / `x-real-ip`.
 * O header `x-forwarded-for` só é considerado como último recurso em dev local,
 * pois pode conter valores arbitrários forjados pelo cliente quando não há proxy estrito.
 */
export function getTrustedClientIp(req: NextRequest): string {
  // 1. Runtime nativo da Vercel / Next.js
  if ((req as any).ip) {
    return (req as any).ip;
  }
  // 2. Header oficial e assinado pela borda da Vercel
  const vercelIp = req.headers.get("x-vercel-ip");
  if (vercelIp && vercelIp.trim()) {
    return vercelIp.trim();
  }
  // 3. Header real-ip de reverse proxy confiável
  const realIp = req.headers.get("x-real-ip");
  if (realIp && realIp.trim()) {
    return realIp.trim();
  }
  // 4. Fallback em dev/testes locais
  const forwardedFor = req.headers.get("x-forwarded-for");
  if (forwardedFor && forwardedFor.trim()) {
    return forwardedFor.split(",")[0].trim();
  }
  return "anonymous-client";
}

/**
 * Função de Rate Limiting Distribuído (Upstash Redis) com Fallback In-Memory em Dev
 */
export async function checkRateLimit(
  req: NextRequest,
  options: RateLimitOptions = {}
): Promise<{ allowed: boolean; remaining: number; resetTime: number }> {
  const limit = options.limit || 30;
  const windowMs = options.windowMs || 60 * 1000;
  const windowSeconds = Math.max(1, Math.floor(windowMs / 1000));

  // Identificador da requisição: usa chave customizada ou obtém IP confiável do cliente
  let identifier: string;
  if (options.key) {
    identifier = options.key;
  } else {
    identifier = getTrustedClientIp(req);
  }

  // 1. Se Upstash Redis estiver configurado, usa rate limit distribuído multi-instâncias
  if (redis) {
    try {
      const ratelimit = new Ratelimit({
        redis,
        limiter: Ratelimit.slidingWindow(limit, `${windowSeconds} s`),
        analytics: false,
        prefix: "@obrasync/ratelimit",
      });

      const { success, remaining, reset } = await ratelimit.limit(identifier);
      return {
        allowed: success,
        remaining,
        resetTime: reset,
      };
    } catch (err) {
      console.warn("[RateLimit] Falha temporária no Upstash Redis:", err);
      if (isProduction) {
        return {
          allowed: true,
          remaining: 1,
          resetTime: Date.now() + windowMs,
        };
      }
    }
  }

  // Em produção sem Upstash Redis, o fallback em memória não é utilizado
  if (isProduction) {
    return {
      allowed: true,
      remaining: limit,
      resetTime: Date.now() + windowMs,
    };
  }

  // 2. Fallback In-Memory (ativo exclusivamente em ambiente de desenvolvimento)
  const now = Date.now();
  const record = rateLimitMap[identifier];

  if (!record || record.resetTime < now) {
    rateLimitMap[identifier] = {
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
