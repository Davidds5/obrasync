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
    <header className="sticky top-0 z-40 border-b border-[rgba(45,25,15,0.12)] bg-[#F7F3EE]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 py-3.5">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-3 group">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#C85A17] text-[#FAF6F0] shadow-sm transition-transform duration-200 group-hover:scale-105">
            <Compass className="h-5 w-5" />
          </div>
          <div>
            <span className="font-serif-editorial text-lg font-bold tracking-tight text-[#1F140E]">
              Obra<span className="text-[#C85A17]">Sync</span>
            </span>
            <span className="block text-[10px] uppercase tracking-widest text-[#856E64] font-bold font-sans-heading">
              Gestão & Diário de Obras
            </span>
          </div>
        </Link>

        {/* Links Âncoras Desktop */}
        <nav className="hidden lg:flex items-center gap-7 text-xs font-bold text-[#5C453B]">
          <a href="#como-funciona" className="hover:text-[#C85A17] transition-colors">
            Como Funciona
          </a>
          <a href="#recursos" className="hover:text-[#C85A17] transition-colors">
            Recursos
          </a>
          <a href="#engenharia" className="hover:text-[#C85A17] transition-colors">
            Engenharia & Stack
          </a>
          <a href="#depoimentos" className="hover:text-[#C85A17] transition-colors">
            Depoimentos
          </a>
          <a href="#faq" className="hover:text-[#C85A17] transition-colors">
            FAQ
          </a>
        </nav>

        {/* Ações Desktop */}
        <div className="hidden sm:flex items-center gap-2.5 sm:gap-3">
          <Link
            href="/acompanhar/a12aa6c6-0292-42c9-8af6-8f737f59ea6e"
            className="hidden md:flex items-center gap-1.5 btn-secondary-tactile px-3.5 py-1.5 rounded-xl text-xs font-bold"
          >
            <Eye className="h-3.5 w-3.5 text-[#C85A17]" />
            <span>Portal Demo</span>
          </Link>
          <button
            onClick={onOpenLogin}
            className="btn-secondary-tactile px-4 py-1.5 rounded-xl text-xs font-bold"
          >
            Entrar
          </button>
          <button
            onClick={onOpenRegister}
            className="btn-tactile px-4 py-1.5 rounded-xl text-xs font-bold"
          >
            Começar Grátis
          </button>
        </div>

        {/* Botão Mobile */}
        <div className="flex sm:hidden items-center gap-2">
          <button
            onClick={onOpenRegister}
            className="btn-tactile px-3 py-1.5 rounded-xl text-[11px] font-bold"
          >
            Cadastrar
          </button>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-1.5 text-[#1F140E] hover:text-[#C85A17]"
            aria-label="Abrir menu"
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Menu Dropdown Mobile */}
      {mobileMenuOpen && (
        <div className="sm:hidden border-t border-[rgba(45,25,15,0.1)] bg-[#F7F3EE] px-4 py-4 space-y-3">
          <nav className="flex flex-col space-y-2.5 text-xs font-bold text-[#5C453B]">
            <a
              href="#como-funciona"
              onClick={() => setMobileMenuOpen(false)}
              className="py-1 hover:text-[#C85A17]"
            >
              Como Funciona
            </a>
            <a
              href="#recursos"
              onClick={() => setMobileMenuOpen(false)}
              className="py-1 hover:text-[#C85A17]"
            >
              Recursos
            </a>
            <a
              href="#engenharia"
              onClick={() => setMobileMenuOpen(false)}
              className="py-1 hover:text-[#C85A17]"
            >
              Engenharia & Stack
            </a>
            <a
              href="#depoimentos"
              onClick={() => setMobileMenuOpen(false)}
              className="py-1 hover:text-[#C85A17]"
            >
              Depoimentos
            </a>
            <a
              href="#faq"
              onClick={() => setMobileMenuOpen(false)}
              className="py-1 hover:text-[#C85A17]"
            >
              FAQ
            </a>
          </nav>

          <div className="pt-3 border-t border-[rgba(45,25,15,0.1)] flex flex-col gap-2">
            <Link
              href="/acompanhar/a12aa6c6-0292-42c9-8af6-8f737f59ea6e"
              className="btn-secondary-tactile py-2 rounded-xl text-xs font-bold text-center flex items-center justify-center gap-1.5"
            >
              <Eye className="h-4 w-4 text-[#C85A17]" />
              <span>Ver Portal do Cliente Demo</span>
            </Link>
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenLogin();
              }}
              className="btn-secondary-tactile py-2 rounded-xl text-xs font-bold text-center"
            >
              Entrar no Painel
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
