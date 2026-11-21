"use client";

import React, { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "@/lib/motion";

interface ScrollRevealProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
  delay?: number;   // Delay em milissegundos para escalonamento (stagger)
  offset?: number;  // Deslocamento vertical em pixels (padrão: 14px, sutil)
  duration?: number;// Duração em milissegundos (padrão: 320ms, corporativo)
}

/**
 * ScrollReveal — Animação de entrada fluida e ultra-leve para arquitetura e SaaS.
 * 
 * Vantagens técnicas:
 * 1. Zero dependências extras (API nativa IntersectionObserver).
 * 2. 60 FPS estáveis na GPU (transform3d e opacity).
 * 3. Acessibilidade nativa: respeita prefers-reduced-motion.
 * 4. Dispara uma única vez para garantir estabilidade visual.
 */
export function ScrollReveal({
  children,
  className = "",
  delay = 0,
  offset = 14,
  duration = 320,
  style,
  ...rest
}: ScrollRevealProps) {
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    // Se o usuário prefere movimento reduzido, revela imediatamente sem transição
    if (prefersReducedMotion()) {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(entry.target);
        }
      },
      {
        threshold: 0.08,
        rootMargin: "0px 0px -20px 0px",
      }
    );

    observer.observe(el);

    return () => {
      observer.disconnect();
    };
  }, []);

  return (
    <div
      ref={ref}
      style={{
        ...style,
        transitionDuration: `${duration}ms`,
        transitionDelay: `${delay}ms`,
        transform: isVisible ? "translate3d(0, 0, 0)" : `translate3d(0, ${offset}px, 0)`,
      }}
      className={[
        "transition-all ease-[cubic-bezier(0.16,1,0.3,1)] will-change-[transform,opacity]",
        isVisible ? "opacity-100" : "opacity-0 pointer-events-none",
        className,
      ].join(" ")}
      {...rest}
    >
      {children}
    </div>
  );
}
