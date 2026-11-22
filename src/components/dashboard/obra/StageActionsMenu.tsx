"use client";

import { useState, useRef, useEffect, useCallback, useId } from "react";
import { createPortal } from "react-dom";
import { MoreVertical, Edit2, Trash2 } from "lucide-react";
import { MENU_PORTAL_Z_INDEX } from "./StageStatusMenu";

const ACTIONS_MENU_WIDTH = 144;
const ESTIMATED_ACTIONS_HEIGHT = 100;
const VIEWPORT_MARGIN = 8;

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
  const [menuCoords, setMenuCoords] = useState<{ top: number; left: number; openUpwards: boolean }>({
    top: 0,
    left: 0,
    openUpwards: false,
  });

  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const openTimeRef = useRef<number>(0);
  const initialScrollYRef = useRef<number>(0);
  const menuId = useId();

  const calculatePosition = useCallback(() => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    let left = rect.right - ACTIONS_MENU_WIDTH;
    left = Math.max(VIEWPORT_MARGIN, Math.min(left, viewportWidth - ACTIONS_MENU_WIDTH - VIEWPORT_MARGIN));

    const spaceBelow = viewportHeight - rect.bottom;
    const spaceAbove = rect.top;
    const openUpwards = spaceBelow < ESTIMATED_ACTIONS_HEIGHT + 16 && spaceAbove > ESTIMATED_ACTIONS_HEIGHT;

    const top = openUpwards
      ? Math.max(VIEWPORT_MARGIN, rect.top - ESTIMATED_ACTIONS_HEIGHT - 6)
      : Math.min(viewportHeight - ESTIMATED_ACTIONS_HEIGHT - VIEWPORT_MARGIN, rect.bottom + 6);

    setMenuCoords({ top, left, openUpwards });
  }, []);

  const closeMenu = useCallback(() => {
    setIsOpen(false);
    triggerRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    calculatePosition();
    openTimeRef.current = Date.now();
    initialScrollYRef.current = typeof window !== "undefined" ? window.scrollY : 0;

    const handleScroll = () => {
      if (Date.now() - openTimeRef.current < 100) return;
      if (Math.abs(window.scrollY - initialScrollYRef.current) > 8) {
        setIsOpen(false);
      }
    };

    const handleResize = () => setIsOpen(false);

    const handleOutsideClick = (e: MouseEvent | TouchEvent) => {
      const target = e.target as Node;
      if (
        containerRef.current?.contains(target) ||
        menuRef.current?.contains(target)
      ) {
        return;
      }
      setIsOpen(false);
    };

    const handleOtherMenuOpen = (e: Event) => {
      const custom = e as CustomEvent<{ menuId: string }>;
      if (custom.detail?.menuId !== menuId) {
        setIsOpen(false);
      }
    };

    window.addEventListener("scroll", handleScroll, { capture: true, passive: true });
    window.addEventListener("resize", handleResize);
    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("touchstart", handleOutsideClick, { passive: true });
    window.addEventListener("obrasync:close-menus", handleOtherMenuOpen);

    window.dispatchEvent(
      new CustomEvent("obrasync:close-menus", { detail: { menuId } })
    );

    return () => {
      window.removeEventListener("scroll", handleScroll, { capture: true });
      window.removeEventListener("resize", handleResize);
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("touchstart", handleOutsideClick);
      window.removeEventListener("obrasync:close-menus", handleOtherMenuOpen);
    };
  }, [isOpen, calculatePosition, menuId]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      e.preventDefault();
      closeMenu();
    }
  };

  const toggleOpen = () => {
    if (disabled) return;
    if (!isOpen) {
      calculatePosition();
      setIsOpen(true);
    } else {
      setIsOpen(false);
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
        onClick={toggleOpen}
        className="btn-secondary-tactile min-h-[44px] min-w-[38px] px-2 flex items-center justify-center rounded-xl text-zinc-500 hover:text-zinc-900 active:scale-95 transition-transform duration-100 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#18181B]"
      >
        <MoreVertical size={16} strokeWidth={2.2} />
      </button>

      {/* Dropdown de Ações Renderizado no document.body via Portal */}
      {isOpen && typeof document !== "undefined" && createPortal(
        <div
          ref={menuRef}
          id={menuId}
          role="menu"
          aria-label={`Opções da etapa ${stageName}`}
          style={{
            position: "fixed",
            top: `${menuCoords.top}px`,
            left: `${menuCoords.left}px`,
            width: `${ACTIONS_MENU_WIDTH}px`,
            zIndex: MENU_PORTAL_Z_INDEX,
          }}
          className="rounded-xl bg-white p-1.5 shadow-2xl border border-zinc-200/95 select-none animate-in fade-in zoom-in-95 duration-100"
        >
          {onEdit && (
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                closeMenu();
                onEdit();
              }}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-bold text-zinc-700 hover:bg-zinc-100 hover:text-zinc-900 transition-colors min-h-[44px] text-left cursor-pointer focus:outline-none focus:bg-zinc-100"
            >
              <Edit2 size={13} strokeWidth={2.2} className="text-zinc-500" />
              <span>Editar</span>
            </button>
          )}

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              closeMenu();
              onDelete();
            }}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-bold text-rose-600 hover:bg-rose-50 hover:text-rose-700 transition-colors min-h-[44px] text-left cursor-pointer focus:outline-none focus:bg-rose-50"
          >
            <Trash2 size={13} strokeWidth={2.2} className="text-rose-600" />
            <span>Excluir</span>
          </button>
        </div>,
        document.body
      )}
    </div>
  );
}
