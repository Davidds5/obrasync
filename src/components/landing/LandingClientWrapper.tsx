"use client";

import { useState } from "react";
import { Navbar } from "./Navbar";
import { Hero } from "./Hero";
import { HowItWorks } from "./HowItWorks";
import { Features } from "./Features";
import { TechStack } from "./TechStack";
import { Testimonials } from "./Testimonials";
import { Faq } from "./Faq";
import { CtaFinal } from "./CtaFinal";
import { Footer } from "./Footer";
import { AuthModals } from "./AuthModals";

export function LandingClientWrapper() {
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);

  return (
    <div className="min-h-screen text-[#1F140E] selection:bg-[#C85A17] selection:text-white antialiased bg-[#F7F3EE]">
      {/* 1. Navbar */}
      <Navbar
        onOpenLogin={() => setIsLoginOpen(true)}
        onOpenRegister={() => setIsRegisterOpen(true)}
      />

      {/* 2. Hero com Showcase Interativo */}
      <Hero onOpenRegister={() => setIsRegisterOpen(true)} />

      {/* 3. Como Funciona em 3 Passos */}
      <HowItWorks />

      {/* 4. Features Principais */}
      <Features />

      {/* 5. Engenharia & Tech Stack */}
      <TechStack />

      {/* 6. Casos de Sucesso & Depoimentos */}
      <Testimonials />

      {/* 7. FAQ em Accordion */}
      <Faq />

      {/* 8. CTA Final */}
      <CtaFinal onOpenRegister={() => setIsRegisterOpen(true)} />

      {/* 9. Footer */}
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
