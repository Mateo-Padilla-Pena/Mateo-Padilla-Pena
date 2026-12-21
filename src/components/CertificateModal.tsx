"use client";

import React, { useRef, useState } from "react";
import {
  X,
  Download,
  ExternalLink,
  Award,
  CheckCircle2,
  Calendar,
  Building2,
  FileText,
  Loader2,
  Sparkles,
  Maximize2,
  ShieldCheck,
  Share2,
  Check,
} from "lucide-react";
import type { CertificateItem } from "@/types/portfolio";
import { useLanguage } from "@/contexts/LanguageContext";

interface CertificateModalProps {
  certificate: CertificateItem | null;
  isOpen: boolean;
  onClose: () => void;
  studentName?: string;
}

export const CertificateModal: React.FC<CertificateModalProps> = ({
  certificate,
  isOpen,
  onClose,
  studentName = "Mateo Padilla Peña",
}) => {
  const { language } = useLanguage();
  const isEs = language === "es";
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const certContainerRef = useRef<HTMLDivElement>(null);

  if (!isOpen || !certificate) return null;

  const isPdfDocument =
    Boolean(certificate.document) &&
    (certificate.document!.endsWith(".pdf") ||
      certificate.document!.includes("pdf") ||
      certificate.document!.includes("firebasestorage"));

  const hasDirectMedia = Boolean(certificate.document || certificate.image);

  // Institution color theming
  const getInstitutionStyle = (inst?: string) => {
    const lower = (inst || "").toLowerCase();
    if (lower.includes("hackerrank")) {
      return {
        bg: "bg-emerald-500/10 text-emerald-500 border-emerald-500/30",
        pill: "bg-emerald-500 text-white",
        accent: "#10b981",
        label: "HackerRank Verified",
      };
    }
    if (lower.includes("edutin")) {
      return {
        bg: "bg-blue-500/10 text-blue-500 border-blue-500/30",
        pill: "bg-blue-600 text-white",
        accent: "#2563eb",
        label: "Edutin Academy",
      };
    }
    if (lower.includes("openbootcamp")) {
      return {
        bg: "bg-purple-500/10 text-purple-500 border-purple-500/30",
        pill: "bg-purple-600 text-white",
        accent: "#9333ea",
        label: "OpenBootcamp",
      };
    }
    return {
      bg: "bg-primary/10 text-primary border-primary/30",
      pill: "bg-primary text-primary-foreground",
      accent: "#2563eb",
      label: inst || "Certificado Oficial",
    };
  };

  const instStyle = getInstitutionStyle(certificate.institution);

  // Dynamic PDF download generation from the digital credential view
  const handleDownloadDigitalPdf = async () => {
    if (certificate.document) {
      window.open(certificate.document, "_blank");
      return;
    }

    try {
      setIsExportingPdf(true);

      const html2pdfModule = await import("html2pdf.js");
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const html2pdf: any = html2pdfModule.default || html2pdfModule;

      const element = certContainerRef.current;
      if (!element) return;

      const filename = `Certificado_${certificate.name.replace(/[^a-zA-Z0-9]/g, "_")}_Mateo_Padilla.pdf`;

      await html2pdf()
        .set({
          margin: 10,
          filename,
          image: { type: "jpeg", quality: 0.98 },
          html2canvas: {
            scale: 2,
            useCORS: true,
            allowTaint: true,
            backgroundColor: "#ffffff",
          },
          jsPDF: {
            unit: "mm",
            format: "a4",
            orientation: "landscape",
          },
        })
        .from(element)
        .save();
    } catch (err) {
      console.error("Error al exportar certificado PDF:", err);
      window.print();
    } finally {
      setIsExportingPdf(false);
    }
  };

  const handleCopyLink = () => {
    if (typeof window !== "undefined") {
      const url = `${window.location.origin}/certificates#${certificate.id}`;
      navigator.clipboard.writeText(url);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/75 backdrop-blur-md animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl max-h-[92vh] flex flex-col rounded-2xl border border-border bg-card shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-border bg-muted/40 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 text-primary shrink-0">
              <Award className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span
                  className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${instStyle.bg}`}
                >
                  {certificate.institution || "Acreditación Oficial"}
                </span>
                {certificate.category && (
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-muted text-muted-foreground border border-border/60">
                    {certificate.category}
                  </span>
                )}
                <span className="text-[11px] text-emerald-500 font-medium inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {isEs ? "Acreditado" : "Verified"}
                </span>
              </div>
              <h3 className="text-base sm:text-lg font-bold text-foreground truncate mt-0.5">
                {certificate.name}
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyLink}
              title={isEs ? "Copiar enlace directo" : "Copy direct link"}
              className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/80 transition-colors cursor-pointer"
            >
              {copiedLink ? (
                <Check className="w-4 h-4 text-emerald-500" />
              ) : (
                <Share2 className="w-4 h-4" />
              )}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/80 transition-colors cursor-pointer"
              aria-label="Cerrar modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body / Viewer */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-background/50">
          {/* Case 1: Real PDF document embed */}
          {isPdfDocument && certificate.document ? (
            <div className="flex flex-col gap-4">
              <div className="w-full h-[62vh] rounded-xl overflow-hidden border border-border bg-slate-900 shadow-inner">
                <iframe
                  src={`${certificate.document}#toolbar=1&navpanes=0`}
                  title={certificate.name}
                  className="w-full h-full border-none"
                />
              </div>
            </div>
          ) : certificate.image ? (
            /* Case 2: Direct certificate image */
            <div className="flex flex-col items-center justify-center p-2 rounded-xl border border-border bg-muted/20">
              <img
                src={certificate.image}
                alt={certificate.name}
                className="max-h-[65vh] w-auto object-contain rounded-lg shadow-md"
              />
            </div>
          ) : (
            /* Case 3: Interactive High-Fidelity Digital Credential View (Prioritizes PDF generation) */
            <div className="flex flex-col items-center justify-center">
              <div
                ref={certContainerRef}
                className="w-full max-w-2xl bg-white text-slate-900 rounded-xl p-8 sm:p-10 border-4 border-double border-slate-300 shadow-xl relative overflow-hidden text-center"
                style={{
                  backgroundImage:
                    "radial-gradient(#e2e8f0 1px, transparent 1px)",
                  backgroundSize: "20px 20px",
                }}
              >
                {/* Decorative border corners */}
                <div className="absolute top-2 left-2 w-8 h-8 border-t-2 border-l-2 border-primary/60" />
                <div className="absolute top-2 right-2 w-8 h-8 border-t-2 border-r-2 border-primary/60" />
                <div className="absolute bottom-2 left-2 w-8 h-8 border-b-2 border-l-2 border-primary/60" />
                <div className="absolute bottom-2 right-2 w-8 h-8 border-b-2 border-r-2 border-primary/60" />

                {/* Top Badge */}
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 border border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-600 mb-4">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>
                    {isEs
                      ? "Certificado de Acreditación Profesional"
                      : "Certificate of Professional Achievement"}
                  </span>
                </div>

                <div className="my-2">
                  <span className="text-xs uppercase tracking-widest text-slate-500 font-semibold block">
                    {isEs ? "Otorgado formalmente a" : "Proudly presented to"}
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-1 mb-2 font-serif">
                    {studentName}
                  </h2>
                  <div className="w-24 h-0.5 bg-primary mx-auto my-3" />
                </div>

                <div className="my-4">
                  <span className="text-xs text-slate-500">
                    {isEs
                      ? "Por haber demostrado dominio satisfactorio y competencias en:"
                      : "For successfully demonstrating verified proficiency and skills in:"}
                  </span>
                  <h3 className="text-lg sm:text-xl font-bold text-primary mt-1">
                    {certificate.name}
                  </h3>
                  {certificate.description && (
                    <p className="text-xs text-slate-600 max-w-lg mx-auto mt-2 leading-relaxed">
                      {certificate.description}
                    </p>
                  )}
                </div>

                {/* Bottom credentials bar */}
                <div className="mt-6 pt-5 border-t border-slate-200 grid grid-cols-3 gap-3 text-left">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">
                      {isEs ? "Institución" : "Issuer"}
                    </span>
                    <span className="text-xs font-bold text-slate-800">
                      {certificate.institution || "HackerRank"}
                    </span>
                  </div>
                  <div className="text-center">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">
                      {isEs ? "Fecha de Emisión" : "Issue Date"}
                    </span>
                    <span className="text-xs font-semibold text-slate-700">
                      {certificate.date || "2024"}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">
                      {isEs ? "ID de Credencial" : "Credential ID"}
                    </span>
                    <span className="text-[11px] font-mono text-slate-600">
                      MPP-{String(certificate.id).toUpperCase().slice(0, 10)}
                    </span>
                  </div>
                </div>

                {/* Verification Watermark */}
                <div className="mt-5 flex items-center justify-center gap-1.5 text-[11px] text-emerald-700 font-semibold bg-emerald-50 py-1.5 px-3 rounded-lg border border-emerald-200">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>
                    {isEs
                      ? "Credencial Oficial Verificada en Plataforma"
                      : "Official Platform Verified Credential"}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer actions */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-5 py-4 border-t border-border bg-card shrink-0">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Calendar className="w-3.5 h-3.5 text-primary" />
            <span>
              {isEs ? "Fecha:" : "Date:"}{" "}
              <strong className="text-foreground">
                {certificate.date || "2024"}
              </strong>
            </span>
            <span className="opacity-40">•</span>
            <Building2 className="w-3.5 h-3.5 text-primary" />
            <span>
              {isEs ? "Emisor:" : "Issuer:"}{" "}
              <strong className="text-foreground">
                {certificate.institution || "HackerRank"}
              </strong>
            </span>
          </div>

          <div className="flex items-center gap-2.5 w-full sm:w-auto">
            {certificate.credentialUrl && (
              <a
                href={certificate.credentialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold border border-border bg-card hover:bg-muted text-foreground transition-colors cursor-pointer"
              >
                <span>{isEs ? "Verificar en Línea" : "Verify Online"}</span>
                <ExternalLink className="w-3.5 h-3.5 text-muted-foreground" />
              </a>
            )}

            <button
              type="button"
              onClick={handleDownloadDigitalPdf}
              disabled={isExportingPdf}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-primary text-primary-foreground hover:bg-primary/90 transition-all shadow-sm hover:shadow cursor-pointer disabled:opacity-50"
            >
              {isExportingPdf ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>{isEs ? "Generando..." : "Exporting..."}</span>
                </>
              ) : (
                <>
                  <Download className="w-3.5 h-3.5" />
                  <span>{isEs ? "Descargar PDF" : "Download PDF"}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CertificateModal;

