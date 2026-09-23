/**
 * ObraSync — Gerenciador de Sincronização Offline (IndexedDB)
 * Permite que engenheiros e arquitetas salvem relatos e fotos de obras em locais
 * sem cobertura de internet (canteiros de obras/subsolos) e sincronizem automaticamente ao restabelecer o sinal.
 */

export interface PendingOfflineUpdate {
  clientSyncId: string;
  projectId: string;
  stageId?: string | null;
  title: string;
  description: string;
  photos: string[]; // URLs já carregadas ou Base64 capturados offline
  visibleToClient: boolean;
  createdAt: string;
}

const DB_NAME = "obrasync_offline_db";
const DB_VERSION = 1;
const STORE_NAME = "pending_updates";

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined" || !window.indexedDB) {
      reject(new Error("IndexedDB não disponível no ambiente atual."));
      return;
    }

    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "clientSyncId" });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

/**
 * Salva um relato na fila local do IndexedDB
 */
export async function savePendingOfflineUpdate(
  update: Omit<PendingOfflineUpdate, "clientSyncId" | "createdAt">
): Promise<PendingOfflineUpdate> {
  const db = await openDatabase();
  const fullItem: PendingOfflineUpdate = {
    ...update,
    clientSyncId: `offline-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
    createdAt: new Date().toISOString(),
  };

  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    const store = tx.objectStore(STORE_NAME);
    const req = store.put(fullItem);

    req.onsuccess = () => {
      dispatchOfflineEvent();
      resolve(fullItem);
    };
    req.onerror = () => reject(req.error);
  });
}

/**
 * Retorna todos os relatos pendentes na fila local
 */
export async function getPendingOfflineUpdates(projectId?: string): Promise<PendingOfflineUpdate[]> {
  try {
    const db = await openDatabase();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();

      req.onsuccess = () => {
        const allItems: PendingOfflineUpdate[] = req.result || [];
        if (projectId) {
          resolve(allItems.filter((item) => item.projectId === projectId));
        } else {
          resolve(allItems);
        }
      };
      req.onerror = () => reject(req.error);
    });
  } catch {
    return [];
  }
}

/**
 * Remove um item da fila após envio com sucesso
 */
export async function removePendingOfflineUpdate(clientSyncId: string): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    const store = tx.objectStore(STORE_NAME);
    const req = store.delete(clientSyncId);

    req.onsuccess = () => {
      dispatchOfflineEvent();
      resolve();
    };
    req.onerror = () => reject(req.error);
  });
}

/**
 * Sincroniza todos os relatos pendentes com o servidor
 */
export async function syncAllPendingUpdates(): Promise<{ synced: number; failed: number }> {
  if (typeof window === "undefined" || !navigator.onLine) {
    return { synced: 0, failed: 0 };
  }

  const pendingList = await getPendingOfflineUpdates();
  if (pendingList.length === 0) return { synced: 0, failed: 0 };

  let synced = 0;
  let failed = 0;

  for (const item of pendingList) {
    try {
      const res = await fetch(`/api/projects/${item.projectId}/updates`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: item.title,
          description: item.description,
          stageId: item.stageId,
          images: item.photos,
          visibleToClient: item.visibleToClient,
        }),
      });

      if (res.ok) {
        await removePendingOfflineUpdate(item.clientSyncId);
        synced++;
      } else {
        failed++;
      }
    } catch {
      failed++;
    }
  }

  if (synced > 0) {
    window.dispatchEvent(new CustomEvent("obrasync:synced", { detail: { count: synced } }));
  }

  return { synced, failed };
}

function dispatchOfflineEvent() {
  if (typeof window !== "undefined") {
    getPendingOfflineUpdates().then((items) => {
      window.dispatchEvent(
        new CustomEvent("obrasync:offline-count", { detail: { count: items.length } })
      );
    });
  }
}
