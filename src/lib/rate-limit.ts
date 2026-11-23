import { NextRequest } from "next/server";
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import { validateEnv } from "@/lib/env";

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
 * Obtém o IP confiável do cliente no ambiente de deploy da Vercel / Next.js 16.
 * 
 * 📌 INVESTIGAÇÃO TÉCNICA DAS FONTES (Next.js 16 + Vercel Edge):
 * 1. `req.ip`: REMOVIDO pelo Next.js a partir da versão 15.0.0 (não existe no Next.js 16).
 * 2. `x-vercel-ip`: NÃO EXISTE na Vercel (a Vercel documenta apenas headers de geolocalização como `x-vercel-ip-country`).
 * 3. `x-real-ip`: Fonte primária confiável na infraestrutura da Vercel. A borda da Vercel (Edge Proxy)
 *    sobrescreve este cabeçalho com o IP real da conexão de socket do cliente, impedindo spoofing via headers forjados.
 * 4. `x-vercel-forwarded-for`: Header interno da Vercel que também reflete o IP verificado pela borda.
 * 5. `x-forwarded-for`: Header padrão HTTP. Na Vercel, o IP real é mantido, mas em proxies encadeados pode
 *    haver múltiplos IPs separados por vírgula (usado como fallback pegando o primeiro IP ou o valor direto).
 */
export function getTrustedClientIp(req: NextRequest): string {
  // 1. x-real-ip: Injetado e garantido pela borda da Vercel (não pode ser forjado pelo cliente)
  const realIp = req.headers.get("x-real-ip");
  if (realIp && realIp.trim()) {
    return realIp.trim();
  }

  // 2. x-vercel-forwarded-for: Header específico da Vercel
  const vercelForwardedFor = req.headers.get("x-vercel-forwarded-for");
  if (vercelForwardedFor && vercelForwardedFor.trim()) {
    return vercelForwardedFor.split(",")[0].trim();
  }

  // 3. x-forwarded-for: Padrão proxy / fallback em desenvolvimento local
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

  // 🛡️ VULN-05: Em produção, o Upstash Redis é estritamente obrigatório para rate limiting distribuído
  if (isProduction && (!redisUrl || !redisToken)) {
    validateEnv();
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
