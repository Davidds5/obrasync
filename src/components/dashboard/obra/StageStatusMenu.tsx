"use client";

import { useState, useRef, useEffect, useCallback, useId } from "react";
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

export function getStatusLabel(status: string): string {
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

  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const listboxId = useId();

  // Sincroniza estado com props quando o valor externo mudar
  useEffect(() => {
    setOptimisticStatus(currentStatus);
  }, [currentStatus]);

  // Fecha menu ao clicar fora
  useEffect(() => {
    if (!isOpen) return;

    const handleOutsideClick = (e: MouseEvent | TouchEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("touchstart", handleOutsideClick, { passive: true });
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("touchstart", handleOutsideClick);
    };
  }, [isOpen]);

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
        setIsOpen(false);
        triggerRef.current?.focus();
        return;
      }

      const previousStatus = optimisticStatus;
      // 1. Atualização Otimista Imediata (Feedback instantâneo)
      setOptimisticStatus(newStatus);
      setIsOpen(false);
      triggerRef.current?.focus();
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
    [optimisticStatus, isUpdating, onSelect, onError]
  );

  const handleTriggerKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;
    if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setIsOpen(true);
    }
  };

  const handleListKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") {
      e.preventDefault();
      setIsOpen(false);
      triggerRef.current?.focus();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setFocusedIndex((prev) => (prev + 1) % STATUS_OPTIONS.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setFocusedIndex((prev) => (prev - 1 + STATUS_OPTIONS.length) % STATUS_OPTIONS.length);
    } else if (e.key === "Tab") {
      setIsOpen(false);
    }
  };

  // Cores dinâmicas para o botão de acordo com a paleta
  const getTriggerStyles = () => {
    switch (optimisticStatus) {
      case "COMPLETED":
        return "bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100/70";
      case "IN_PROGRESS":
        return "bg-[#18181B] text-white border-[#18181B] hover:bg-zinc-800";
      case "NOT_STARTED":
      default:
        return "bg-zinc-100 text-zinc-700 border-zinc-200 hover:bg-zinc-200/70";
    }
  };

  return (
    <div ref={containerRef} className="relative inline-flex items-center">
      {/* Botão Trigger com Alvo de Toque Mínimo de 44px */}
      <button
        ref={triggerRef}
        type="button"
        disabled={disabled || isUpdating}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={listboxId}
        aria-label={`Status da etapa: ${getStatusLabel(optimisticStatus)}. Clique para alterar.`}
        onClick={() => setIsOpen((prev) => !prev)}
        onKeyDown={handleTriggerKeyDown}
        className={`group relative flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-bold rounded-xl border transition-all duration-150 select-none min-h-[44px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#18181B] focus-visible:ring-offset-1 active:scale-[0.98] ${getTriggerStyles()} ${
          disabled ? "opacity-50 cursor-not-allowed" : ""
        }`}
      >
        <span className="whitespace-nowrap">{getStatusLabel(optimisticStatus)}</span>
        <ChevronDown
          size={13}
          strokeWidth={2.5}
          className={`shrink-0 transition-transform duration-200 opacity-70 group-hover:opacity-100 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {/* Menu Customizado Flutuante com Acessibilidade ARIA */}
      {isOpen && (
        <div
          ref={listRef}
          id={listboxId}
          role="listbox"
          tabIndex={-1}
          aria-label="Opções de status da etapa"
          onKeyDown={handleListKeyDown}
          className="absolute right-0 top-full mt-1.5 w-44 rounded-xl bg-white p-1.5 shadow-xl border border-zinc-200/90 z-40 animate-in fade-in zoom-in-95 duration-150 select-none focus:outline-none"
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
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-bold transition-colors min-h-[40px] text-left cursor-pointer focus:outline-none ${
                  isSelected
                    ? "bg-zinc-100 text-zinc-900"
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
        </div>
      )}
    </div>
  );
}
