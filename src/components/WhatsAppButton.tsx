"use client";

import React from "react";
import { useLanguage } from "@/contexts/LanguageContext";

export const WhatsAppButton: React.FC = () => {
  const { language, data } = useLanguage();
  const isEs = language === "es";

  const rawPhone = data?.personal?.phone || "+57 321 618 7473";
  const digits = rawPhone.replace(/\D/g, "");
  const message = isEs
    ? "Hola Mateo, vi tu portafolio y me gustaría conversar contigo."
    : "Hi Mateo, I saw your portfolio and would love to connect with you.";

  const href = `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={isEs ? "Contactar por WhatsApp" : "Contact via WhatsApp"}
      title={isEs ? "Escríbeme por WhatsApp" : "Chat on WhatsApp"}
      className="fixed bottom-6 right-6 z-40 inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/30 hover:shadow-xl hover:shadow-primary/40 hover:scale-105 active:scale-95 transition-all duration-200"
    >
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        className="w-6 h-6"
        aria-hidden="true"
      >
        <path d="M12.031 2C6.504 2 2.008 6.496 2.008 12.023c0 1.766.462 3.49 1.339 5.008L2 22l5.106-1.338a9.978 9.978 0 0 0 4.925 1.298h.004c5.526 0 10.022-4.496 10.022-10.023C22.057 6.496 17.561 2 12.031 2zm5.854 14.155c-.246.693-1.448 1.326-1.999 1.408-.509.076-1.169.108-1.889-.12-.437-.139-.998-.324-1.718-.635-3.021-1.305-4.994-4.35-5.145-4.552-.151-.201-1.228-1.635-1.228-3.118 0-1.484.777-2.214 1.053-2.515.276-.301.602-.377.803-.377.201 0 .402.002.578.01.186.009.435-.071.681.521.246.593.84 2.049.915 2.199.075.151.125.327.025.528-.1.201-.151.327-.301.503-.151.176-.317.393-.452.528-.151.151-.308.314-.132.616.176.301.782 1.291 1.679 2.091 1.154 1.028 2.126 1.347 2.427 1.498.301.151.477.126.653-.075.176-.201.754-.879.955-1.181.201-.301.402-.251.678-.151.276.101 1.758.829 2.059.98.301.151.502.226.578.352.075.126.075.729-.171 1.422z" />
      </svg>
    </a>
  );
};

export default WhatsAppButton;
