"use client";

import { useState } from "react";
import { Navbar } from "./Navbar";
import { Hero } from "./Hero";
import { HowItWorks } from "./HowItWorks";
import { Features } from "./Features";
import { Testimonials } from "./Testimonials";
import { Faq } from "./Faq";
import { CtaFinal } from "./CtaFinal";
import { Footer } from "./Footer";
import { AuthModals } from "./AuthModals";

export function LandingClientWrapper() {
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);

  return (
    <div className="min-h-screen text-[#141416] selection:bg-[#18181B] selection:text-white antialiased bg-gradient-to-b from-[#FFFFFF] via-[#F4F4F6] via-35% to-[#ECECEE]">
      {/* 1. Navbar */}
      <Navbar
        onOpenLogin={() => setIsLoginOpen(true)}
        onOpenRegister={() => setIsRegisterOpen(true)}
      />

      {/* 2. Hero com Showcase Interativo */}
      <Hero onOpenRegister={() => setIsRegisterOpen(true)} />

      {/* 3. Como Funciona em 3 Passos */}
      <HowItWorks />

      {/* 4. Recursos de Alto Padrão para Arquitetos */}
      <Features />

      {/* 5. Casos de Sucesso & Depoimentos */}
      <Testimonials />

      {/* 6. FAQ em Accordion */}
      <Faq />

      {/* 7. CTA Final */}
      <CtaFinal onOpenRegister={() => setIsRegisterOpen(true)} />

      {/* 8. Footer */}
      <Footer />

      {/* 10. Modais de Autenticação */}
      <AuthModals
        isLoginOpen={isLoginOpen}
        isRegisterOpen={isRegisterOpen}
        onCloseLogin={() => setIsLoginOpen(false)}
        onCloseRegister={() => setIsRegisterOpen(false)}
        onSwitchToRegister={() => {
          setIsLoginOpen(false);
          setIsRegisterOpen(true);
        }}
        onSwitchToLogin={() => {
          setIsRegisterOpen(false);
          setIsLoginOpen(true);
        }}
      />
    </div>
  );
}
