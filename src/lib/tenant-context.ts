import { AsyncLocalStorage } from "async_hooks";

export interface TenantStorageContext {
  tenantId: string;
  userId?: string;
}

export const tenantStorage = new AsyncLocalStorage<TenantStorageContext>();

/**
 * Executa uma função dentro do escopo seguro de um tenant específico.
 * Qualquer query Prisma executada dentro desta callback terá o filtro de tenant injetado automaticamente.
 */
export function runWithTenant<T>(tenantId: string, fn: () => Promise<T>, userId?: string): Promise<T> {
  return tenantStorage.run({ tenantId, userId }, fn);
}

/**
 * Retorna o tenantId atual do contexto da requisição (se houver).
 */
export function getActiveTenantId(): string | undefined {
  return tenantStorage.getStore()?.tenantId;
}
