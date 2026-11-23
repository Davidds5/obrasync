"use client";

import { useState, useRef, useEffect, useCallback, useId } from "react";
import { createPortal } from "react-dom";
import { ChevronDown, Check } from "lucide-react";

export type StageStatusValue = "NOT_STARTED" | "IN_PROGRESS" | "COMPLETED";

export interface StatusOption {
  value: StageStatusValue;
  label: string;
}

export const STATUS_OPTIONS: StatusOption[] = [
  { value: "NOT_STARTED", label: "Não iniciada" },
  { value: "IN_PROGRESS", label: "Em andamento" },
  { value: "COMPLETED", label: "Concluída" },
];

export function getStatusLabel(status: string | null | undefined): string {
  switch (status) {
    case "COMPLETED":
      return "Concluída";
    case "IN_PROGRESS":
      return "Em andamento";
    case "NOT_STARTED":
    default:
      return "Não iniciada";
  }
}

// Token único de empilhamento para os menus flutuantes no body
export const MENU_PORTAL_Z_INDEX = 9999;

const MENU_WIDTH = 176;
const ESTIMATED_MENU_HEIGHT = 152;
const VIEWPORT_MARGIN = 8;

interface StageStatusMenuProps {
  currentStatus: StageStatusValue | string;
  onSelect: (newStatus: StageStatusValue) => Promise<boolean | void> | void;
  onError?: (msg: string) => void;
  disabled?: boolean;
}

