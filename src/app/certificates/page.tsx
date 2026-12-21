"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Award,
  Search,
  CheckCircle2,
  ExternalLink,
  FileText,
  Calendar,
  Building2,
  RotateCcw,
  Sparkles,
  Download,
  ShieldCheck,
  Eye,
} from "lucide-react";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import CertificateModal from "@/components/CertificateModal";
import { FloatingCvButton } from "@/components/CvDownloadModal";
import { useLanguage } from "@/contexts/LanguageContext";
import type { PortfolioData, CertificateItem } from "@/types/portfolio";

export default function CertificatesPage() {
  const { data, language } = useLanguage();
  const isEs = language === "es";

  const rawCertifications = data?.certifications || [];

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedInstitution, setSelectedInstitution] = useState<string>("all");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedCert, setSelectedCert] = useState<CertificateItem | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Normalize string | CertificateItem into CertificateItem
  const certificates: CertificateItem[] = useMemo(() => {
    return rawCertifications.map((raw, idx) => {
      if (typeof raw === "string") {
        let institution = "HackerRank";
        let name = raw;
        if (raw.includes("(") && raw.includes(")")) {
          const parts = raw.split("(");
          name = parts[0].trim();
          institution = parts[1].replace(")", "").trim();
        }
        return {
          id: `cert_${idx}`,
          name,
          institution,
          date: "2024",
        };
      }
      return raw;
    });
  }, [rawCertifications]);

  // Unique institutions
  const institutions = useMemo(() => {
    const set = new Set<string>();
    certificates.forEach((c) => {
      if (c.institution) set.add(c.institution);
    });
    return Array.from(set);
  }, [certificates]);

  // Unique categories
  const categories = useMemo(() => {
    const set = new Set<string>();
    certificates.forEach((c) => {
      if (c.category) set.add(c.category);
    });
    return Array.from(set);
  }, [certificates]);

  // Filtered certificates
  const filteredCertificates = useMemo(() => {
    return certificates.filter((cert) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        cert.name.toLowerCase().includes(q) ||
        (cert.institution && cert.institution.toLowerCase().includes(q)) ||
        (cert.description && cert.description.toLowerCase().includes(q)) ||
        (cert.category && cert.category.toLowerCase().includes(q));

      const matchesInstitution =
        selectedInstitution === "all" ||
        (cert.institution &&
          cert.institution.toLowerCase() === selectedInstitution.toLowerCase());

      const matchesCategory =
        selectedCategory === "all" ||
        (cert.category &&
          cert.category.toLowerCase() === selectedCategory.toLowerCase());

      return matchesSearch && matchesInstitution && matchesCategory;
    });
  }, [certificates, searchQuery, selectedInstitution, selectedCategory]);

  const handleOpenCertificate = (cert: CertificateItem) => {
    setSelectedCert(cert);
    setIsModalOpen(true);
  };

  const getInstitutionStyle = (inst?: string) => {
    const lower = (inst || "").toLowerCase();
    if (lower.includes("hackerrank")) {
      return {
        pill: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30",
        bar: "bg-emerald-500",
      };
    }
    if (lower.includes("edutin")) {
      return {
        pill: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/30",
        bar: "bg-blue-500",
      };
    }
    if (lower.includes("openbootcamp")) {
      return {
        pill: "bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/30",
        bar: "bg-purple-500",
      };
    }
    return {
      pill: "bg-primary/10 text-primary border-primary/30",
      bar: "bg-primary",
    };
  };

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors duration-200">
      <Navigation name={data?.personal?.name || "Mateo Padilla Peña"} />

      <main className="pt-28 pb-20 px-6 max-w-6xl mx-auto">
        {/* Back Link */}
        <div className="mb-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors group cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            <span>{isEs ? "Volver al inicio" : "Back to portfolio"}</span>
          </Link>
        </div>

        {/* Page Header */}
        <div className="max-w-3xl mb-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-medium bg-primary/10 border border-primary/20 text-primary mb-3">
            <Award className="w-3 h-3" />
            <span>
              {isEs
                ? "Acreditaciones & Certificaciones Oficiales"
                : "Official Accreditations & Certificates"}
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-foreground">
            {isEs ? "Certificados" : "Professional"}{" "}
            <span className="bg-gradient-to-r from-primary via-sky-500 to-blue-600 bg-clip-text text-transparent">
              {isEs ? "Profesionales" : "Certifications"}
            </span>
          </h1>

          <p className="mt-3 text-muted-foreground text-sm sm:text-base leading-relaxed">
            {isEs
              ? "Acreditaciones técnicas verificadas en resolución de problemas algorítmicos, desarrollo backend, APIs RESTful y arquitecturas de software. Puedes consultar la credencial digital o descargar el certificado oficial en formato PDF."
              : "Verified technical credentials in algorithmic problem solving, backend software engineering, REST APIs, and modern architectures. View live digital credentials or export official PDF documents."}
          </p>
        </div>

        {/* Controls: Search and Filters */}
        <div className="space-y-4 mb-10">
          {/* Search bar */}
          <div className="relative max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                isEs
                  ? "Buscar por nombre, tecnología o emisor..."
                  : "Search by title, technology, or issuer..."
              }
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-card/80 text-foreground placeholder:text-muted-foreground text-sm focus:outline-hidden focus:border-primary focus:ring-1 focus:ring-primary transition-all"
            />
          </div>

          {/* Filter Pills */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="text-xs font-bold text-muted-foreground mr-1">
              {isEs ? "Emisor:" : "Issuer:"}
            </span>
            <button
              type="button"
              onClick={() => setSelectedInstitution("all")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                selectedInstitution === "all"
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "bg-card border border-border text-muted-foreground hover:text-foreground"
              }`}
            >
              {isEs ? "Todos" : "All"} ({certificates.length})
            </button>

            {institutions.map((inst) => (
              <button
                key={inst}
                type="button"
                onClick={() => setSelectedInstitution(inst)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  selectedInstitution === inst
                    ? "bg-primary text-primary-foreground shadow-xs"
                    : "bg-card border border-border text-muted-foreground hover:text-foreground"
                }`}
              >
                {inst}
              </button>
            ))}

            {(selectedInstitution !== "all" ||
              selectedCategory !== "all" ||
              searchQuery) && (
              <button
                type="button"
                onClick={() => {
                  setSelectedInstitution("all");
                  setSelectedCategory("all");
                  setSearchQuery("");
                }}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-red-500 hover:bg-red-500/10 border border-red-500/20 transition-colors cursor-pointer ml-auto"
              >
                <RotateCcw className="w-3 h-3" />
                <span>{isEs ? "Limpiar filtros" : "Reset filters"}</span>
              </button>
            )}
          </div>
        </div>

        {/* Certificate Cards Grid */}
        {filteredCertificates.length > 0 ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCertificates.map((cert) => {
              const theme = getInstitutionStyle(cert.institution);

              return (
                <div
                  key={cert.id}
                  className="rounded-2xl border border-border bg-card/80 backdrop-blur-sm p-6 shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col justify-between group hover:-translate-y-1 relative overflow-hidden"
                >
                  {/* Top bar accent */}
                  <div
                    className={`absolute top-0 left-0 right-0 h-1.5 ${theme.bar} opacity-75 group-hover:opacity-100 transition-opacity`}
                  />

                  {/* Thumbnail / Miniatura visual de PDF */}
                  <div
                    onClick={() => handleOpenCertificate(cert)}
                    className="relative mb-4 w-full h-44 rounded-xl overflow-hidden border border-border/80 bg-slate-950/40 shadow-inner cursor-pointer group/thumb"
                  >
                    {cert.image ? (
                      <img
                        src={cert.image}
                        alt={cert.name}
                        className="w-full h-full object-cover object-top transition-transform duration-500 group-hover/thumb:scale-105"
                        loading="lazy"
                      />
                    ) : (
                      <div className="w-full h-full p-4 flex flex-col justify-between bg-gradient-to-br from-card via-muted/40 to-muted/80">
                        <div className="flex items-center justify-between">
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${theme.pill}`}
                          >
                            {cert.institution || "HackerRank"}
                          </span>
                          <Award className="w-4 h-4 text-primary opacity-60" />
                        </div>
                        <div className="space-y-1">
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
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent opacity-0 group-hover/thumb:opacity-100 transition-opacity duration-300 flex items-end justify-between p-3">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-white bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-lg border border-white/10 shadow-xs">
                        <Eye className="w-3.5 h-3.5 text-primary" />
                        <span>{isEs ? "Ver Certificado" : "Preview"}</span>
                      </span>
                      <span className="text-[10px] text-white/90 font-mono">
                        {cert.document ? "PDF" : "Credential"}
                      </span>
                    </div>
                  </div>

                  <div>
                    {/* Header with Issuer badge and Verified status */}
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span
                        className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${theme.pill}`}
                      >
                        {cert.institution || "HackerRank"}
                      </span>

                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>{isEs ? "Verificado" : "Verified"}</span>
                      </span>
                    </div>

                    <h2 className="text-lg font-bold text-foreground group-hover:text-primary transition-colors">
                      {cert.name}
                    </h2>

                    {cert.category && (
                      <span className="inline-block mt-1 text-[10px] font-mono px-2 py-0.5 rounded-md bg-muted text-muted-foreground border border-border/60">
                        {cert.category}
                      </span>
                    )}

                    {cert.description && (
                      <p className="mt-3 text-xs text-muted-foreground leading-relaxed line-clamp-3">
                        {cert.description}
                      </p>
                    )}
                  </div>

                  {/* Footer with date and action buttons */}
                  <div className="mt-6 pt-4 border-t border-border/60 flex items-center justify-between gap-3">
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
                          title={
                            isEs
                              ? "Verificar en sitio oficial"
                              : "Verify on official website"
                          }
                          className="p-2 rounded-lg border border-border text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}

                      <button
                        type="button"
                        onClick={() => handleOpenCertificate(cert)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-primary text-primary-foreground hover:bg-primary/90 transition-all shadow-xs hover:shadow cursor-pointer group-hover:scale-105"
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
        ) : (
          /* Empty state */
          <div className="text-center py-16 px-4 rounded-2xl border border-dashed border-border bg-card/40 max-w-md mx-auto">
            <Award className="w-10 h-10 text-muted-foreground mx-auto mb-3 opacity-50" />
            <h3 className="text-base font-bold text-foreground">
              {isEs
                ? "No se encontraron certificados"
                : "No certificates found"}
            </h3>
            <p className="text-xs text-muted-foreground mt-1 mb-4">
              {isEs
                ? "Intenta con otro término de búsqueda o limpia los filtros."
                : "Try searching for a different term or reset your active filters."}
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedInstitution("all");
                setSelectedCategory("all");
                setSearchQuery("");
              }}
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-primary text-primary-foreground hover:bg-primary/90 transition-colors cursor-pointer"
            >
              {isEs ? "Restablecer filtros" : "Reset filters"}
            </button>
          </div>
        )}
      </main>

      {/* Floating CV Action Button */}
      <FloatingCvButton />

      {/* Interactive Certificate Viewer Modal */}
      <CertificateModal
        certificate={selectedCert}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        studentName={data?.personal?.name || "Mateo Padilla Peña"}
      />

      <Footer name={data?.personal?.name || "Mateo Padilla Peña"} />
    </div>
  );
}

