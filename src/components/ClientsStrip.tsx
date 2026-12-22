"use client";

import React, { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import type { ClientItem } from "@/types/portfolio";
import { useLanguage } from "@/contexts/LanguageContext";

interface ClientsStripProps {
  clients?: ClientItem[];
}

export const ClientsStrip: React.FC<ClientsStripProps> = ({ clients = [] }) => {
  const { language } = useLanguage();
  const isEs = language === "es";
  const prefersReducedMotion = useReducedMotion();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!clients || clients.length === 0) return null;

  // Duplicate list for seamless infinite loop
  const track = [...clients, ...clients];

  return (
    <section
      aria-label={isEs ? "Empresas y clientes" : "Companies and clients"}
      className="py-12 border-t border-border/50 overflow-hidden"
    >
      <div className="max-w-6xl mx-auto px-6 mb-7 text-center">
        <p className="text-[11px] font-mono uppercase tracking-[0.22em] text-muted-foreground">
          {isEs
            ? "Empresas y clientes con los que he trabajado"
            : "Companies & clients I've worked with"}
        </p>
      </div>

      {/* Continuous borderless marquee with edge fades */}
      <div className="relative w-full overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]">
        <motion.div
          className="flex items-center gap-12 sm:gap-16 w-max"
          animate={
            mounted && !prefersReducedMotion
              ? {
                  x: ["0%", "-50%"],
                }
              : undefined
          }
          transition={{
            duration: Math.max(18, clients.length * 3.5),
            ease: "linear",
            repeat: Infinity,
          }}
        >
          {track.map((client, idx) => {
            const item = (
              <div className="flex items-center gap-3 shrink-0 opacity-60 hover:opacity-100 grayscale hover:grayscale-0 transition-all duration-300 select-none">
                {client.logo && (
                  <img
                    src={client.logo}
                    alt=""
                    className="h-8 w-auto max-w-[44px] object-contain shrink-0"
                    loading="lazy"
                  />
                )}
                <span className="text-base sm:text-lg font-semibold tracking-tight text-foreground whitespace-nowrap">
                  {client.name}
                </span>
              </div>
            );

            return client.website ? (
              <a
                key={`${client.id}-${idx}`}
                href={client.website}
                target="_blank"
                rel="noopener noreferrer"
                className="shrink-0"
              >
                {item}
              </a>
            ) : (
              <div key={`${client.id}-${idx}`} className="shrink-0">
                {item}
              </div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
};

export default ClientsStrip;
