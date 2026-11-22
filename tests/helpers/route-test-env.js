const ts = require("typescript");
const fs = require("fs");
const path = require("path");
const Module = require("module");
const { AsyncLocalStorage } = require("async_hooks");
const crypto = require("crypto");

// 1. Variáveis de ambiente padrão para testes
process.env.JWT_SECRET = "super-secret-jwt-key-with-at-least-32-chars-long";
process.env.CRON_SECRET = "super-secret-cron-token-32-chars-long!";
process.env.STRIPE_WEBHOOK_SECRET = "whsec_test_secret_for_mock_events";
process.env.NODE_ENV = "test";

// 2. Mock de Cookies para next/headers
let mockCookieStore = new Map();

function setSessionCookieValue(token) {
  mockCookieStore.set("obrasync_session", token);
}

function clearSessionCookies() {
  mockCookieStore.clear();
}

// 3. Mock do Stripe, Cloudinary e Email
const mockStripe = {
  subscriptions: {
    cancel: async (subId) => {
      if (subId === "sub_failing_stripe") {
        throw new Error("Stripe API down: connection refused");
      }
      if (subId === "sub_already_canceled") {
        throw new Error("No such subscription: sub_already_canceled (already canceled)");
      }
      return { id: subId, status: "canceled" };
    },
  },
  webhooks: {
    constructEvent: (rawBody, signature, secret) => {
      if (signature === "invalid_sig") {
        throw new Error("Invalid Stripe signature");
      }
      return JSON.parse(rawBody);
    },
  },
};

let pendingAssetCleanupRecords = [];
let mockCloudinaryAssetsDeleted = [];

const mockCloudinary = {
  deleteCloudinaryAsset: async (url, type) => {
    if (url.includes("fail_cloudinary")) {
      return false; // simula falha
    }
    mockCloudinaryAssetsDeleted.push({ url, type });
    return true;
  },
  extractPublicId: (url) => {
    const parts = url.split("/");
    const filename = parts[parts.length - 1];
    return filename.split(".")[0];
  },
};

const mockEmail = {
  sendTenantStatusEmail: async () => true,
  sendClientNewUpdateNotification: async () => true,
};

// 4. Mock Database em memória para Prisma
class InMemoryDatabase {
  constructor() {
    this.tenants = [];
    this.users = [];
    this.projects = [];
    this.stages = [];
    this.projectUpdates = [];
    this.documents = [];
    this.accessLogs = [];
    this.invites = [];
    this.pendingAssetCleanups = [];
    this.multiTenantFilterEnabled = true;
  }

  reset() {
    this.tenants = [];
    this.users = [];
    this.projects = [];
    this.stages = [];
    this.projectUpdates = [];
    this.documents = [];
    this.accessLogs = [];
    this.invites = [];
    this.pendingAssetCleanups = [];
    this.multiTenantFilterEnabled = true;
    pendingAssetCleanupRecords = this.pendingAssetCleanups;
    mockCloudinaryAssetsDeleted = [];
  }

  // Helper de filtragem profunda simples
  _matches(item, where, tenantId) {
    if (!where) return true;
    for (const [key, val] of Object.entries(where)) {
      if (key === "tenantId" && this.multiTenantFilterEnabled && tenantId && val !== tenantId) {
        return false;
      }
      if (key === "project" && typeof val === "object" && val !== null) {
        // Encontra o projeto associado
        const proj = this.projects.find((p) => p.id === item.projectId);
        if (!proj) return false;
        if (val.tenantId && proj.tenantId !== val.tenantId) return false;
      } else if (key === "createdAt" && typeof val === "object" && val !== null) {
        const itemDate = new Date(item.createdAt);
        if (val.lt && !(itemDate < val.lt)) return false;
        if (val.gte && !(itemDate >= val.gte)) return false;
        if (val.lte && !(itemDate <= val.lte)) return false;
      } else if (key === "trialEndsAt" && typeof val === "object" && val !== null) {
        const itemDate = item.trialEndsAt ? new Date(item.trialEndsAt) : null;
        if (!itemDate) return false;
        if (val.gte && !(itemDate >= val.gte)) return false;
        if (val.lte && !(itemDate <= val.lte)) return false;
        if (val.lt && !(itemDate < val.lt)) return false;
      } else if (typeof val === "object" && val !== null && !Array.isArray(val)) {
        // subcondição
        if (item[key] === undefined) return false;
      } else if (item[key] !== val) {
        return false;
      }
    }
    return true;
  }

