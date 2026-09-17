/**
 * Utilitários de privacidade e conformidade com LGPD (Art. 6 e 18)
 * para exibição em links públicos / portais de clientes.
 */

/**
 * Anonimiza o nome do cliente exibindo apenas o primeiro nome para evitar identificação direta.
 */
export function sanitizeClientName(name: string | null | undefined): string | null {
  if (!name || !name.trim()) return null;
  const parts = name.trim().split(/\s+/);
  return parts[0];
}

/**
 * Mascara/sanitiza o endereço para exibição pública, ocultando número e complemento específicos de residência.
 * Exemplo:
 * "Rua Oscar Freire, 1420 - Apto 82, Jardins, São Paulo - SP" -> "Rua Oscar Freire, *** - Jardins, São Paulo - SP"
 * "Av. Paulista, 1000, Bela Vista, São Paulo - SP" -> "Av. Paulista, ***, Bela Vista, São Paulo - SP"
 */
export function sanitizePublicAddress(address: string | null | undefined): string | null {
  if (!address || !address.trim()) return null;

  const trimmed = address.trim();

  // Substitui número residencial/predial e complemento específico (apto, bloco, casa) por ***
  return trimmed
    .replace(/(,\s*(?:nº|n°|num|n\.)?\s*)\d+\b(?:\s*[,-]?\s*(?:apto|apt|bloco|bl|casa|cj|sala|sl)\b\s*\d*[a-zA-Z]?)?/gi, "$1***")
    .replace(/,\s*\d+\b/g, ", ***");
}
