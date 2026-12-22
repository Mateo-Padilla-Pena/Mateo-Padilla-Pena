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
      if (e.key === "Escape" && !isLoading) onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [isOpen, isLoading, onClose]);

  if (!isOpen) return null;

  const confirmButtonClass =
    variant === "danger"
      ? "bg-red-600 text-zinc-50 hover:bg-red-600/90"
      : variant === "warning"
        ? "bg-amber-600 text-zinc-50 hover:bg-amber-600/90"
        : "bg-zinc-50 text-zinc-900 hover:bg-zinc-200";

  const icon =
    variant === "danger" ? (
      <Trash2 className="w-4 h-4 text-red-400" />
    ) : variant === "warning" ? (
      <AlertTriangle className="w-4 h-4 text-amber-400" />
    ) : (
      <HelpCircle className="w-4 h-4 text-zinc-300" />
    );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-[2px] animate-in fade-in duration-150"
      onClick={() => {
        if (!isLoading) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-confirm-title"
    >
      <div
        className="relative w-full max-w-md rounded-lg border border-zinc-800 bg-zinc-950 p-6 shadow-lg space-y-4 animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          disabled={isLoading}
          className="absolute top-4 right-4 inline-flex h-7 w-7 items-center justify-center rounded-md text-zinc-400 hover:bg-zinc-900 hover:text-zinc-50 transition-colors disabled:opacity-40 cursor-pointer"
          aria-label="Cerrar diálogo"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="space-y-2 pr-6">
          <div className="flex items-center gap-2">
            {icon}
            <h3 id="admin-confirm-title" className="text-base font-semibold text-zinc-50 tracking-tight">
              {title}
            </h3>
          </div>
          <p className="text-sm text-zinc-400 leading-relaxed">{description}</p>

          {detail && (
            <div className="mt-2 rounded-md border border-zinc-800 bg-zinc-900/60 px-3 py-2 text-xs font-mono text-zinc-300 break-words">
              {detail}
            </div>
          )}
        </div>

        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="inline-flex h-9 items-center justify-center rounded-md border border-zinc-800 bg-zinc-950 px-4 text-xs font-medium text-zinc-200 hover:bg-zinc-900 hover:text-zinc-50 transition-colors disabled:opacity-40 cursor-pointer"
          >
            {cancelText}
          </button>
          <button
            type="button"
            onClick={async () => {
              await onConfirm();
            }}
            disabled={isLoading}
            className={`inline-flex h-9 items-center justify-center gap-1.5 rounded-md px-4 text-xs font-medium transition-colors disabled:opacity-50 cursor-pointer ${confirmButtonClass}`}
          >
            {isLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            <span>{confirmText}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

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
      if (e.key === "Escape" || e.key === "Enter") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const icon =
    variant === "error" || variant === "danger" ? (
      <AlertCircle className="w-4 h-4 text-red-400" />
    ) : variant === "warning" ? (
      <AlertTriangle className="w-4 h-4 text-amber-400" />
    ) : variant === "success" ? (
      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
    ) : (
      <Info className="w-4 h-4 text-zinc-300" />
    );

  const defaultTitle =
    variant === "error" || variant === "danger"
      ? "Error"
      : variant === "warning"
        ? "Atención"
        : variant === "success"
          ? "Completado"
          : "Información";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-[2px] animate-in fade-in duration-150"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="relative w-full max-w-sm rounded-lg border border-zinc-800 bg-zinc-950 p-6 shadow-lg space-y-4 animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 inline-flex h-7 w-7 items-center justify-center rounded-md text-zinc-400 hover:bg-zinc-900 hover:text-zinc-50 transition-colors cursor-pointer"
          aria-label="Cerrar aviso"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="space-y-1.5 pr-6">
          <div className="flex items-center gap-2">
            {icon}
            <h3 className="text-sm font-semibold text-zinc-50 tracking-tight">
              {title || defaultTitle}
            </h3>
          </div>
          <p className="text-xs text-zinc-400 leading-relaxed whitespace-pre-wrap">{message}</p>
        </div>

        <div className="flex justify-end pt-1">
          <button
            type="button"
            onClick={onClose}
            autoFocus
            className="inline-flex h-9 items-center justify-center rounded-md bg-zinc-50 px-4 text-xs font-medium text-zinc-900 hover:bg-zinc-200 transition-colors cursor-pointer"
          >
            {buttonText}
          </button>
        </div>
      </div>
    </div>
  );
};