export function StageStatusMenu({
  currentStatus,
  onSelect,
  onError,
  disabled = false,
}: StageStatusMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [optimisticStatus, setOptimisticStatus] = useState<string>(currentStatus);
  const [focusedIndex, setFocusedIndex] = useState<number>(0);
  const [isUpdating, setIsUpdating] = useState(false);
  const [menuCoords, setMenuCoords] = useState<{ top: number; left: number; openUpwards: boolean }>({
    top: 0,
    left: 0,
    openUpwards: false,
  });

  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const openTimeRef = useRef<number>(0);
  const initialScrollYRef = useRef<number>(0);
  const listboxId = useId();

  // Sincroniza estado com props quando o valor externo mudar
  useEffect(() => {
    setOptimisticStatus(currentStatus);
  }, [currentStatus]);

  // Calcula a posição do menu em relação ao viewport (position: fixed via Portal)
  const calculatePosition = useCallback(() => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    // Alinhamento rigoroso da borda direita do menu com a borda direita do botão
    let left = rect.right - MENU_WIDTH;
    // Limita para nunca vazar a tela (margem segura de 8px)
    left = Math.max(VIEWPORT_MARGIN, Math.min(left, viewportWidth - MENU_WIDTH - VIEWPORT_MARGIN));

    // Flip vertical: se não houver espaço abaixo (menos que a altura do menu), abre para cima
    const spaceBelow = viewportHeight - rect.bottom;
    const spaceAbove = rect.top;
    const openUpwards = spaceBelow < ESTIMATED_MENU_HEIGHT + 16 && spaceAbove > ESTIMATED_MENU_HEIGHT;

    const top = openUpwards
      ? Math.max(VIEWPORT_MARGIN, rect.top - ESTIMATED_MENU_HEIGHT - 6)
      : Math.min(viewportHeight - ESTIMATED_MENU_HEIGHT - VIEWPORT_MARGIN, rect.bottom + 6);

    setMenuCoords({ top, left, openUpwards });
  }, []);

  // Fecha o menu e devolve o foco ao botão
  const closeMenu = useCallback(() => {
    setIsOpen(false);
    triggerRef.current?.focus();
  }, []);

  // Gerenciamento de eventos quando aberto: fecha ao rolar, redimensionar, clicar fora ou abrir outro menu
  useEffect(() => {
    if (!isOpen) return;

    calculatePosition();
    openTimeRef.current = Date.now();
    initialScrollYRef.current = typeof window !== "undefined" ? window.scrollY : 0;

    // 1. Fechar ao rolar a página (com proteção contra micro-scroll acidental no toque)
    const handleScroll = () => {
      if (Date.now() - openTimeRef.current < 100) return;
      if (Math.abs(window.scrollY - initialScrollYRef.current) > 8) {
        setIsOpen(false);
      }
    };

    // 2. Fechar ao redimensionar a janela
    const handleResize = () => {
      setIsOpen(false);
    };

    // 3. Fechar ao clicar fora (do trigger e do portal)
    const handleOutsideClick = (e: MouseEvent | TouchEvent) => {
      const target = e.target as Node;
      if (
        containerRef.current?.contains(target) ||
        listRef.current?.contains(target)
      ) {
        return;
      }
      setIsOpen(false);
    };

    // 4. Fechar quando outro menu for aberto (garante apenas 1 menu aberto na tela inteira)
    const handleOtherMenuOpen = (e: Event) => {
      const custom = e as CustomEvent<{ menuId: string }>;
      if (custom.detail?.menuId !== listboxId) {
        setIsOpen(false);
      }
    };

    window.addEventListener("scroll", handleScroll, { capture: true, passive: true });
    window.addEventListener("resize", handleResize);
    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("touchstart", handleOutsideClick, { passive: true });
    window.addEventListener("obrasync:close-menus", handleOtherMenuOpen);

    // Avisa todos os outros menus para fecharem
    window.dispatchEvent(
      new CustomEvent("obrasync:close-menus", { detail: { menuId: listboxId } })
    );

    return () => {
      window.removeEventListener("scroll", handleScroll, { capture: true });
      window.removeEventListener("resize", handleResize);
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("touchstart", handleOutsideClick);
      window.removeEventListener("obrasync:close-menus", handleOtherMenuOpen);
    };
  }, [isOpen, calculatePosition, listboxId]);

  // Posiciona índice focado quando abre
  useEffect(() => {
    if (isOpen) {
      const idx = STATUS_OPTIONS.findIndex((opt) => opt.value === optimisticStatus);
      setFocusedIndex(idx >= 0 ? idx : 0);
    }
  }, [isOpen, optimisticStatus]);

  // Foco no item quando navega com setas
  useEffect(() => {
    if (isOpen && listRef.current) {
      const buttons = listRef.current.querySelectorAll<HTMLButtonElement>('[role="option"]');
      if (buttons[focusedIndex]) {
        buttons[focusedIndex].focus();
      }
    }
  }, [focusedIndex, isOpen]);

  const handleSelectOption = useCallback(
    async (newStatus: StageStatusValue) => {
      if (newStatus === optimisticStatus || isUpdating) {
        closeMenu();
        return;
      }

      const previousStatus = optimisticStatus;
      // 1. Atualização Otimista Imediata (Feedback instantâneo)
      setOptimisticStatus(newStatus);
      closeMenu();
      setIsUpdating(true);

      try {
        const result = await onSelect(newStatus);
        // Se a função retornar explicitamente false, aciona rollback
        if (result === false) {
          throw new Error("Falha ao salvar status");
        }
      } catch (err: unknown) {
        // Rollback automático para o status anterior
        setOptimisticStatus(previousStatus);
        const errorMsg = err instanceof Error ? err.message : "Não foi possível atualizar o status.";
        onError?.(errorMsg);
      } finally {
        setIsUpdating(false);
      }
    },
    [optimisticStatus, isUpdating, onSelect, onError, closeMenu]
  );

  const handleTriggerKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;
    if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      calculatePosition();
      setIsOpen(true);
    }
  };

  const handleListKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") {
      e.preventDefault();
      closeMenu();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setFocusedIndex((prev) => (prev + 1) % STATUS_OPTIONS.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setFocusedIndex((prev) => (prev - 1 + STATUS_OPTIONS.length) % STATUS_OPTIONS.length);
    } else if (e.key === "Tab") {
      closeMenu();
    }
  };

  const toggleOpen = () => {
    if (disabled || isUpdating) return;
    if (!isOpen) {
      calculatePosition();
      setIsOpen(true);
    } else {
      setIsOpen(false);
    }
  };

  // Cores dinâmicas para o botão de acordo com a paleta
  const getTriggerStyles = () => {
    switch (optimisticStatus) {
      case "COMPLETED":
        return "bg-emerald-50 text-emerald-800 border-emerald-300";
      case "IN_PROGRESS":
        return "bg-[#18181B] text-white border-[#18181B]";
      case "NOT_STARTED":
      default:
        return "bg-zinc-100 text-zinc-700 border-zinc-200";
    }
  };

  return (
    <div ref={containerRef} className="relative inline-flex items-center">
      {/* Botão Trigger com Alvo de Toque Mínimo de 44px e Largura Padronizada Uniforme (124px) */}
      <button
        ref={triggerRef}
        type="button"
        disabled={disabled || isUpdating}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={listboxId}
        aria-label={`Status da etapa: ${getStatusLabel(optimisticStatus)}. Clique para alterar.`}
        onClick={toggleOpen}
        onKeyDown={handleTriggerKeyDown}
        className={`group relative flex items-center justify-between gap-1.5 px-2.5 py-1 text-xs font-bold rounded-xl border select-none min-h-[44px] w-[124px] sm:w-[128px] shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#18181B] focus-visible:ring-offset-1 active:scale-[0.98] ${getTriggerStyles()} ${
          disabled ? "opacity-50 cursor-not-allowed" : ""
        }`}
      >
        <span className="whitespace-nowrap truncate">{getStatusLabel(optimisticStatus)}</span>
        <ChevronDown
          size={13}
          strokeWidth={2.5}
          className={`shrink-0 transition-transform duration-200 opacity-70 group-hover:opacity-100 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {/* Menu Flutuante Renderizado no document.body via Portal para imunidade a Stacking Contexts */}
      {isOpen && typeof document !== "undefined" && createPortal(
        <div
          ref={listRef}
          id={listboxId}
          role="listbox"
          tabIndex={-1}
          aria-label="Opções de status da etapa"
          onKeyDown={handleListKeyDown}
          style={{
            position: "fixed",
            top: `${menuCoords.top}px`,
            left: `${menuCoords.left}px`,
            width: `${MENU_WIDTH}px`,
            zIndex: MENU_PORTAL_Z_INDEX,
          }}
          className="rounded-xl bg-white p-1.5 shadow-2xl border border-zinc-200/95 select-none focus:outline-none animate-in fade-in zoom-in-95 duration-100"
        >
          {STATUS_OPTIONS.map((opt, index) => {
            const isSelected = opt.value === optimisticStatus;
            const isFocused = index === focusedIndex;

            return (
              <button
                key={opt.value}
                type="button"
                role="option"
                aria-selected={isSelected}
                tabIndex={isFocused ? 0 : -1}
                onClick={() => handleSelectOption(opt.value)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-bold transition-colors min-h-[44px] text-left cursor-pointer focus:outline-none ${
                  isSelected
                    ? "bg-zinc-100 text-zinc-900 font-extrabold"
                    : "text-zinc-700 hover:bg-zinc-50 focus:bg-zinc-50"
                } ${isFocused ? "ring-1 ring-zinc-300" : ""}`}
              >
                <span>{opt.label}</span>
                {isSelected && (
                  <Check size={14} strokeWidth={2.5} className="shrink-0 text-zinc-900" />
                )}
              </button>
            );
          })}
        </div>,
        document.body
      )}
    </div>
  );
}
