"use client";

import { useState } from "react";
import Link from "next/link";
import { Compass, Eye, Menu, X } from "lucide-react";

interface NavbarProps {
  onOpenLogin: () => void;
  onOpenRegister: () => void;
}

export function Navbar({ onOpenLogin, onOpenRegister }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#E5E7EB] bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 py-3.5">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#171717] text-white shadow-xs transition-colors group-hover:bg-neutral-800">
            <Compass className="h-4.5 w-4.5 text-white" />
          </div>
          <div className="flex flex-col">
            <span className="font-serif-editorial text-lg font-semibold tracking-tight text-[#171717] leading-none">
              Obra<span className="font-sans font-normal text-[#64748B]">Sync</span>
            </span>
            <span className="text-[10px] tracking-wider uppercase text-[#64748B] font-medium font-sans mt-0.5">
              Gestão para Arquitetura
            </span>
          </div>
        </Link>

        {/* Links Centrais Desktop */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-[#64748B]">
          <a
            href="#como-funciona"
            className="hover:text-[#171717] transition-colors"
          >
            Como Funciona
          </a>
          <a
            href="#recursos"
            className="hover:text-[#171717] transition-colors"
          >
            Recursos
          </a>
          <a
            href="#faq"
            className="hover:text-[#171717] transition-colors"
          >
            FAQ
          </a>
        </nav>

        {/* Ações Desktop */}
        <div className="hidden sm:flex items-center gap-3">
          <Link
            href="/acompanhar/a12aa6c6-0292-42c9-8af6-8f737f59ea6e"
            className="btn-secondary-tactile px-3.5 py-2 rounded-lg text-xs font-medium flex items-center gap-1.5"
          >
            <Eye className="h-3.5 w-3.5 text-[#64748B]" />
            <span>Portal Demo</span>
          </Link>
          <button
            onClick={onOpenLogin}
            className="px-3.5 py-2 rounded-lg text-xs font-medium text-[#171717] hover:bg-[#F8FAFC] transition-colors"
          >
            Entrar
          </button>
          <button
            onClick={onOpenRegister}
            className="btn-tactile px-4 py-2 rounded-lg text-xs font-medium shadow-xs"
          >
            Começar Grátis
          </button>
        </div>

        {/* Botão Mobile Hamburger */}
        <div className="flex sm:hidden items-center gap-2">
          <button
            onClick={onOpenRegister}
            className="btn-tactile px-3 py-1.5 rounded-lg text-xs font-medium"
          >
            Cadastrar
          </button>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-1.5 text-[#171717] hover:bg-[#F8FAFC] rounded-lg transition-colors"
            aria-label="Abrir menu"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Menu Dropdown Mobile */}
      {mobileMenuOpen && (
        <div className="sm:hidden border-t border-[#E5E7EB] bg-white px-4 py-4 space-y-3">
          <nav className="flex flex-col space-y-2 text-sm font-medium text-[#64748B]">
            <a
              href="#como-funciona"
              onClick={() => setMobileMenuOpen(false)}
              className="py-1 hover:text-[#171717]"
            >
              Como Funciona
            </a>
            <a
              href="#recursos"
              onClick={() => setMobileMenuOpen(false)}
              className="py-1 hover:text-[#171717]"
            >
              Recursos
            </a>
            <a
              href="#faq"
              onClick={() => setMobileMenuOpen(false)}
              className="py-1 hover:text-[#171717]"
            >
              FAQ
            </a>
          </nav>

          <div className="pt-3 border-t border-[#E5E7EB] flex flex-col gap-2">
            <Link
              href="/acompanhar/a12aa6c6-0292-42c9-8af6-8f737f59ea6e"
              className="btn-secondary-tactile py-2 rounded-lg text-xs font-medium text-center flex items-center justify-center gap-1.5"
            >
              <Eye className="h-4 w-4 text-[#64748B]" />
              <span>Ver Portal Demo</span>
            </Link>
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenLogin();
              }}
              className="btn-secondary-tactile py-2 rounded-lg text-xs font-medium text-center"
            >
              Entrar
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
