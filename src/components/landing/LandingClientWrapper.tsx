"use client";

import { useState } from "react";
import { Navbar } from "./Navbar";
import { Hero } from "./Hero";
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
    <div className="min-h-screen bg-[#FAFAFA] text-[#171717] selection:bg-[#171717] selection:text-white antialiased">
      {/* 1. Navbar */}
      <Navbar
        onOpenLogin={() => setIsLoginOpen(true)}
        onOpenRegister={() => setIsRegisterOpen(true)}
      />

      {/* 2. Hero mantido intacto */}
      <Hero onOpenRegister={() => setIsRegisterOpen(true)} />

      {/* 3. Seção Unificada: Do canteiro ao cliente em 3 passos */}
      <Features />

      {/* 4. Casos de sucesso (renderiza null quando vazio) */}
      <Testimonials />

      {/* 5. FAQ */}
      <Faq />

      {/* 6. CTA final */}
      <CtaFinal onOpenRegister={() => setIsRegisterOpen(true)} />

      {/* 7. Footer */}
      <Footer />

      {/* 8. Modais de autenticação */}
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
