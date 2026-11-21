/**
 * Design Tokens de Movimento & Física Tátil — ObraSync
 * Inspirado na engenharia de movimento do Clovin Finanças.
 * 
 * Regras:
 * - Apenas 'opacity' e 'transform' são animados (60 FPS garantidos via GPU)
 * - Curva de easing padrão: cubic-bezier(0.16, 1, 0.3, 1) (suave, sem bounce exagerado)
 * - Microinterações: 120ms a 180ms
 * - Entradas & Modais: 180ms a 320ms
 * - Contadores Numéricos: 450ms
 * - Barras de Progresso: 650ms
 */

export const MOTION_TOKENS = {
  duration: {
    micro: 120,      // Botões e toggles
    card: 180,       // Hover em cards e elevações
    modal: 220,      // Modais e gavetas
    entrance: 320,   // Entradas ao rolar (ScrollReveal)
    counter: 450,    // Interpolação de números (AnimatedNumber)
    progress: 650,   // Barra de progresso físico ponderado
  },
  easing: {
    // Curva elástica/spring suave oficial Clovin Tátil
    tactile: "cubic-bezier(0.16, 1, 0.3, 1)",
    // Easing padrão para transições de cor e opacidade
    easeOut: "ease-out",
    // Easing contínuo para barras de carregamento
    progress: "cubic-bezier(0.16, 1, 0.3, 1)",
  },
  stagger: {
    fast: 40,
    normal: 70,
    slow: 100,
  },
} as const;

/**
 * Verifica se o usuário solicitou redução de movimento nas preferências do sistema
 */
export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
