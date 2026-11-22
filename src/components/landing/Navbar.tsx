"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Compass, Menu, X } from "lucide-react";

interface NavbarProps {
  onOpenLogin: () => void;
  onOpenRegister: () => void;
}

export function Navbar({ onOpenLogin, onOpenRegister }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-200 ${
        isScrolled
          ? "border-b border-[#E5E7EB] bg-white/95 backdrop-blur-md shadow-xs"
          : "border-b border-transparent bg-white/80 backdrop-blur-sm"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 py-3.5">
        {/* Logo */}
        <Link
          href="/"
          className="flex items-center gap-2.5 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#18181B] focus-visible:ring-offset-2 rounded-lg"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#18181B] text-white shadow-xs transition-colors group-hover:bg-neutral-800">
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

        {/* Links Centrais Desktop: Recursos e FAQ */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-[#64748B]">
          <a
            href="#recursos"
            className="hover:text-[#171717] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#18181B] rounded"
          >
            Recursos
          </a>
          <a
            href="#faq"
            className="hover:text-[#171717] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#18181B] rounded"
          >
            FAQ
          </a>
        </nav>

        {/* Ações Desktop: Entrar em texto e Começar Grátis em botão carbono */}
        <div className="hidden sm:flex items-center gap-5">
          <button
            onClick={onOpenLogin}
            className="text-xs font-semibold text-[#171717] hover:text-black transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#18181B] rounded px-1.5 py-1"
          >
            Entrar
          </button>
          <button
            onClick={onOpenRegister}
            className="btn-tactile px-4 py-2 rounded-xl text-xs font-semibold shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#18181B] focus-visible:ring-offset-2"
          >
            Começar grátis
          </button>
        </div>

        {/* Botão Mobile Hamburger */}
        <div className="flex sm:hidden items-center gap-2">
          {!mobileMenuOpen && (
            <button
              onClick={onOpenRegister}
              className="btn-tactile px-3 py-1.5 rounded-lg text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#18181B]"
            >
              Cadastrar
            </button>
          )}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-1.5 text-[#171717] hover:bg-[#F8FAFC] rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#18181B]"
            aria-label={mobileMenuOpen ? "Fechar menu" : "Abrir menu"}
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
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenLogin();
              }}
              className="py-2 text-xs font-semibold text-[#171717] hover:bg-[#F8FAFC] rounded-lg text-center"
            >
              Entrar
            </button>
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenRegister();
              }}
              className="btn-tactile py-2 rounded-xl text-xs font-semibold text-center"
            >
              Começar grátis
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
