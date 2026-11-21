"use client";

import { useState } from "react";
import { Navbar } from "./Navbar";
import { Hero } from "./Hero";
import { Features } from "./Features";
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

      {/* 4. FAQ */}
      <Faq />

      {/* 5. CTA final */}
      <CtaFinal onOpenRegister={() => setIsRegisterOpen(true)} />

      {/* 6. Footer */}
      <Footer />

      {/* 7. Modais de autenticação */}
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
