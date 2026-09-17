/**
 * Utilitário de alta performance e segurança para parsing de listas de imagens JSON
 * prevenindo overhead de exceptions e normalizando saídas.
 */
export function parseImagesJson(jsonStr: string | null | undefined): string[] {
  if (!jsonStr || jsonStr === "[]" || jsonStr.trim() === "") return [];
  try {
    const parsed = JSON.parse(jsonStr);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is string => typeof item === "string" && item.length > 0);
  } catch {
    return [];
  }
}
