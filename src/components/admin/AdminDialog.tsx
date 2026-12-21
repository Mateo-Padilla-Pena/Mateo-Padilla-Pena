"use client";

import React, { useEffect } from "react";
import {
  AlertTriangle,
  Trash2,
  Info,
  CheckCircle2,
  AlertCircle,
  X,
  HelpCircle,
  Loader2,
} from "lucide-react";

export type DialogVariant = "danger" | "warning" | "info" | "primary" | "error" | "success";

export interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  description: string;
  detail?: string;
  confirmText?: string;
  cancelText?: string;
  variant?: DialogVariant;
  isLoading?: boolean;
  onConfirm: () => void | Promise<void>;
  onClose: () => void;
}

export interface AlertDialogProps {
  isOpen: boolean;
  title?: string;
  message: string;
  variant?: DialogVariant;
  buttonText?: string;
  onClose: () => void;
}

/**
 * Diálogo personalizado para confirmaciones críticas (eliminación, migración, reset)
 * Diseñado con el estilo dark glassmorphism del dashboard admin, sin usar alertas del navegador.
 */
export const AdminConfirmDialog: React.FC<ConfirmDialogProps> = ({
  isOpen,
  title,
  description,
  detail,
  confirmText = "Confirmar",
  cancelText = "Cancelar",
  variant = "danger",
  isLoading = false,
  onConfirm,
  onClose,
}) => {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isLoading) {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    // Bloquear scroll de fondo
    document.body.style.overflow = "hidden";

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [isOpen, isLoading, onClose]);

  if (!isOpen) return null;

  const getVariantStyles = () => {
    switch (variant) {
      case "danger":
        return {
          icon: <Trash2 className="w-6 h-6 text-red-400" />,
          iconBg: "bg-red-500/10 border-red-500/20 text-red-400",
          buttonBg: "bg-red-600 hover:bg-red-500 active:bg-red-700 text-white shadow-red-950/50",
          ringColor: "focus:ring-red-500/40",
        };
      case "warning":
        return {
          icon: <AlertTriangle className="w-6 h-6 text-amber-400" />,
          iconBg: "bg-amber-500/10 border-amber-500/20 text-amber-400",
          buttonBg: "bg-amber-600 hover:bg-amber-500 active:bg-amber-700 text-white shadow-amber-950/50",
          ringColor: "focus:ring-amber-500/40",
        };
      case "info":
      case "primary":
      default:
        return {
          icon: <HelpCircle className="w-6 h-6 text-blue-400" />,
          iconBg: "bg-blue-500/10 border-blue-500/20 text-blue-400",
          buttonBg: "bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white shadow-blue-950/50",
          ringColor: "focus:ring-blue-500/40",
        };
    }
  };

  const styles = getVariantStyles();

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-md animate-in fade-in duration-200"
      onClick={() => {
        if (!isLoading) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-confirm-title"
    >
      <div
        className="relative w-full max-w-md bg-slate-900 border border-slate-700/80 rounded-2xl p-6 shadow-2xl shadow-black/80 space-y-5 animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Botón cerrar esquina */}
        <button
          onClick={onClose}
          disabled={isLoading}
          className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors disabled:opacity-40 cursor-pointer"
          aria-label="Cerrar diálogo"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-start gap-4">
          <div
            className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 border ${styles.iconBg}`}
          >
            {styles.icon}
          </div>

          <div className="flex-1 min-w-0 pr-4">
            <h3
              id="admin-confirm-title"
              className="text-base font-bold text-white tracking-tight"
            >
              {title}
            </h3>
            <p className="mt-1.5 text-xs text-slate-300 leading-relaxed">
              {description}
            </p>

            {detail && (
              <div className="mt-3 p-2.5 rounded-lg bg-slate-950/60 border border-slate-800 text-[11px] font-mono text-slate-300 break-words flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-slate-400 shrink-0" />
                <span className="line-clamp-2">{detail}</span>
              </div>
            )}
          </div>
        </div>

        {/* Acciones */}
        <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-800">
          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-800 border border-slate-700 transition-all disabled:opacity-40 cursor-pointer"
          >
            {cancelText}
          </button>
          <button
            type="button"
            onClick={async () => {
              await onConfirm();
            }}
            disabled={isLoading}
            className={`px-4 py-2 rounded-xl text-xs font-semibold shadow-lg transition-all flex items-center gap-1.5 disabled:opacity-50 cursor-pointer focus:outline-none focus:ring-2 ${styles.ringColor} ${styles.buttonBg}`}
          >
            {isLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            <span>{confirmText}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

/**
 * Diálogo personalizado para avisos, errores y notificaciones modales
 * reemplazando todos los alert() del navegador.
 */
export const AdminAlertDialog: React.FC<AlertDialogProps> = ({
  isOpen,
  title,
  message,
  variant = "info",
  buttonText = "Entendido",
  onClose,
}) => {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "Enter") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const getVariantStyles = () => {
    switch (variant) {
      case "error":
      case "danger":
        return {
          icon: <AlertCircle className="w-6 h-6 text-red-400" />,
          iconBg: "bg-red-500/10 border-red-500/20 text-red-400",
          defaultTitle: "Ha ocurrido un error",
          buttonBg: "bg-red-600 hover:bg-red-500 text-white",
        };
      case "warning":
        return {
          icon: <AlertTriangle className="w-6 h-6 text-amber-400" />,
          iconBg: "bg-amber-500/10 border-amber-500/20 text-amber-400",
          defaultTitle: "Atención requerida",
          buttonBg: "bg-amber-600 hover:bg-amber-500 text-white",
        };
      case "success":
        return {
          icon: <CheckCircle2 className="w-6 h-6 text-emerald-400" />,
          iconBg: "bg-emerald-500/10 border-emerald-500/20 text-emerald-400",
          defaultTitle: "Operación exitosa",
          buttonBg: "bg-emerald-600 hover:bg-emerald-500 text-white",
        };
      case "info":
      case "primary":
      default:
        return {
          icon: <Info className="w-6 h-6 text-blue-400" />,
          iconBg: "bg-blue-500/10 border-blue-500/20 text-blue-400",
          defaultTitle: "Información",
          buttonBg: "bg-blue-600 hover:bg-blue-500 text-white",
        };
    }
  };

  const styles = getVariantStyles();

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-md animate-in fade-in duration-200"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="relative w-full max-w-sm bg-slate-900 border border-slate-700/80 rounded-2xl p-6 shadow-2xl shadow-black/80 space-y-4 animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
          aria-label="Cerrar aviso"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-start gap-3.5">
          <div
            className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 border ${styles.iconBg}`}
          >
            {styles.icon}
          </div>

          <div className="flex-1 min-w-0 pr-4">
            <h3 className="text-sm font-bold text-white tracking-tight">
              {title || styles.defaultTitle}
            </h3>
            <p className="mt-1 text-xs text-slate-300 leading-relaxed whitespace-pre-wrap">
              {message}
            </p>
          </div>
        </div>

        <div className="pt-2 flex justify-end border-t border-slate-800">
          <button
            type="button"
            onClick={onClose}
            autoFocus
            className={`px-4 py-2 rounded-xl text-xs font-semibold shadow-md transition-all cursor-pointer ${styles.buttonBg}`}
          >
            {buttonText}
          </button>
        </div>
      </div>
    </div>
  );
};

