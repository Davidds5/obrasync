/**
 * Validação antecipada de variáveis de ambiente essenciais.
 * Em produção, falha imediatamente se faltar algum segredo crítico.
 */

const requiredProductionEnvVars = [
  "JWT_SECRET",
  "DATABASE_URL",
  "STRIPE_SECRET_KEY",
  "STRIPE_WEBHOOK_SECRET",
  "UPSTASH_REDIS_REST_URL",
  "UPSTASH_REDIS_REST_TOKEN",
] as const;

export function validateEnv() {
  const isProduction = process.env.NODE_ENV === "production";
  const isBuildPhase =
    process.env.NEXT_PHASE === "phase-production-build" ||
    process.env.npm_lifecycle_event === "build";
  const missing: string[] = [];

  for (const key of requiredProductionEnvVars) {
    const value = process.env[key];
    if (!value || value.trim() === "") {
      missing.push(key);
    }
  }

  // Alerta operacional caso CRON_SECRET não esteja configurado ou tenha menos de 32 caracteres
  const cronSecret = process.env.CRON_SECRET;
  if (!cronSecret || cronSecret.trim() === "") {
    if (!isBuildPhase) {
      console.warn(
        `[ENV WARNING] CRON_SECRET não configurado. Rotas de cron estarão desativadas por segurança até que o segredo seja definido.`
      );
    }
  } else if (cronSecret.length < 32) {
    if (isProduction && !isBuildPhase) {
      throw new Error(
        `[FATAL ENV] CRON_SECRET deve conter no mínimo 32 caracteres para garantir a segurança em produção.`
      );
    } else {
      console.warn(
        `[ENV WARNING] CRON_SECRET possui menos de 32 caracteres. Recomenda-se gerar com: openssl rand -hex 32`
      );
    }
  }

  // Validação opcional de SEED_ADMIN_PASSWORD
  const seedAdminPassword = process.env.SEED_ADMIN_PASSWORD;
  if (seedAdminPassword && seedAdminPassword.trim().length < 12) {
    console.warn(
      `[ENV WARNING] SEED_ADMIN_PASSWORD possui menos de 12 caracteres. Recomenda-se uma senha com no mínimo 12 caracteres.`
    );
  }

  const jwtSecret = process.env.JWT_SECRET;
  if (jwtSecret && jwtSecret.length < 32) {
    if (isProduction && !isBuildPhase) {
      throw new Error(
        `[FATAL ENV] JWT_SECRET deve conter no mínimo 32 caracteres para garantir a segurança da criptografia em produção.`
      );
    } else {
      console.warn(
        `[ENV WARNING] JWT_SECRET possui menos de 32 caracteres. Recomenda-se gerar uma chave com no mínimo 32 caracteres.`
      );
    }
  }

  if (missing.length > 0) {
    if (isBuildPhase) {
      console.warn(
        `[ENV WARNING - BUILD PHASE] Algumas variáveis de ambiente não foram detectadas durante a compilação:\n  - ${missing.join(
          "\n  - "
        )}\nCertifique-se de configurá-las no painel do seu host (ex: Vercel) para execução em produção.`
      );
    } else if (isProduction) {
      throw new Error(
        `[FATAL ENV ERROR] As seguintes variáveis de ambiente obrigatórias estão ausentes em produção:\n  - ${missing.join(
          "\n  - "
        )}\nPor favor configure-as antes de iniciar a aplicação.`
      );
    }
  }
}

// Nota: validateEnv() é exportado para validação sob demanda nos handlers de rotas e rate limit,
// evitando que exceções não tratadas no nível superior do módulo causem queda do runtime serverless
// e retornem respostas HTTP vazias sem corpo JSON.

export const env = {
  NODE_ENV: process.env.NODE_ENV || "development",
  DATABASE_URL: process.env.DATABASE_URL || "",
  DIRECT_URL: process.env.DIRECT_URL || "",
  JWT_SECRET: process.env.JWT_SECRET || "",
  CRON_SECRET: process.env.CRON_SECRET || "",
  SEED_ADMIN_PASSWORD: process.env.SEED_ADMIN_PASSWORD || "",
  STRIPE_SECRET_KEY: process.env.STRIPE_SECRET_KEY || "",
  STRIPE_WEBHOOK_SECRET: process.env.STRIPE_WEBHOOK_SECRET || "",
  RESEND_API_KEY: process.env.RESEND_API_KEY || "",
  CLOUDINARY_CLOUD_NAME: process.env.CLOUDINARY_CLOUD_NAME || "",
  CLOUDINARY_API_KEY: process.env.CLOUDINARY_API_KEY || "",
  CLOUDINARY_API_SECRET: process.env.CLOUDINARY_API_SECRET || "",
  UPSTASH_REDIS_REST_URL: process.env.UPSTASH_REDIS_REST_URL || "",
  UPSTASH_REDIS_REST_TOKEN: process.env.UPSTASH_REDIS_REST_TOKEN || "",
  NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
};

