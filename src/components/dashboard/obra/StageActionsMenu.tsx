"use client";

import { useState, useRef, useEffect, useId } from "react";
import { MoreVertical, Edit2, Trash2 } from "lucide-react";

interface StageActionsMenuProps {
  stageName: string;
  onEdit?: () => void;
  onDelete: () => void;
  disabled?: boolean;
}

export function StageActionsMenu({
  stageName,
  onEdit,
  onDelete,
  disabled = false,
}: StageActionsMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();

  // Fecha o menu ao clicar fora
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

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      e.preventDefault();
      setIsOpen(false);
      triggerRef.current?.focus();
    }
  };

  return (
    <div ref={containerRef} className="relative inline-flex items-center" onKeyDown={handleKeyDown}>
      {/* Botão "⋯" com Área de Toque Mínima de 44x44px */}
      <button
        ref={triggerRef}
        type="button"
        disabled={disabled}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-controls={menuId}
        aria-label={`Ações para a etapa ${stageName}`}
        onClick={() => setIsOpen((prev) => !prev)}
        className="btn-secondary-tactile min-h-[44px] min-w-[44px] h-11 w-11 flex items-center justify-center rounded-xl text-zinc-500 hover:text-zinc-900 active:scale-95 transition-transform duration-100 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#18181B]"
      >
        <MoreVertical size={16} strokeWidth={2.2} />
      </button>

      {/* Dropdown de Ações */}
      {isOpen && (
        <div
          id={menuId}
          role="menu"
          aria-label={`Opções da etapa ${stageName}`}
          className="absolute right-0 top-full mt-1 w-36 rounded-xl bg-white p-1.5 shadow-xl border border-zinc-200/90 z-40 animate-in fade-in zoom-in-95 duration-150 select-none"
        >
          {onEdit && (
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setIsOpen(false);
                onEdit();
              }}
              className="w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-xs font-bold text-zinc-700 hover:bg-zinc-100 hover:text-zinc-900 transition-colors min-h-[40px] text-left cursor-pointer focus:outline-none focus:bg-zinc-100"
            >
              <Edit2 size={13} strokeWidth={2.2} className="text-zinc-500" />
              <span>Editar</span>
            </button>
          )}

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setIsOpen(false);
              onDelete();
            }}
            className="w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-xs font-bold text-rose-600 hover:bg-rose-50 hover:text-rose-700 transition-colors min-h-[40px] text-left cursor-pointer focus:outline-none focus:bg-rose-50"
          >
            <Trash2 size={13} strokeWidth={2.2} className="text-rose-600" />
            <span>Excluir</span>
          </button>
        </div>
      )}
    </div>
  );
}
