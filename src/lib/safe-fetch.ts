/**
 * Utilitário cliente para leitura segura de respostas de API.
 * Evita o vazamento de exceções técnicas como 'SyntaxError: Unexpected end of JSON input'
 * e garante que o usuário receba uma mensagem amigável quando a resposta do servidor for vazia ou inválida.
 */
export async function safeReadApiResponse<T = any>(
  res: Response,
  fallbackError = "Erro ao conectar ao servidor. Por favor, tente novamente."
): Promise<{ ok: boolean; data: T | null; error: string | null }> {
  let data: any = null;
  try {
    const text = await res.text();
    data = text && text.trim().length > 0 ? JSON.parse(text) : null;
  } catch {
    data = null;
  }

  if (!res.ok) {
    const errorMsg =
      data?.error ||
      data?.message ||
      (res.status >= 500
        ? "Erro interno no servidor. Por favor, tente novamente em instantes."
        : fallbackError);
    return { ok: false, data, error: errorMsg };
  }

  return { ok: true, data, error: null };
}