  // Retorna métodos compatíveis com Prisma
  getPrismaClient(tenantStorage) {
    const db = this;

    const getActiveTenantId = () => {
      if (!db.multiTenantFilterEnabled) return undefined;
      return tenantStorage?.getStore()?.tenantId;
    };

    const client = {
      tenant: {
        findUnique: async ({ where, include }) => {
          const t = db.tenants.find((item) => {
            if (where.id) return item.id === where.id;
            if (where.slug) return item.slug === where.slug;
            return false;
          });
          if (!t) return null;
          const res = { ...t };
          if (include?.users) {
            res.users = db.users.filter((u) => u.tenantId === t.id);
          }
          return res;
        },
        findMany: async ({ where } = {}) => {
          return db.tenants.filter((item) => db._matches(item, where));
        },
        create: async ({ data, include }) => {
          const newTenant = {
            id: data.id || `tenant-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            status: "ACTIVE",
            plan: "FREE",
            pastDueSince: null,
            trialEndsAt: null,
            ...data,
          };
          delete newTenant.users;
          db.tenants.push(newTenant);

          if (data.users?.create) {
            const userData = data.users.create;
            const newUser = {
              id: userData.id || `user-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              tenantId: newTenant.id,
              status: "ACTIVE",
              tokenVersion: 1,
              ...userData,
            };
            db.users.push(newUser);
          }

          const res = { ...newTenant };
          if (include?.users) {
            res.users = db.users.filter((u) => u.tenantId === newTenant.id);
          }
          return res;
        },
        update: async ({ where, data }) => {
          const t = db.tenants.find((item) => item.id === where.id);
          if (!t) throw new Error("Tenant not found");
          Object.assign(t, data);
          return { ...t };
        },
        updateMany: async ({ where, data }) => {
          let count = 0;
          for (const t of db.tenants) {
            if (db._matches(t, where)) {
              Object.assign(t, data);
              count++;
            }
          }
          return { count };
        },
        delete: async ({ where }) => {
          const idx = db.tenants.findIndex((item) => item.id === where.id);
          if (idx === -1) return null;
          return db.tenants.splice(idx, 1)[0];
        },
        count: async ({ where } = {}) => {
          return db.tenants.filter((item) => db._matches(item, where)).length;
        },
      },

      user: {
        findUnique: async ({ where, include }) => {
          const u = db.users.find((item) => {
            if (where.id) return item.id === where.id;
            if (where.email) return item.email.toLowerCase() === where.email.toLowerCase();
            return false;
          });
          if (!u) return null;
          const res = { ...u };
          if (include?.tenant) {
            res.tenant = db.tenants.find((t) => t.id === u.tenantId) || null;
          }
          return res;
        },
        findMany: async ({ where } = {}) => {
          return db.users.filter((item) => db._matches(item, where));
        },
        create: async ({ data }) => {
          const newUser = {
            id: data.id || `user-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            tokenVersion: 1,
            status: "ACTIVE",
            ...data,
          };
          db.users.push(newUser);
          return { ...newUser };
        },
        update: async ({ where, data }) => {
          const u = db.users.find((item) => item.id === where.id);
          if (!u) throw new Error("User not found");
          if (data.tokenVersion?.increment) {
            u.tokenVersion = (u.tokenVersion || 1) + data.tokenVersion.increment;
          } else {
            Object.assign(u, data);
          }
          return { ...u };
        },
        delete: async ({ where }) => {
          const idx = db.users.findIndex((item) => item.id === where.id);
          if (idx === -1) return null;
          return db.users.splice(idx, 1)[0];
        },
        deleteMany: async ({ where } = {}) => {
          const initial = db.users.length;
          db.users = db.users.filter((item) => !db._matches(item, where));
          return { count: initial - db.users.length };
        },
      },

      project: {
        findFirst: async ({ where, include } = {}) => {
          const activeTenant = getActiveTenantId();
          const p = db.projects.find((item) => {
            if (db.multiTenantFilterEnabled && activeTenant && item.tenantId !== activeTenant) {
              return false;
            }
            return db._matches(item, where, activeTenant);
          });
          if (!p) return null;
          const res = { ...p };
          if (include?.stages) {
            res.stages = db.stages.filter((s) => s.projectId === p.id);
          }
          if (include?.updates) {
            res.updates = db.projectUpdates.filter((u) => u.projectId === p.id);
          }
          if (include?.documents) {
            res.documents = db.documents.filter((d) => d.projectId === p.id);
          }
          if (include?.tenant) {
            res.tenant = db.tenants.find((t) => t.id === p.tenantId) || null;
          }
          return res;
        },
        findUnique: async ({ where, include } = {}) => {
          const p = db.projects.find((item) => {
            if (where.id) return item.id === where.id;
            if (where.magicToken) return item.magicToken === where.magicToken;
            return false;
          });
          if (!p) return null;
          const res = { ...p };
          if (include?.tenant) {
            res.tenant = db.tenants.find((t) => t.id === p.tenantId) || null;
          }
          if (include?.stages) {
            res.stages = db.stages.filter((s) => s.projectId === p.id);
          }
          if (include?.documents) {
            res.documents = db.documents.filter((d) => d.projectId === p.id);
          }
          return res;
        },
        findMany: async ({ where, include, orderBy } = {}) => {
          const activeTenant = getActiveTenantId();
          let list = db.projects.filter((item) => {
            if (db.multiTenantFilterEnabled && activeTenant && item.tenantId !== activeTenant) {
              return false;
            }
            return db._matches(item, where, activeTenant);
          });
          return list.map((p) => {
            const res = { ...p };
            if (include?.stages) res.stages = db.stages.filter((s) => s.projectId === p.id);
            if (include?.updates) res.updates = db.projectUpdates.filter((u) => u.projectId === p.id);
            if (include?.documents) res.documents = db.documents.filter((d) => d.projectId === p.id);
            return res;
          });
        },
        create: async ({ data, include }) => {
          const activeTenant = getActiveTenantId();
          const newProj = {
            id: data.id || `proj-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            tenantId: data.tenantId || activeTenant,
            status: "PLANNING",
            magicToken: data.magicToken || `magic_${crypto.randomBytes(8).toString("hex")}`,
            ...data,
          };
          delete newProj.stages;
          db.projects.push(newProj);

          if (data.stages?.createMany?.data) {
            for (const s of data.stages.createMany.data) {
              db.stages.push({
                id: `stage-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                projectId: newProj.id,
                status: "NOT_STARTED",
                completionPercent: 0,
                ...s,
              });
            }
          }

          const res = { ...newProj };
          if (include?.stages) res.stages = db.stages.filter((s) => s.projectId === newProj.id);
          return res;
        },
        update: async ({ where, data }) => {
          const p = db.projects.find((item) => item.id === where.id);
          if (!p) throw new Error("Project not found");
          Object.assign(p, data);
          return { ...p };
        },
        delete: async ({ where }) => {
          const idx = db.projects.findIndex((item) => item.id === where.id);
          if (idx === -1) return null;
          return db.projects.splice(idx, 1)[0];
        },
        deleteMany: async ({ where } = {}) => {
          const initial = db.projects.length;
          db.projects = db.projects.filter((item) => !db._matches(item, where));
          return { count: initial - db.projects.length };
        },
        count: async ({ where } = {}) => {
          const activeTenant = getActiveTenantId();
          return db.projects.filter((item) => {
            if (db.multiTenantFilterEnabled && activeTenant && item.tenantId !== activeTenant) return false;
            return db._matches(item, where, activeTenant);
          }).length;
        },
      },

      stage: {
        findFirst: async ({ where } = {}) => {
          const activeTenant = getActiveTenantId();
          return db.stages.find((item) => {
            if (db.multiTenantFilterEnabled && activeTenant) {
              const proj = db.projects.find((p) => p.id === item.projectId);
              if (proj && proj.tenantId !== activeTenant) return false;
            }
            return db._matches(item, where);
          }) || null;
        },
        findMany: async ({ where } = {}) => {
          const activeTenant = getActiveTenantId();
          return db.stages.filter((item) => {
            if (db.multiTenantFilterEnabled && activeTenant) {
              const proj = db.projects.find((p) => p.id === item.projectId);
              if (proj && proj.tenantId !== activeTenant) return false;
            }
            return db._matches(item, where);
          });
        },
        create: async ({ data }) => {
          const newStage = {
            id: data.id || `stage-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            ...data,
          };
          db.stages.push(newStage);
          return { ...newStage };
        },
        update: async ({ where, data }) => {
          const s = db.stages.find((item) => item.id === where.id);
          if (!s) throw new Error("Stage not found");
          Object.assign(s, data);
          return { ...s };
        },
        deleteMany: async ({ where } = {}) => {
          const initial = db.stages.length;
          db.stages = db.stages.filter((item) => {
            if (where.id && item.id === where.id) {
              if (where.projectId && item.projectId !== where.projectId) return true;
              return false;
            }
            if (where.project?.tenantId) {
              const proj = db.projects.find((p) => p.id === item.projectId);
              if (proj && proj.tenantId === where.project.tenantId) return false;
            }
            return true;
          });
          return { count: initial - db.stages.length };
        },
      },

      projectUpdate: {
        findFirst: async ({ where } = {}) => {
          const activeTenant = getActiveTenantId();
          return db.projectUpdates.find((item) => {
            if (db.multiTenantFilterEnabled && activeTenant) {
              const proj = db.projects.find((p) => p.id === item.projectId);
              if (proj && proj.tenantId !== activeTenant) return false;
            }
            return db._matches(item, where);
          }) || null;
        },
        findMany: async ({ where } = {}) => {
          const activeTenant = getActiveTenantId();
          return db.projectUpdates.filter((item) => {
            if (db.multiTenantFilterEnabled && activeTenant) {
              const proj = db.projects.find((p) => p.id === item.projectId);
              if (proj && proj.tenantId !== activeTenant) return false;
            }
            return db._matches(item, where);
          });
        },
        create: async ({ data }) => {
          const newUp = {
            id: data.id || `up-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            createdAt: new Date(),
            ...data,
          };
          db.projectUpdates.push(newUp);
          return { ...newUp };
        },
        update: async ({ where, data }) => {
          const up = db.projectUpdates.find((item) => item.id === where.id);
          if (!up) throw new Error("Update not found");
          Object.assign(up, data);
          return { ...up };
        },
        updateMany: async ({ where, data } = {}) => {
          let updated = 0;
          for (const up of db.projectUpdates) {
            if (db._matches(up, where)) {
              Object.assign(up, data);
              updated++;
            }
          }
          return { count: updated };
        },
        delete: async ({ where }) => {
          const idx = db.projectUpdates.findIndex((item) => item.id === where.id);
          if (idx === -1) return null;
          return db.projectUpdates.splice(idx, 1)[0];
        },
        deleteMany: async ({ where } = {}) => {
          const initial = db.projectUpdates.length;
          db.projectUpdates = db.projectUpdates.filter((item) => {
            if (where.project?.tenantId) {
              const proj = db.projects.find((p) => p.id === item.projectId);
              if (proj && proj.tenantId === where.project.tenantId) return false;
            }
            return !db._matches(item, where);
          });
          return { count: initial - db.projectUpdates.length };
        },
        count: async ({ where } = {}) => {
          return db.projectUpdates.filter((item) => db._matches(item, where)).length;
        },
      },

      document: {
        findFirst: async ({ where } = {}) => {
          return db.documents.find((item) => db._matches(item, where)) || null;
        },
        findMany: async ({ where } = {}) => {
          return db.documents.filter((item) => db._matches(item, where));
        },
        create: async ({ data }) => {
          const newDoc = {
            id: data.id || `doc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            ...data,
          };
          db.documents.push(newDoc);
          return { ...newDoc };
        },
        deleteMany: async ({ where } = {}) => {
          const initial = db.documents.length;
          db.documents = db.documents.filter((item) => {
            if (where.project?.tenantId) {
              const proj = db.projects.find((p) => p.id === item.projectId);
              if (proj && proj.tenantId === where.project.tenantId) return false;
            }
            return !db._matches(item, where);
          });
          return { count: initial - db.documents.length };
        },
      },

      accessLog: {
        findFirst: async ({ where } = {}) => {
          return db.accessLogs.find((item) => db._matches(item, where)) || null;
        },
        create: async ({ data }) => {
          const newLog = {
            id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            createdAt: new Date(),
            ...data,
          };
          db.accessLogs.push(newLog);
          return newLog;
        },
        findMany: async ({ where } = {}) => {
          return db.accessLogs.filter((item) => db._matches(item, where));
        },
        deleteMany: async ({ where } = {}) => {
          const initial = db.accessLogs.length;
          db.accessLogs = db.accessLogs.filter((item) => !db._matches(item, where));
          return { count: initial - db.accessLogs.length };
        },
      },

      invite: {
        deleteMany: async ({ where } = {}) => {
          const initial = db.invites.length;
          db.invites = db.invites.filter((item) => !db._matches(item, where));
          return { count: initial - db.invites.length };
        },
      },

      pendingAssetCleanup: {
        create: async ({ data }) => {
          const newRec = {
            id: `clean-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            createdAt: new Date(),
            ...data,
          };
          db.pendingAssetCleanups.push(newRec);
          return newRec;
        },
        findMany: async () => db.pendingAssetCleanups,
      },

      $transaction: async (fn) => {
        return fn(client);
      },
    };

    return client;
  }
}

const inMemoryDb = new InMemoryDatabase();

// 5. Configuração dos Hooks de Módulo
let initialized = false;

function setupTestEnvironment() {
  if (initialized) return { inMemoryDb, setSessionCookieValue, clearSessionCookies, mockStripe, mockCloudinary };

  const srcDir = path.resolve("src");

  const originalResolve = Module._resolveFilename;
  Module._resolveFilename = function (request, parent, isMain, options) {
    if (request.startsWith("@/")) {
      request = path.join(srcDir, request.slice(2));
    }
    return originalResolve.call(this, request, parent, isMain, options);
  };

  const originalLoad = Module._load;
  Module._load = function (request, parent, isMain) {
    if (request === "@react-pdf/renderer") {
      return {
        __esModule: true,
        StyleSheet: { create: (s) => s },
        Document: () => null,
        Page: () => null,
        Text: () => null,
        View: () => null,
        renderToBuffer: async () => Buffer.from("%PDF-1.4 mock pdf buffer"),
      };
    }

    if (request === "next/headers") {
      return {
        cookies: async () => ({
          get: (name) => {
            const val = mockCookieStore.get(name);
            return val ? { value: val } : undefined;
          },
          set: (name, value, opts) => {
            if (opts && opts.maxAge === 0) {
              mockCookieStore.delete(name);
            } else {
              mockCookieStore.set(name, value);
            }
          },
          delete: (name) => {
            mockCookieStore.delete(name);
          },
        }),
      };
    }

    if (request.endsWith("lib/prisma") || request.endsWith("lib\\prisma")) {
      const tenantContext = require(path.join(srcDir, "lib/tenant-context"));
      const client = inMemoryDb.getPrismaClient(tenantContext.tenantStorage);
      return {
        __esModule: true,
        default: client,
        prismaAdmin: client,
      };
    }

    if (request.endsWith("lib/stripe") || request.endsWith("lib\\stripe")) {
      return {
        __esModule: true,
        stripe: mockStripe,
        PRO_PLAN_PRICE_ID: "price_mock_pro",
        PRO_PLAN_AMOUNT: 9700,
      };
    }

    if (request.endsWith("lib/cloudinary") || request.endsWith("lib\\cloudinary")) {
      return {
        __esModule: true,
        deleteCloudinaryAsset: mockCloudinary.deleteCloudinaryAsset,
        extractPublicId: mockCloudinary.extractPublicId,
      };
    }

    if (request.endsWith("lib/email") || request.endsWith("lib\\email")) {
      return {
        __esModule: true,
        sendTenantStatusEmail: mockEmail.sendTenantStatusEmail,
        sendClientNewUpdateNotification: mockEmail.sendClientNewUpdateNotification,
      };
    }

    return originalLoad.apply(this, arguments);
  };

  require.extensions[".ts"] = function (module, filename) {
    let content = fs.readFileSync(filename, "utf8");
    const compiled = ts.transpileModule(content, {
      compilerOptions: {
        esModuleInterop: true,
        jsx: ts.JsxEmit.React,
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
      },
    }).outputText;
    module._compile(compiled, filename);
  };
  require.extensions[".tsx"] = require.extensions[".ts"];

  initialized = true;
  return { inMemoryDb, setSessionCookieValue, clearSessionCookies, mockStripe, mockCloudinary };
}

module.exports = {
  setupTestEnvironment,
  inMemoryDb,
  setSessionCookieValue,
  clearSessionCookies,
  mockStripe,
  mockCloudinary,
};
