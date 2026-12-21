"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import {
  Award,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  CheckCircle2,
  FileText,
  ArrowRight,
  Calendar,
  Sparkles,
  Eye,
} from "lucide-react";
import type { CertificateItem } from "@/types/portfolio";
import ScrollAnimation from "./ScrollAnimation";
import { useLanguage } from "@/contexts/LanguageContext";
import CertificateModal from "./CertificateModal";

interface CertificatesProps {
  certifications?: (string | CertificateItem)[];
  studentName?: string;
}

export const Certificates: React.FC<CertificatesProps> = ({
  certifications = [],
  studentName = "Mateo Padilla Peña",
}) => {
  const { language } = useLanguage();
  const isEs = language === "es";

  const scrollRef = useRef<HTMLDivElement>(null);
  const [selectedCert, setSelectedCert] = useState<CertificateItem | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Normalize string | CertificateItem into CertificateItem
  const normalizedCerts: CertificateItem[] = certifications.map((raw, idx) => {
    if (typeof raw === "string") {
      let institution = "HackerRank";
      let name = raw;
      if (raw.includes("(") && raw.includes(")")) {
        const parts = raw.split("(");
        name = parts[0].trim();
        institution = parts[1].replace(")", "").trim();
      }
      return {
        id: `legacy-${idx}`,
        name,
        institution,
        date: "2024",
      };
    }
    return raw;
  });

  const scroll = (direction: "left" | "right") => {
    if (scrollRef.current) {
      const offset = direction === "left" ? -380 : 380;
      scrollRef.current.scrollBy({ left: offset, behavior: "smooth" });
    }
  };

  const handleOpenCertificate = (cert: CertificateItem) => {
    setSelectedCert(cert);
    setIsModalOpen(true);
  };

  const getInstitutionBadge = (institution?: string) => {
    const lower = (institution || "").toLowerCase();
    if (lower.includes("hackerrank")) {
      return {
        pill: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30",
        border: "hover:border-emerald-500/50",
        glow: "hover:shadow-emerald-500/10",
        bar: "bg-emerald-500",
      };
    }
    if (lower.includes("edutin")) {
      return {
        pill: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/30",
        border: "hover:border-blue-500/50",
        glow: "hover:shadow-blue-500/10",
        bar: "bg-blue-500",
      };
    }
    if (lower.includes("openbootcamp")) {
      return {
        pill: "bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/30",
        border: "hover:border-purple-500/50",
        glow: "hover:shadow-purple-500/10",
        bar: "bg-purple-500",
      };
    }
    return {
      pill: "bg-primary/10 text-primary border-primary/30",
      border: "hover:border-primary/50",
      glow: "hover:shadow-primary/10",
      bar: "bg-primary",
    };
  };

  return (
    <section id="certificates" className="py-24 px-6 border-t border-border/60 relative">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-6 mb-12">
          <ScrollAnimation direction="down" delay={0.1} className="max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-medium bg-primary/10 border border-primary/20 text-primary mb-3">
              <Award className="w-3 h-3" />
              <span>{isEs ? "Acreditaciones & Certificaciones" : "Accreditations & Certificates"}</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-foreground">
              {isEs ? "Certificaciones" : "Verified"}{" "}
              <span className="bg-gradient-to-r from-primary via-sky-500 to-blue-600 bg-clip-text text-transparent">
                {isEs ? "Técnicas" : "Certifications"}
              </span>
            </h2>
            <p className="mt-3 text-muted-foreground text-sm sm:text-base leading-relaxed">
              {isEs
                ? "Evaluaciones de código y acreditaciones oficiales verificadas en resolución de problemas algorítmicos, diseño de APIs RESTful y tecnologías backend/frontend."
                : "Official platform-verified accreditations in algorithmic problem solving, RESTful API architecture, and modern full-stack development."}
            </p>
          </ScrollAnimation>

          {/* Navigation buttons and link to dedicated certificates view */}
          <div className="flex items-center gap-3 self-end md:self-auto shrink-0">
            <Link
              href="/certificates"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline px-3 py-2 rounded-xl hover:bg-primary/5 transition-colors cursor-pointer"
            >
              <span>{isEs ? "Ver galería completa" : "View all certificates"}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>

            <div className="flex items-center gap-1.5 p-1 rounded-xl border border-border bg-card shadow-xs">
              <button
                type="button"
                onClick={() => scroll("left")}
                aria-label="Desplazar hacia la izquierda"
                className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => scroll("right")}
                aria-label="Desplazar hacia la derecha"
                className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Horizontal scrollable track */}
        <div
          ref={scrollRef}
          tabIndex={0}
          role="region"
          aria-label={isEs ? "Lista de certificaciones" : "Certifications list"}
          className="flex gap-5 overflow-x-auto pb-6 pt-1 px-1 scroll-smooth snap-x snap-mandatory focus:outline-hidden"
          style={{
            scrollbarWidth: "thin",
          }}
        >
          {normalizedCerts.map((cert, index) => {
            const badgeTheme = getInstitutionBadge(cert.institution);

            return (
              <div
                key={cert.id || index}
                className="snap-start shrink-0 w-[300px] sm:w-[350px] flex flex-col justify-between rounded-2xl border border-border bg-card/80 backdrop-blur-sm p-5 shadow-xs hover:shadow-xl transition-all duration-300 group hover:-translate-y-1 relative overflow-hidden"
              >
                {/* Top colored accent line */}
                <div
                  className={`absolute top-0 left-0 right-0 h-1 ${badgeTheme.bar} opacity-80 group-hover:opacity-100 transition-opacity`}
                />

                {/* Thumbnail / Miniatura visual de PDF */}
                <div
                  onClick={() => handleOpenCertificate(cert)}
                  className="relative mb-3.5 w-full h-36 rounded-xl overflow-hidden border border-border/80 bg-slate-950/40 shadow-inner cursor-pointer group/thumb"
                >
                  {cert.image ? (
                    <img
                      src={cert.image}
                      alt={cert.name}
                      className="w-full h-full object-cover object-top transition-transform duration-500 group-hover/thumb:scale-105"
                      loading="lazy"
                    />
                  ) : (
                    <div className="w-full h-full p-3.5 flex flex-col justify-between bg-gradient-to-br from-card via-muted/40 to-muted/80">
                      <div className="flex items-center justify-between">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${badgeTheme.pill}`}
                        >
                          {cert.institution || "HackerRank"}
                        </span>
                        <Award className="w-4 h-4 text-primary opacity-60" />
                      </div>
                      <div className="space-y-0.5">
                        <p className="text-xs font-semibold text-foreground line-clamp-2">
                          {cert.name}
                        </p>
                        <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                          <FileText className="w-3 h-3 text-primary" />
                          {isEs ? "Acreditación Verificada" : "Verified Credential"}
                        </span>
                      </div>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent opacity-0 group-hover/thumb:opacity-100 transition-opacity duration-300 flex items-end justify-between p-2.5">
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-white bg-black/60 backdrop-blur-md px-2 py-0.5 rounded-md border border-white/10 shadow-xs">
                      <Eye className="w-3 h-3 text-primary" />
                      <span>{isEs ? "Ver Certificado" : "Preview"}</span>
                    </span>
                    <span className="text-[9px] text-white/90 font-mono">
                      {cert.document ? "PDF" : "Credential"}
                    </span>
                  </div>
                </div>

                {/* Card Top */}
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span
                      className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${badgeTheme.pill}`}
                    >
                      {cert.institution || "HackerRank"}
                    </span>

                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>{isEs ? "Verificado" : "Verified"}</span>
                    </span>
                  </div>

                  <h3 className="text-base sm:text-lg font-bold text-foreground group-hover:text-primary transition-colors line-clamp-2">
                    {cert.name}
                  </h3>

                  {cert.description && (
                    <p className="mt-2 text-xs text-muted-foreground line-clamp-3 leading-relaxed">
                      {cert.description}
                    </p>
                  )}
                </div>

                {/* Card Bottom Meta & Actions */}
                <div className="mt-5 pt-4 border-t border-border/60 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-mono">
                    <Calendar className="w-3.5 h-3.5 text-primary" />
                    <span>{cert.date || "2024"}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    {cert.credentialUrl && (
                      <a
                        href={cert.credentialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        title={isEs ? "Verificar credencial oficial" : "Verify official credential"}
                        className="p-2 rounded-lg border border-border text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}

                    <button
                      type="button"
                      onClick={() => handleOpenCertificate(cert)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-primary text-primary-foreground hover:bg-primary/90 transition-all shadow-xs cursor-pointer group-hover:scale-105"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>{isEs ? "Ver PDF" : "View PDF"}</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Interactive Modal Viewer */}
      <CertificateModal
        certificate={selectedCert}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        studentName={studentName}
      />
    </section>
  );
};

export default Certificates;

