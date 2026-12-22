"use client";

import { useAuth } from "@/lib/useAuth";
import { useRouter } from "next/navigation";
import { useEffect, useState, useRef } from "react";
import { auth } from "@/lib/firebase";
import { signOut } from "firebase/auth";
import Link from "next/link";
import Image from "next/image";
import { portfolioService, storageService } from "@/services";
import { AdminConfirmDialog, AdminAlertDialog } from "@/components/admin/AdminDialog";
import { AdminDataTable } from "@/components/admin/AdminDataTable";
import {
  PortfolioData,
  Project,
  Experience,
  CertificateItem,
  Course,
  Language,
  ClientItem,
} from "@/types/portfolio";
import {
  Save,
  Plus,
  Trash2,
  ExternalLink,
  LogOut,
  Globe,
  Check,
  AlertCircle,
  FolderKanban,
  User as UserIcon,
  Briefcase,
  GraduationCap,
  Code2,
  Upload,
  ArrowUp,
  ArrowDown,
  RefreshCw,
  FileCode,
  Award,
  BookOpen,
  Languages as LanguagesIcon,
  X,
  FileText,
  Image as ImageIcon,
  Loader2,
  Sparkles,
  Eye,
  Building2,
} from "lucide-react";
import { generatePdfThumbnailBlob, generateThumbnailFromUrl } from "@/lib/pdfThumbnail";

type SectionTab =
  | "projects"
  | "personalData"
  | "experience"
  | "skills"
  | "certificates"
  | "courses"
  | "languages"
  | "clients"
  | "json";

export default function AdminPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  // State
  const [activeLang, setActiveLang] = useState<"es" | "en">("es");
  const [activeTab, setActiveTab] = useState<SectionTab>("projects");

  const [dataEs, setDataEs] = useState<PortfolioData>(portfolioService.getDefaultContent().es);
  const [dataEn, setDataEn] = useState<PortfolioData>(portfolioService.getDefaultContent().en);

  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    if (!statusMessage) return;
    const timer = setTimeout(() => setStatusMessage(null), 5000);
    return () => clearTimeout(timer);
  }, [statusMessage]);

  // Raw JSON state for emergency/advanced mode
  const [jsonText, setJsonText] = useState("");
  const [jsonError, setJsonError] = useState("");

  // Module modal / edit state
  const [editingProjectIndex, setEditingProjectIndex] = useState<number | null>(null);
  const [editingExpIndex, setEditingExpIndex] = useState<number | null>(null);
  const [editingCertIndex, setEditingCertIndex] = useState<number | null>(null);
  const [editingCourseIndex, setEditingCourseIndex] = useState<number | null>(null);
  const [editingLangIndex, setEditingLangIndex] = useState<number | null>(null);
  const [editingClientIndex, setEditingClientIndex] = useState<number | null>(null);
  const clientLogoInputRef = useRef<HTMLInputElement>(null);
  const quickClientLogoInputRef = useRef<HTMLInputElement>(null);
  const [quickClientModal, setQuickClientModal] = useState<{
    isOpen: boolean;
    name: string;
    logo: string;
    website: string;
  }>({ isOpen: false, name: "", logo: "", website: "" });
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  // File input refs
  const projectFileInputRef = useRef<HTMLInputElement>(null);
  const projectGalleryInputRef = useRef<HTMLInputElement>(null);
  const [newGalleryUrl, setNewGalleryUrl] = useState("");
  const profileFileInputRef = useRef<HTMLInputElement>(null);
  const certImageInputRef = useRef<HTMLInputElement>(null);
  const certDocInputRef = useRef<HTMLInputElement>(null);
  const [activeCertIndex, setActiveCertIndex] = useState<number | null>(null);
  const [generatingThumbIndex, setGeneratingThumbIndex] = useState<number | null>(null);

  // Base64 helper toggle for rich text
  const [isStoryBase64, setIsStoryBase64] = useState(false);

  // Custom dialogs state (replaces native window.confirm & window.alert)
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    title: string;
    description: string;
    detail?: string;
    confirmText?: string;
    cancelText?: string;
    variant?: "danger" | "warning" | "info" | "primary";
    isLoading?: boolean;
    onConfirm: () => void | Promise<void>;
  }>({
    isOpen: false,
    title: "",
    description: "",
    onConfirm: () => {},
  });

  const [alertModal, setAlertModal] = useState<{
    isOpen: boolean;
    title?: string;
    message: string;
    variant?: "error" | "warning" | "info" | "success";
    buttonText?: string;
  }>({
    isOpen: false,
    message: "",
  });

  const openConfirm = (config: {
    title: string;
    description: string;
    detail?: string;
    confirmText?: string;
    cancelText?: string;
    variant?: "danger" | "warning" | "info" | "primary";
    onConfirm: () => void | Promise<void>;
  }) => {
    setConfirmModal({
      isOpen: true,
      title: config.title,
      description: config.description,
      detail: config.detail,
      confirmText: config.confirmText,
      cancelText: config.cancelText,
      variant: config.variant || "danger",
      isLoading: false,
      onConfirm: config.onConfirm,
    });
  };

  const closeConfirm = () => {
    setConfirmModal((prev) => ({ ...prev, isOpen: false }));
  };

  const openAlert = (config: {
    title?: string;
    message: string;
    variant?: "error" | "warning" | "info" | "success";
    buttonText?: string;
  }) => {
    setAlertModal({
      isOpen: true,
      title: config.title,
      message: config.message,
      variant: config.variant || "info",
      buttonText: config.buttonText || "Entendido",
    });
  };

  const closeAlert = () => {
    setAlertModal((prev) => ({ ...prev, isOpen: false }));
  };

  // Authentication check
  useEffect(() => {
    if (!loading && !user) {
      router.push("/admin/login");
    }
  }, [user, loading, router]);

  // Load from remote storage or fallback to local
  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;
      try {
        const remoteContent = await portfolioService.getRemoteContent();
        if (remoteContent && remoteContent.es && remoteContent.en) {
          const hasLegacyCerts = remoteContent.es.certifications?.some(
            (c) => typeof c === "string"
          );
          const hasMissingGalleries = remoteContent.es.projects?.some(
            (p) => !p.images || p.images.length === 0
          );

          if (hasLegacyCerts || hasMissingGalleries) {
            setStatusMessage({
              type: "error",
              text: "⚠️ Firestore contiene una versión desactualizada (sin galerías de proyectos o certificados no estructurados). Presiona '🚀 Migrar a Firestore' para actualizar la base de datos completa.",
            });
          }

          setDataEs(remoteContent.es);
          setDataEn(remoteContent.en);
        } else {
          const defaults = portfolioService.getDefaultContent();
          setDataEs(defaults.es);
          setDataEn(defaults.en);
          setStatusMessage({
            type: "error",
            text: "No se encontraron datos remotos en Firestore. Presiona '🚀 Migrar a Firestore' para poblarlos por primera vez.",
          });
        }
      } catch (err: any) {
        console.error("Error loading remote content:", err);
        setStatusMessage({
          type: "error",
          text: `Aviso: No se pudo conectar con la base de datos (${err.message}). Usando datos locales.`,
        });
      }
    };

    fetchData();
  }, [user]);

  // Sync JSON text when switching tab or language
  useEffect(() => {
    const current = activeLang === "es" ? dataEs : dataEn;
    setJsonText(JSON.stringify(current, null, 2));
    setJsonError("");
  }, [activeLang, activeTab, dataEs, dataEn]);

  const currentData = activeLang === "es" ? dataEs : dataEn;

  const setCurrentData = (updater: (prev: PortfolioData) => PortfolioData) => {
    if (activeLang === "es") {
      setDataEs((prev) => updater(prev));
    } else {
      setDataEn((prev) => updater(prev));
    }
  };

  const handleSaveToFirestore = async (
    overrideEs?: PortfolioData,
    overrideEn?: PortfolioData
  ) => {
    if (!auth.currentUser) {
      setStatusMessage({
        type: "error",
        text: "No has iniciado sesión como administrador. Por favor ingresa a /admin/login para autorizar los cambios.",
      });
      return;
    }

    setSaving(true);
    setStatusMessage(null);
    try {
      await portfolioService.saveContent({
        es: overrideEs ?? dataEs,
        en: overrideEn ?? dataEn,
      });
      setStatusMessage({
        type: "success",
        text: "Guardado",
      });
    } catch (err: any) {
      console.error("Error saving content:", err);
      setStatusMessage({
        type: "error",
        text: `Error de guardado: ${err.message}`,
      });
    } finally {
      setSaving(false);
    }
  };

  const handleLoadDefaults = () => {
    openConfirm({
      title: "¿Restablecer a valores por defecto?",
      description: "Esto sobrescribirá todo el contenido en memoria con los datos base de portfolio.json. Los cambios no guardados se perderán.",
      variant: "warning",
      confirmText: "Restablecer Datos",
      onConfirm: () => {
        const defaults = portfolioService.getDefaultContent();
        setDataEs(defaults.es);
        setDataEn(defaults.en);
        setStatusMessage({
          type: "success",
          text: "Datos locales restaurados. Recuerda presionar 'Guardar Cambios' para sincronizarlos.",
        });
        closeConfirm();
      },
    });
  };

  const handleMigrateAllToFirestore = () => {
    if (!auth.currentUser) {
      openAlert({
        title: "Sesión requerida",
        message: "Debes iniciar sesión para migrar datos a Firestore.",
        variant: "warning",
      });
      return;
    }

    openConfirm({
      title: "¿Migrar todo a Cloud Firestore?",
      description: "¿Deseas migrar todo el contenido enriquecido (proyectos con galerías de imágenes, certificados con descripciones, categorías y verificación, trayectoria laboral completa y medios) directamente a Firestore? Esto establecerá a Firestore como la única fuente de verdad remota.",
      variant: "primary",
      confirmText: "🚀 Iniciar Migración",
      onConfirm: async () => {
        closeConfirm();
        setSaving(true);
        setStatusMessage(null);

        try {
          const defaults = await portfolioService.migrateToFirestore();

          setDataEs(defaults.es);
          setDataEn(defaults.en);

          setStatusMessage({
            type: "success",
            text: "🚀 ¡Migración completada exitosamente! Todos los proyectos, galerías, certificados y experiencias residen ahora en Firestore y se sincronizan en tiempo real.",
          });
        } catch (err: any) {
          console.error("Migration error:", err);
          openAlert({
            title: "Error en la migración",
            message: `Error al migrar a Firestore: ${err.message}`,
            variant: "error",
          });
          setStatusMessage({
            type: "error",
            text: `Error en la migración a Firestore: ${err.message}`,
          });
        } finally {
          setSaving(false);
        }
      },
    });
  };

  // 1. Upload Project Image: projects/{projectId}/images/*
  const handleProjectImageUpload = async (file: File) => {
    if (!file || editingProjectIndex === null) return;
    const project = currentData.projects[editingProjectIndex];
    setUploadingImage(true);
    setUploadProgress(0);

    try {
      const downloadUrl = await storageService.uploadProjectImage(
        project.id || `proj_${editingProjectIndex}`,
        file,
        (progress) => setUploadProgress(progress)
      );

      updateProjectField(editingProjectIndex, "image", downloadUrl);
      const existingImages = project.images || [];
      if (!existingImages.includes(downloadUrl)) {
        updateProjectField(editingProjectIndex, "images", [downloadUrl, ...existingImages]);
      }
      setStatusMessage({
        type: "success",
        text: "¡Portada de proyecto subida exitosamente!",
      });
    } catch (error: any) {
      openAlert({
        title: "Error al subir imagen",
        message: error.message || "No se pudo subir la portada del proyecto.",
        variant: "error",
      });
    } finally {
      setUploadingImage(false);
      setUploadProgress(0);
    }
  };

  const handleProjectGalleryUpload = async (file: File) => {
    if (!file || editingProjectIndex === null) return;
    const project = currentData.projects[editingProjectIndex];
    setUploadingImage(true);
    setUploadProgress(0);

    try {
      const downloadUrl = await storageService.uploadProjectImage(
        project.id || `proj_${editingProjectIndex}`,
        file,
        (progress) => setUploadProgress(progress)
      );

      const existingImages = project.images || [];
      if (!existingImages.includes(downloadUrl)) {
        updateProjectField(editingProjectIndex, "images", [...existingImages, downloadUrl]);
      }
      if (!project.image) {
        updateProjectField(editingProjectIndex, "image", downloadUrl);
      }
      setStatusMessage({
        type: "success",
        text: "¡Imagen agregada a la galería deslizable del proyecto!",
      });
    } catch (error: any) {
      openAlert({
        title: "Error en galería",
        message: error.message || "No se pudo subir la imagen a la galería del proyecto.",
        variant: "error",
      });
    } finally {
      setUploadingImage(false);
      setUploadProgress(0);
    }
  };

  // 2. Upload Profile Photo: profilePhoto/*
  const handleProfilePhotoUpload = async (file: File) => {
    if (!file) return;
    setUploadingImage(true);
    setUploadProgress(0);

    try {
      const downloadUrl = await storageService.uploadProfilePhoto(file, (progress) =>
        setUploadProgress(progress)
      );

      setDataEs((prev) => ({
        ...prev,
        personal: {
          ...prev.personal,
          profilePhoto: downloadUrl,
        },
      }));
      setDataEn((prev) => ({
        ...prev,
        personal: {
          ...prev.personal,
          profilePhoto: downloadUrl,
        },
      }));

      setStatusMessage({
        type: "success",
        text: "¡Foto de perfil subida exitosamente y sincronizada en ambos idiomas!",
      });
    } catch (error: any) {
      openAlert({
        title: "Error al subir foto",
        message: error.message || "No se pudo subir la foto de perfil.",
        variant: "error",
      });
    } finally {
      setUploadingImage(false);
      setUploadProgress(0);
    }
  };

  // 3. Upload Certificate Image: certificates/{certificateId}/image/*
  const handleCertImageUpload = async (file: File, certIdx: number) => {
    if (!file) return;
    const cert = currentData.certifications[certIdx];
    const certId = typeof cert === "object" && cert.id ? cert.id : portfolioService.createCertificate().es.id;
    setUploadingImage(true);
    setUploadProgress(0);

    try {
      const downloadUrl = await storageService.uploadCertificateImage(certId, file, (progress) =>
        setUploadProgress(progress)
      );

      updateCertificateField(certIdx, "image", downloadUrl);
      setStatusMessage({
        type: "success",
        text: "¡Imagen de certificación subida exitosamente!",
      });
    } catch (error: any) {
      openAlert({
        title: "Error al subir imagen",
        message: error.message || "No se pudo subir la imagen de la certificación.",
        variant: "error",
      });
    } finally {
      setUploadingImage(false);
      setUploadProgress(0);
    }
  };

  // 4. Upload Certificate Document: certificates/{certificateId}/document/*
  const handleCertDocUpload = async (file: File, certIdx: number) => {
    if (!file) return;
    const cert = currentData.certifications[certIdx];
    const certId = typeof cert === "object" && cert.id ? cert.id : portfolioService.createCertificate().es.id;
    setUploadingImage(true);
    setUploadProgress(0);

    try {
      const downloadUrl = await storageService.uploadCertificateDocument(certId, file, (progress) =>
        setUploadProgress(progress)
      );

      updateCertificateField(certIdx, "document", downloadUrl);

      // Auto-generación de miniatura si el archivo es un PDF
      const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
      if (isPdf) {
        try {
          setStatusMessage({
            type: "success",
            text: "Documento PDF subido. Extrayendo miniatura...",
          });
          const thumbBlob = await generatePdfThumbnailBlob(file, 800);
          const thumbFile = new File([thumbBlob], `${certId}_thumb.webp`, { type: "image/webp" });
          const thumbUrl = await storageService.uploadCertificateImage(certId, thumbFile);
          updateCertificateField(certIdx, "image", thumbUrl);
          setStatusMessage({
            type: "success",
            text: "¡PDF y miniatura generados y guardados con éxito!",
          });
        } catch (thumbError: any) {
          console.warn("No se pudo autogenerar la miniatura del PDF:", thumbError);
          setStatusMessage({
            type: "success",
            text: "¡Documento PDF subido exitosamente!",
          });
        }
      } else {
        setStatusMessage({
          type: "success",
          text: "¡Documento de certificación subido exitosamente!",
        });
      }
    } catch (error: any) {
      openAlert({
        title: "Error al subir documento",
        message: error.message || "No se pudo subir el documento de certificación.",
        variant: "error",
      });
    } finally {
      setUploadingImage(false);
      setUploadProgress(0);
    }
  };

  const handleGenerateThumbFromDocUrl = async (certIdx: number) => {
    const rawCert = currentData.certifications[certIdx];
    const cert = getCertObject(rawCert, certIdx);
    if (!cert.document) {
      openAlert({
        title: "Documento requerido",
        message: "Primero ingresa o sube un archivo PDF en el campo de documento.",
        variant: "warning",
      });
      return;
    }
    const certId = cert.id || portfolioService.createCertificate().es.id;
    setGeneratingThumbIndex(certIdx);
    try {
      setStatusMessage({
        type: "success",
        text: "Generando miniatura desde el documento PDF...",
      });
      const thumbBlob = await generateThumbnailFromUrl(cert.document, 800);
      const thumbFile = new File([thumbBlob], `${certId}_thumb.webp`, { type: "image/webp" });
      const thumbUrl = await storageService.uploadCertificateImage(certId, thumbFile);
      updateCertificateField(certIdx, "image", thumbUrl);
      setStatusMessage({
        type: "success",
        text: "¡Miniatura generada y guardada con éxito!",
      });
    } catch (err: any) {
      console.error("Error al generar miniatura:", err);
      openAlert({
        title: "Error al generar miniatura",
        message: "No se pudo generar la miniatura desde la URL: " + (err.message || "Verifica permisos o CORS del PDF."),
        variant: "error",
      });
    } finally {
      setGeneratingThumbIndex(null);
    }
  };

  // Project helpers
  const isSharedProjectMediaField = (field: keyof Project) => {
    return ["image", "coverImage", "images", "demo", "code", "ownership", "company"].includes(field);
  };

  const updateProjectField = (index: number, field: keyof Project, value: any) => {
    if (isSharedProjectMediaField(field)) {
      // Los recursos multimedia, capturas, slider y enlaces son independientes del idioma:
      // se sincronizan en ambos datasets para mantener coherencia absoluta
      setDataEs((prev) => {
        const updated = [...(prev.projects || [])];
        if (!updated[index]) return prev;
        updated[index] = { ...updated[index], [field]: value };
        return { ...prev, projects: updated };
      });
      setDataEn((prev) => {
        const updated = [...(prev.projects || [])];
        if (!updated[index]) return prev;
        updated[index] = { ...updated[index], [field]: value };
        return { ...prev, projects: updated };
      });
    } else {
      setCurrentData((prev) => {
        const updated = [...(prev.projects || [])];
        if (!updated[index]) return prev;
        updated[index] = { ...updated[index], [field]: value };
        return { ...prev, projects: updated };
      });
    }
  };

  const handleSwitchLanguage = (lang: "es" | "en") => {
    if (editingProjectIndex !== null) {
      const sourceData = activeLang === "es" ? dataEs : dataEn;
      const targetData = lang === "es" ? dataEs : dataEn;
      if (!targetData.projects || !targetData.projects[editingProjectIndex]) {
        const sourceProj = sourceData.projects?.[editingProjectIndex];
        if (sourceProj) {
          const newProj: Project = {
            ...sourceProj,
            title: lang === "es" ? sourceProj.title : `${sourceProj.title} (EN)`,
          };
          if (lang === "es") {
            setDataEs((prev) => {
              const updated = [...(prev.projects || [])];
              updated[editingProjectIndex] = newProj;
              return { ...prev, projects: updated };
            });
          } else {
            setDataEn((prev) => {
              const updated = [...(prev.projects || [])];
              updated[editingProjectIndex] = newProj;
              return { ...prev, projects: updated };
            });
          }
        }
      }
    }
    setActiveLang(lang);
  };

  const LanguageTabSelector = ({
    size = "md",
    className = "",
    showLabel = true,
  }: {
    size?: "sm" | "md";
    className?: string;
    showLabel?: boolean;
  }) => (
    <div
      role="tablist"
      aria-label="Selector de idioma"
      className={`inline-flex items-center bg-slate-950/80 p-1 rounded-xl border border-slate-700/80 shadow-xs ${className}`}
    >
      <button
        type="button"
        role="tab"
        aria-selected={activeLang === "es"}
        onClick={() => handleSwitchLanguage("es")}
        className={`flex items-center gap-1.5 rounded-lg font-semibold transition-all cursor-pointer ${
          size === "sm" ? "px-2.5 py-1 text-xs" : "px-3.5 py-1.5 text-xs"
        } ${
          activeLang === "es"
            ? "bg-blue-600 text-white shadow-sm ring-1 ring-blue-400/50"
            : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
        }`}
        title="Cambiar a Español"
      >
        <span>🇪🇸</span>
        {showLabel && <span>Español</span>}
        {activeLang === "es" && (
          <span className="w-1.5 h-1.5 rounded-full bg-white ml-0.5 animate-pulse" />
        )}
      </button>

      <button
        type="button"
        role="tab"
        aria-selected={activeLang === "en"}
        onClick={() => handleSwitchLanguage("en")}
        className={`flex items-center gap-1.5 rounded-lg font-semibold transition-all cursor-pointer ${
          size === "sm" ? "px-2.5 py-1 text-xs" : "px-3.5 py-1.5 text-xs"
        } ${
          activeLang === "en"
            ? "bg-blue-600 text-white shadow-sm ring-1 ring-blue-400/50"
            : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
        }`}
        title="Switch to English"
      >
        <span>🇺🇸</span>
        {showLabel && <span>English</span>}
        {activeLang === "en" && (
          <span className="w-1.5 h-1.5 rounded-full bg-white ml-0.5 animate-pulse" />
        )}
      </button>
    </div>
  );

  const handleAddProject = () => {
    const { es: newProjectEs, en: newProjectEn } = portfolioService.createProject();
    setDataEs((prev) => ({
      ...prev,
      projects: [newProjectEs, ...(prev.projects || [])],
    }));
    setDataEn((prev) => ({
      ...prev,
      projects: [newProjectEn, ...(prev.projects || [])],
    }));
    setEditingProjectIndex(0);
  };

  const handleDeleteProject = (index: number) => {
    const targetProj = (currentData.projects || [])[index];
    const projectTitle = targetProj?.title || `Proyecto #${index + 1}`;
    openConfirm({
      title: "¿Eliminar proyecto permanentemente?",
      description: "Esta acción eliminará el proyecto y su configuración en todos los idiomas de forma permanente.",
      detail: projectTitle,
      variant: "danger",
      confirmText: "Eliminar Proyecto",
      onConfirm: async () => {
        const updated = targetProj?.id
          ? portfolioService.deleteProject(targetProj.id, { es: dataEs, en: dataEn })
          : {
              es: { ...dataEs, projects: (dataEs.projects || []).filter((_, i) => i !== index) },
              en: { ...dataEn, projects: (dataEn.projects || []).filter((_, i) => i !== index) },
            };
        setDataEs(updated.es);
        setDataEn(updated.en);
        if (editingProjectIndex === index) {
          setEditingProjectIndex(null);
        }
        closeConfirm();
        await handleSaveToFirestore(updated.es, updated.en);
      },
    });
  };

  const handleMoveProject = async (index: number, direction: "up" | "down") => {
    const updated = portfolioService.moveProject(index, direction, { es: dataEs, en: dataEn });
    setDataEs(updated.es);
    setDataEn(updated.en);
    await handleSaveToFirestore(updated.es, updated.en);
  };

  const handleReorderProjects = async (fromIndex: number, toIndex: number) => {
    const reorder = <T,>(list: T[]) => {
      const cloned = [...(list || [])];
      const [moved] = cloned.splice(fromIndex, 1);
      cloned.splice(toIndex, 0, moved);
      return cloned;
    };
    const nextEs = { ...dataEs, projects: reorder(dataEs.projects) };
    const nextEn = { ...dataEn, projects: reorder(dataEn.projects) };
    setDataEs(nextEs);
    setDataEn(nextEn);
    await handleSaveToFirestore(nextEs, nextEn);
  };

  // Certificate helpers (normalizes string | CertificateItem)
  const getCertObject = (cert: string | CertificateItem, idx: number): CertificateItem => {
    if (typeof cert === "string") {
      return portfolioService.createCertificate({ es: { name: cert }, en: { name: cert } }).es;
    }
    return cert;
  };

  const isSharedCertMediaField = (field: keyof CertificateItem) => {
    return ["document", "image", "credentialUrl", "date", "institution"].includes(field);
  };

  const updateCertificateField = (index: number, field: keyof CertificateItem, value: any) => {
    if (isSharedCertMediaField(field)) {
      // Los documentos (PDF), imágenes escaneadas y enlaces de verificación son compartidos
      const updateList = (prevList: (string | CertificateItem)[]) => {
        const list = [...(prevList || [])];
        if (!list[index]) return prevList;
        const currentObj = getCertObject(list[index], index);
        list[index] = { ...currentObj, [field]: value };
        return list;
      };
      setDataEs((prev) => ({ ...prev, certifications: updateList(prev.certifications) }));
      setDataEn((prev) => ({ ...prev, certifications: updateList(prev.certifications) }));
    } else {
      setCurrentData((prev) => {
        const list = [...(prev.certifications || [])];
        const currentObj = getCertObject(list[index], index);
        list[index] = { ...currentObj, [field]: value };
        return { ...prev, certifications: list };
      });
    }
  };

  const handleAddCertificate = () => {
    const { es: newCertEs, en: newCertEn } = portfolioService.createCertificate();
    setDataEs((prev) => ({
      ...prev,
      certifications: [newCertEs, ...(prev.certifications || [])],
    }));
    setDataEn((prev) => ({
      ...prev,
      certifications: [newCertEn, ...(prev.certifications || [])],
    }));
    setEditingCertIndex(0);
  };

  const handleDeleteCertificate = (idx: number) => {
    const rawCert = currentData.certifications[idx];
    const cert = getCertObject(rawCert, idx);
    const certName = cert.name || `Certificación #${idx + 1}`;
    openConfirm({
      title: "¿Eliminar certificación?",
      description: "Se eliminará esta certificación, sus documentos y datos bilingües de forma permanente.",
      detail: `${certName} • ${cert.institution || "Sin institución"}`,
      variant: "danger",
      confirmText: "Eliminar Certificación",
      onConfirm: async () => {
        const certId = typeof rawCert === "object" ? rawCert.id : null;
        const updated = certId
          ? portfolioService.deleteCertificate(certId, { es: dataEs, en: dataEn })
          : {
              es: { ...dataEs, certifications: (dataEs.certifications || []).filter((_, i) => i !== idx) },
              en: { ...dataEn, certifications: (dataEn.certifications || []).filter((_, i) => i !== idx) },
            };
        setDataEs(updated.es);
        setDataEn(updated.en);
        if (editingCertIndex === idx) setEditingCertIndex(null);
        closeConfirm();
        await handleSaveToFirestore(updated.es, updated.en);
      },
    });
  };

  // Raw JSON
  const handleApplyJson = () => {
    try {
      const parsed = JSON.parse(jsonText);
      if (activeLang === "es") {
        setDataEs(parsed);
      } else {
        setDataEn(parsed);
      }
      setJsonError("");
      setStatusMessage({
        type: "success",
        text: `JSON aplicado con éxito para el idioma ${activeLang.toUpperCase()}.`,
      });
    } catch (err: any) {
      setJsonError(`Error de sintaxis JSON: ${err.message}`);
    }
  };

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white">
        <div className="flex flex-col items-center gap-3">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-400"></div>
          <p className="text-xs text-slate-400">Verificando sesión...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-zinc-950 text-zinc-100 flex flex-col md:flex-row font-sans">
      {/* Full-height Left Sidebar (shadcn/ui dashboard shell) */}
      <aside className="w-full md:w-64 shrink-0 border-b md:border-b-0 md:border-r border-zinc-800 bg-zinc-950 flex flex-col md:sticky md:top-0 md:h-screen z-30">
        {/* Branding Header */}
        <div className="p-4 border-b border-zinc-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="relative w-9 h-9 rounded-md overflow-hidden bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-50 font-bold text-xs shrink-0">
              {currentData.personal?.profilePhoto ? (
                <Image
                  src={currentData.personal.profilePhoto}
                  alt=""
                  fill
                  unoptimized
                  className="object-cover"
                />
              ) : (
                <span>MP</span>
              )}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h1 className="text-sm font-semibold text-zinc-50 tracking-tight truncate">
                  Mateo Padilla
                </h1>
                <span className="text-[10px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded bg-zinc-900 text-zinc-300 border border-zinc-800 shrink-0">
                  Studio
                </span>
              </div>
              <p className="text-[11px] text-zinc-400 truncate">
                {user.email || "mateopadilla707@gmail.com"}
              </p>
            </div>
          </div>

          {/* Mobile Logout */}
          <button
            onClick={() => {
              openConfirm({
                title: "¿Cerrar sesión?",
                description: "Saldrás de Mateo Padilla Studio.",
                variant: "warning",
                confirmText: "Cerrar Sesión",
                onConfirm: async () => {
                  closeConfirm();
                  await signOut(auth);
                },
              });
            }}
            title="Cerrar Sesión"
            className="md:hidden inline-flex h-8 w-8 items-center justify-center rounded-md text-zinc-400 hover:bg-red-950/60 hover:text-red-400 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex md:flex-col gap-1 overflow-x-auto md:overflow-y-auto p-3 flex-1">
          <p className="hidden md:block px-2.5 pb-1.5 text-[10px] font-medium uppercase tracking-wider text-zinc-500">
            Contenido
          </p>
            <button
              onClick={() => setActiveTab("projects")}
              className={`flex items-center gap-2.5 px-3 py-2.5 rounded-md text-xs font-medium transition-all text-left whitespace-nowrap cursor-pointer ${
                activeTab === "projects"
                  ? "bg-zinc-900 text-zinc-50 border border-zinc-800"
                  : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/60"
              }`}
            >
              <FolderKanban className="w-4 h-4" />
              <span>Proyectos ({currentData.projects?.length || 0})</span>
            </button>

            <button
              onClick={() => setActiveTab("clients")}
              className={`flex items-center gap-2.5 px-3 py-2.5 rounded-md text-xs font-medium transition-all text-left whitespace-nowrap cursor-pointer ${
                activeTab === "clients"
                  ? "bg-zinc-900 text-zinc-50 border border-zinc-800"
                  : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/60"
              }`}
            >
              <Building2 className="w-4 h-4" />
              <span>Clientes ({currentData.clients?.length || 0})</span>
            </button>

            <button
              onClick={() => setActiveTab("personalData")}
              className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-medium transition-all text-left whitespace-nowrap cursor-pointer ${
                activeTab === "personalData"
                  ? "bg-blue-600/20 text-blue-400 border border-blue-500/30"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
              }`}
            >
              <UserIcon className="w-4 h-4" />
              <span>Perfil y Bio</span>
            </button>

            <button
              onClick={() => setActiveTab("experience")}
              className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-medium transition-all text-left whitespace-nowrap cursor-pointer ${
                activeTab === "experience"
                  ? "bg-blue-600/20 text-blue-400 border border-blue-500/30"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
              }`}
            >
              <Briefcase className="w-4 h-4" />
              <span>Experiencia ({currentData.experience?.length || 0})</span>
            </button>

            <button
              onClick={() => setActiveTab("skills")}
              className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-medium transition-all text-left whitespace-nowrap cursor-pointer ${
                activeTab === "skills"
                  ? "bg-blue-600/20 text-blue-400 border border-blue-500/30"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
              }`}
            >
              <Code2 className="w-4 h-4" />
              <span>Habilidades</span>
            </button>

            <button
              onClick={() => setActiveTab("certificates")}
              className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-medium transition-all text-left whitespace-nowrap cursor-pointer ${
                activeTab === "certificates"
                  ? "bg-blue-600/20 text-blue-400 border border-blue-500/30"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
              }`}
            >
              <Award className="w-4 h-4" />
              <span>Certificados ({currentData.certifications?.length || 0})</span>
            </button>

            <button
              onClick={() => setActiveTab("courses")}
              className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-medium transition-all text-left whitespace-nowrap cursor-pointer ${
                activeTab === "courses"
                  ? "bg-blue-600/20 text-blue-400 border border-blue-500/30"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span>Cursos ({currentData.courses?.length || 0})</span>
            </button>

            <button
              onClick={() => setActiveTab("languages")}
              className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-medium transition-all text-left whitespace-nowrap cursor-pointer ${
                activeTab === "languages"
                  ? "bg-blue-600/20 text-blue-400 border border-blue-500/30"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
              }`}
            >
              <LanguagesIcon className="w-4 h-4" />
              <span>Idiomas ({currentData.languages?.length || 0})</span>
            </button>
          </nav>

        {/* Sidebar Footer (Desktop Sync & Logout) */}
        <div className="hidden md:flex flex-col gap-2 p-3 border-t border-zinc-800">
          {saving && (
            <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-md bg-zinc-900 border border-zinc-800 text-[11px] text-zinc-300">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-zinc-400" />
              <span>Sincronizando...</span>
            </div>
          )}
          <button
            onClick={() => {
              openConfirm({
                title: "¿Cerrar sesión?",
                description: "Saldrás de Mateo Padilla Studio.",
                variant: "warning",
                confirmText: "Cerrar Sesión",
                onConfirm: async () => {
                  closeConfirm();
                  await signOut(auth);
                },
              });
            }}
            className="w-full flex items-center gap-2 px-2.5 py-2 rounded-md text-xs font-medium text-zinc-400 hover:text-red-400 hover:bg-red-950/50 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Cerrar sesión</span>
          </button>
        </div>
      </aside>

      {/* Full-width Main Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        {statusMessage && (
          <div
            role="status"
            className={`fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-4 py-2.5 rounded-md border text-xs font-medium shadow-lg animate-in fade-in slide-in-from-bottom-2 duration-200 ${
              statusMessage.type === "success"
                ? "bg-zinc-900 border-zinc-800 text-zinc-100"
                : "bg-red-950 border-red-900 text-red-200"
            }`}
          >
            {statusMessage.type === "success" ? (
              <Check className="w-3.5 h-3.5 shrink-0 text-emerald-400" />
            ) : (
              <AlertCircle className="w-3.5 h-3.5 shrink-0 text-red-400" />
            )}
            <span>{statusMessage.text}</span>
            <button
              onClick={() => setStatusMessage(null)}
              className="text-zinc-400 hover:text-zinc-50 ml-1 cursor-pointer"
              aria-label="Cerrar"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Content Area (100% available width) */}
        <main className="flex-1 w-full p-4 sm:p-6 lg:p-8 relative">
          {/* ========================================================= */}
          {/* TAB 1: PROJECTS */}
          {/* ========================================================= */}
          {activeTab === "projects" && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800 pb-5">
                <div>
                  <h2 className="text-2xl font-semibold tracking-tight text-zinc-50">
                    Proyectos
                  </h2>
                  <p className="text-sm text-zinc-400 mt-1">
                    Arrastra las filas para reordenar o haz clic en editar para gestionar cada proyecto.
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <LanguageTabSelector size="sm" />
                  <button
                    onClick={handleAddProject}
                    className="inline-flex h-9 items-center gap-1.5 rounded-md bg-zinc-50 hover:bg-zinc-200 text-zinc-900 px-4 text-xs font-medium transition-colors cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Nuevo Proyecto</span>
                  </button>
                </div>
              </div>

              {/* Projects Table */}
              <AdminDataTable
                items={currentData.projects || []}
                keyExtractor={(project, idx) => String(project.id || idx)}
                emptyMessage="No hay proyectos registrados todavía."
                onMove={handleMoveProject}
                onReorder={handleReorderProjects}
                onEdit={(_project, idx) => setEditingProjectIndex(idx)}
                onDelete={(_project, idx) => handleDeleteProject(idx)}
                columns={[
                  {
                    key: "project",
                    header: "Proyecto",
                    render: (project) => (
                      <div className="flex items-center gap-4 min-w-[260px]">
                        <div className="relative w-16 h-11 rounded-md overflow-hidden bg-zinc-900 border border-zinc-800 shrink-0">
                          {project.image ? (
                            <Image
                              src={project.image}
                              alt=""
                              fill
                              unoptimized
                              className="object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-xs text-zinc-600">
                              —
                            </div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium text-sm text-zinc-50 truncate max-w-[320px]">
                            {project.title}
                          </p>
                          <p className="text-xs text-zinc-400 truncate max-w-[320px] mt-0.5">
                            {project.description || "Sin descripción"}
                          </p>
                        </div>
                      </div>
                    ),
                  },
                  {
                    key: "origin",
                    header: "Origen",
                    render: (project) => (
                      <div className="flex flex-col gap-0.5 whitespace-nowrap">
                        <span className="text-sm text-zinc-200 font-medium">
                          {project.ownership === "third_party" ? "Terceros" : "Propio"}
                        </span>
                        {project.company && (
                          <span className="text-xs text-zinc-400">{project.company}</span>
                        )}
                      </div>
                    ),
                  },
                  {
                    key: "sector",
                    header: "Sector",
                    render: (project) => (
                      <span className="text-sm text-zinc-300 whitespace-nowrap">
                        {project.sector || "General"}
                      </span>
                    ),
                  },
                  {
                    key: "tech",
                    header: "Tecnologías",
                    render: (project) => (
                      <div className="flex flex-wrap gap-1.5 max-w-[260px]">
                        {(project.tech || []).slice(0, 3).map((t, ti) => (
                          <span
                            key={ti}
                            className="text-xs bg-zinc-900 text-zinc-300 px-2 py-0.5 rounded-md border border-zinc-800"
                          >
                            {t}
                          </span>
                        ))}
                        {(project.tech || []).length > 3 && (
                          <span className="text-xs text-zinc-500 self-center">
                            +{(project.tech || []).length - 3}
                          </span>
                        )}
                      </div>
                    ),
                  },
                ]}
              />

              {/* Edit Modal (2-column wide layout, unified gallery) */}
              {editingProjectIndex !== null && currentData.projects?.[editingProjectIndex] && (
                <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-[2px] flex items-center justify-center p-4 sm:p-6">
                  <div className="bg-zinc-950 border border-zinc-800 rounded-lg max-w-6xl w-[95vw] p-7 space-y-6 shadow-2xl">
                    {/* Modal Header */}
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800 pb-4">
                      <div>
                        <h3 className="font-semibold text-zinc-50 text-base tracking-tight">
                          Editar Proyecto
                        </h3>
                        <p className="text-xs text-zinc-400">
                          {currentData.projects[editingProjectIndex].title || "Sin título"}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <LanguageTabSelector size="sm" />
                        <button
                          onClick={() => setEditingProjectIndex(null)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-md text-zinc-400 hover:text-zinc-50 hover:bg-zinc-900 transition-colors cursor-pointer"
                          title="Cerrar"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* 2-Column Body */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                      {/* Left Column: Project Details (7 cols) */}
                      <div className="lg:col-span-7 space-y-3.5">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                          <div>
                            <label className="block text-xs font-medium text-zinc-300 mb-1">Título</label>
                            <input
                              type="text"
                              value={currentData.projects[editingProjectIndex].title}
                              onChange={(e) => updateProjectField(editingProjectIndex, "title", e.target.value)}
                              className="w-full h-9 bg-zinc-900 border border-zinc-800 rounded-md px-3 text-xs text-zinc-100 focus:outline-none focus:ring-1 focus:ring-zinc-400"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-zinc-300 mb-1">Sector</label>
                            <input
                              type="text"
                              value={currentData.projects[editingProjectIndex].sector || ""}
                              onChange={(e) => updateProjectField(editingProjectIndex, "sector", e.target.value)}
                              className="w-full h-9 bg-zinc-900 border border-zinc-800 rounded-md px-3 text-xs text-zinc-100 focus:outline-none focus:ring-1 focus:ring-zinc-400"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                          <div>
                            <label className="block text-xs font-medium text-zinc-300 mb-1">Tipo de Software</label>
                            <select
                              value={currentData.projects[editingProjectIndex].ownership || "own"}
                              onChange={(e) => {
                                const val = e.target.value as "own" | "third_party";
                                updateProjectField(editingProjectIndex, "ownership", val);
                                if (val === "own") {
                                  updateProjectField(editingProjectIndex, "company", "");
                                }
                              }}
                              className="w-full h-9 bg-zinc-900 border border-zinc-800 rounded-md px-3 text-xs text-zinc-100 focus:outline-none focus:ring-1 focus:ring-zinc-400"
                            >
                              <option value="own">Software propio</option>
                              <option value="third_party">Para terceros / Cliente</option>
                            </select>
                          </div>

                          {currentData.projects[editingProjectIndex].ownership === "third_party" && (
                            <div>
                              <label className="block text-xs font-medium text-zinc-300 mb-1">
                                Empresa / Cliente
                              </label>
                              <div className="flex gap-1.5">
                                <select
                                  value={currentData.projects[editingProjectIndex].company || ""}
                                  onChange={(e) => updateProjectField(editingProjectIndex, "company", e.target.value)}
                                  className="flex-1 min-w-0 h-9 bg-zinc-900 border border-zinc-800 rounded-md px-3 text-xs text-zinc-100 focus:outline-none focus:ring-1 focus:ring-zinc-400"
                                >
                                  <option value="">Seleccionar cliente...</option>
                                  {(currentData.clients || []).map((c) => (
                                    <option key={c.id} value={c.name}>
                                      {c.name}
                                    </option>
                                  ))}
                                  {currentData.projects[editingProjectIndex].company &&
                                    !(currentData.clients || []).some(
                                      (c) => c.name === currentData.projects[editingProjectIndex].company
                                    ) && (
                                      <option value={currentData.projects[editingProjectIndex].company}>
                                        {currentData.projects[editingProjectIndex].company}
                                      </option>
                                    )}
                                </select>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setQuickClientModal({ isOpen: true, name: "", logo: "", website: "" })
                                  }
                                  title="Crear nuevo cliente"
                                  className="inline-flex h-9 items-center justify-center gap-1 rounded-md border border-zinc-800 bg-zinc-950 hover:bg-zinc-800 px-2.5 text-xs font-medium text-zinc-200 cursor-pointer shrink-0 transition-colors"
                                >
                                  <Plus className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          )}
                        </div>

                        <div>
                          <label className="block text-xs font-medium text-zinc-300 mb-1">Descripción</label>
                          <textarea
                            rows={3}
                            value={currentData.projects[editingProjectIndex].description}
                            onChange={(e) => updateProjectField(editingProjectIndex, "description", e.target.value)}
                            className="w-full bg-zinc-900 border border-zinc-800 rounded-md p-2.5 text-xs text-zinc-100 resize-none focus:outline-none focus:ring-1 focus:ring-zinc-400"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-medium text-zinc-300 mb-1">Impacto / Resultado</label>
                          <input
                            type="text"
                            value={currentData.projects[editingProjectIndex].impact}
                            onChange={(e) => updateProjectField(editingProjectIndex, "impact", e.target.value)}
                            className="w-full h-9 bg-zinc-900 border border-zinc-800 rounded-md px-3 text-xs text-zinc-100 focus:outline-none focus:ring-1 focus:ring-zinc-400"
                          />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                          <div>
                            <label className="block text-xs font-medium text-zinc-300 mb-1">
                              Tecnologías (separadas por coma)
                            </label>
                            <input
                              type="text"
                              value={currentData.projects[editingProjectIndex].tech?.join(", ") || ""}
                              onChange={(e) =>
                                updateProjectField(
                                  editingProjectIndex,
                                  "tech",
                                  e.target.value.split(",").map((s) => s.trim()).filter(Boolean)
                                )
                              }
                              className="w-full h-9 bg-zinc-900 border border-zinc-800 rounded-md px-3 text-xs text-zinc-100 focus:outline-none focus:ring-1 focus:ring-zinc-400"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-zinc-300 mb-1">URL del Proyecto</label>
                            <input
                              type="text"
                              value={currentData.projects[editingProjectIndex].demo}
                              onChange={(e) => updateProjectField(editingProjectIndex, "demo", e.target.value)}
                              placeholder="https://..."
                              className="w-full h-9 bg-zinc-900 border border-zinc-800 rounded-md px-3 text-xs text-zinc-100 focus:outline-none focus:ring-1 focus:ring-zinc-400"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Right Column: Unified Gallery (5 cols) */}
                      <div className="lg:col-span-5 rounded-lg border border-zinc-800 bg-zinc-900/40 p-4 space-y-3.5">
                        <div className="flex items-center justify-between">
                          <label className="text-xs font-medium text-zinc-200 flex items-center gap-1.5">
                            <ImageIcon className="w-3.5 h-3.5 text-zinc-400" />
                            <span>Galería de Imágenes</span>
                          </label>
                          <span className="text-[11px] text-zinc-400 font-mono">
                            {(currentData.projects[editingProjectIndex].images || []).length} img
                          </span>
                        </div>

                        {/* Upload / Add URL controls */}
                        <div className="flex gap-2">
                          <input
                            type="file"
                            ref={projectGalleryInputRef}
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              if (e.target.files?.[0]) {
                                handleProjectGalleryUpload(e.target.files[0]);
                                e.target.value = "";
                              }
                            }}
                          />
                          <button
                            type="button"
                            disabled={uploadingImage}
                            onClick={() => projectGalleryInputRef.current?.click()}
                            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-md bg-zinc-50 hover:bg-zinc-200 text-zinc-900 px-3 text-xs font-medium transition-colors disabled:opacity-50 cursor-pointer shrink-0"
                          >
                            <Upload className="w-3.5 h-3.5" />
                            <span>{uploadingImage ? `${uploadProgress}%` : "Subir"}</span>
                          </button>

                          <input
                            type="text"
                            value={newGalleryUrl}
                            onChange={(e) => setNewGalleryUrl(e.target.value)}
                            placeholder="O pega URL..."
                            className="flex-1 min-w-0 h-9 bg-zinc-950 border border-zinc-800 rounded-md px-2.5 text-xs text-zinc-100 focus:outline-none focus:ring-1 focus:ring-zinc-400"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const url = newGalleryUrl.trim();
                              if (!url) return;
                              const currentImgs = currentData.projects[editingProjectIndex].images || [];
                              if (!currentImgs.includes(url)) {
                                updateProjectField(editingProjectIndex, "images", [...currentImgs, url]);
                              }
                              if (!currentData.projects[editingProjectIndex].image) {
                                updateProjectField(editingProjectIndex, "image", url);
                              }
                              setNewGalleryUrl("");
                            }}
                            className="inline-flex h-9 items-center justify-center rounded-md border border-zinc-800 bg-zinc-950 hover:bg-zinc-800 px-3 text-xs font-medium text-zinc-200 transition-colors cursor-pointer shrink-0"
                          >
                            +
                          </button>
                        </div>

                        {/* Gallery Grid */}
                        {(currentData.projects[editingProjectIndex].images || []).length === 0 ? (
                          <div className="h-64 rounded-md border border-dashed border-zinc-800 flex flex-col items-center justify-center text-center p-4 text-zinc-500 text-xs">
                            <ImageIcon className="w-7 h-7 mb-2 opacity-40" />
                            <span>Sube imágenes a la galería y marca cualquiera como portada.</span>
                          </div>
                        ) : (
                          <div className="grid grid-cols-2 gap-3 max-h-[420px] overflow-y-auto pr-1">
                            {(currentData.projects[editingProjectIndex].images || []).map((imgUrl, imgIdx) => {
                              const isCover = currentData.projects[editingProjectIndex].image === imgUrl;
                              return (
                                <div
                                  key={imgIdx}
                                  className={`relative rounded-md overflow-hidden border bg-zinc-950 transition-all ${
                                    isCover ? "border-zinc-200 ring-1 ring-zinc-200/40" : "border-zinc-800"
                                  }`}
                                >
                                  <div className="relative h-32 w-full">
                                    <Image
                                      src={imgUrl}
                                      alt=""
                                      fill
                                      unoptimized
                                      className="object-cover"
                                    />
                                    {isCover && (
                                      <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-zinc-950/90 border border-zinc-700 text-zinc-100 text-[10px] font-medium">
                                        Portada
                                      </span>
                                    )}
                                  </div>
                                  <div className="p-1.5 bg-zinc-900 flex items-center justify-between gap-1 text-[11px]">
                                    {!isCover ? (
                                      <button
                                        type="button"
                                        onClick={() => updateProjectField(editingProjectIndex, "image", imgUrl)}
                                        className="text-zinc-300 hover:text-zinc-50 hover:underline cursor-pointer"
                                      >
                                        Hacer portada
                                      </button>
                                    ) : (
                                      <span className="text-zinc-500">Principal</span>
                                    )}
                                    <button
                                      type="button"
                                      onClick={() => {
                                        openConfirm({
                                          title: "¿Quitar imagen de la galería?",
                                          description: "Esta imagen se quitará del proyecto en todos los idiomas.",
                                          variant: "danger",
                                          confirmText: "Quitar",
                                          onConfirm: () => {
                                            const updated = (
                                              currentData.projects[editingProjectIndex].images || []
                                            ).filter((_, i) => i !== imgIdx);
                                            updateProjectField(editingProjectIndex, "images", updated);
                                            if (isCover) {
                                              updateProjectField(editingProjectIndex, "image", updated[0] || "");
                                            }
                                            closeConfirm();
                                          },
                                        });
                                      }}
                                      className="text-zinc-400 hover:text-red-400 p-1 cursor-pointer"
                                      title="Eliminar"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Modal Footer */}
                    <div className="pt-4 border-t border-zinc-800 flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingProjectIndex(null)}
                        className="inline-flex h-9 items-center justify-center rounded-md border border-zinc-800 bg-zinc-950 px-4 text-xs font-medium text-zinc-200 hover:bg-zinc-900 hover:text-zinc-50 cursor-pointer transition-colors"
                      >
                        Cancelar
                      </button>
                      <button
                        type="button"
                        disabled={saving}
                        onClick={async () => {
                          await handleSaveToFirestore();
                          setEditingProjectIndex(null);
                        }}
                        className="inline-flex h-9 items-center justify-center gap-1.5 rounded-md bg-zinc-50 hover:bg-zinc-200 text-zinc-900 px-5 text-xs font-medium cursor-pointer disabled:opacity-50 transition-colors"
                      >
                        <Save className="w-3.5 h-3.5" />
                        <span>{saving ? "Guardando..." : "Guardar Proyecto"}</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ========================================================= */}
          {/* TAB 2: PERSONAL DATA (Includes About Me, Rich Text / Base64 & ProfilePhoto) */}
          {/* ========================================================= */}
          {activeTab === "personalData" && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
                <div>
                  <h2 className="text-lg font-bold text-white">Módulo: personalData ({activeLang.toUpperCase()})</h2>
                  <p className="text-xs text-slate-400">
                    Incluye datos personales, foto de perfil (<code className="text-blue-400">profilePhoto/</code>) y narrativa biográfica en llaves (con soporte para texto enriquecido / Base64).
                  </p>
                </div>
                <LanguageTabSelector size="sm" />
              </div>

              {/* Profile Photo Uploader */}
              <div className="bg-slate-800/60 p-4 rounded-xl border border-slate-700 flex flex-col sm:flex-row items-center gap-5">
                <div className="relative w-20 h-20 rounded-full overflow-hidden bg-slate-900 border-2 border-slate-700 shrink-0">
                  {currentData.personal?.profilePhoto ? (
                    <Image
                      src={currentData.personal.profilePhoto}
                      alt=""
                      fill
                      unoptimized
                      className="object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-500 text-xs">
                      Sin foto
                    </div>
                  )}
                </div>

                <div className="flex-1 space-y-2 w-full">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-300">Foto de Perfil</span>
                    <span className="text-[11px] text-slate-400 font-mono">profilePhoto/&#123;filename&#125;</span>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="file"
                      ref={profileFileInputRef}
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        if (e.target.files?.[0]) {
                          handleProfilePhotoUpload(e.target.files[0]);
                        }
                      }}
                    />
                    <button
                      type="button"
                      disabled={uploadingImage}
                      onClick={() => profileFileInputRef.current?.click()}
                      className="flex items-center justify-center gap-2 bg-blue-600/30 hover:bg-blue-600/50 border border-blue-500/40 text-blue-300 px-3.5 py-2 rounded-xl text-xs font-semibold disabled:opacity-50"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>{uploadingImage ? `Subiendo (${uploadProgress}%)...` : "Subir Foto a profilePhoto/"}</span>
                    </button>
                    <input
                      type="text"
                      value={currentData.personal?.profilePhoto || ""}
                      onChange={(e) =>
                        setCurrentData((prev) => ({
                          ...prev,
                          personal: { ...prev.personal, profilePhoto: e.target.value },
                        }))
                      }
                      placeholder="URL directa de foto de perfil..."
                      className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Nombre Completo</label>
                  <input
                    type="text"
                    value={currentData.personal?.name || ""}
                    onChange={(e) =>
                      setCurrentData((prev) => ({
                        ...prev,
                        personal: { ...prev.personal, name: e.target.value },
                      }))
                    }
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Título / Rol Profesional</label>
                  <input
                    type="text"
                    value={currentData.personal?.role || ""}
                    onChange={(e) =>
                      setCurrentData((prev) => ({
                        ...prev,
                        personal: { ...prev.personal, role: e.target.value },
                      }))
                    }
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                  />
                </div>
              </div>

              {/* Bio & Story (Rich Text / Base64 Compatible) */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Biografía Principal (bio)
                </label>
                <textarea
                  rows={3}
                  value={currentData.personal?.bio || ""}
                  onChange={(e) =>
                    setCurrentData((prev) => ({
                      ...prev,
                      personal: { ...prev.personal, bio: e.target.value },
                    }))
                  }
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3 text-xs text-white resize-none"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-semibold text-slate-300">
                    Historia / Pitch Narrativo (story / aboutMe)
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      const currentVal = currentData.about?.story || currentData.personal?.story || "";
                      if (!isStoryBase64) {
                        try {
                          const encoded = btoa(unescape(encodeURIComponent(currentVal)));
                          setCurrentData((prev) => ({
                            ...prev,
                            personal: { ...prev.personal, story: encoded },
                            about: { ...(prev.about || { story: "", skills: { backend: [], frontend: [], services: [] } }), story: encoded },
                          }));
                          setIsStoryBase64(true);
                        } catch (e) {
                          openAlert({
                            title: "Error Base64",
                            message: "No se pudo codificar el texto a formato Base64.",
                            variant: "error",
                          });
                        }
                      } else {
                        try {
                          const decoded = decodeURIComponent(escape(atob(currentVal)));
                          setCurrentData((prev) => ({
                            ...prev,
                            personal: { ...prev.personal, story: decoded },
                            about: { ...(prev.about || { story: "", skills: { backend: [], frontend: [], services: [] } }), story: decoded },
                          }));
                          setIsStoryBase64(false);
                        } catch (e) {
                          openAlert({
                            title: "Error Base64",
                            message: "El contenido no es una cadena Base64 válida o está dañada.",
                            variant: "error",
                          });
                        }
                      }
                    }}
                    className="text-[11px] text-blue-400 hover:text-blue-300 font-mono flex items-center gap-1"
                  >
                    <span>{isStoryBase64 ? "Decodificar de Base64" : "Codificar a Base64"}</span>
                  </button>
                </div>
                <textarea
                  rows={5}
                  value={currentData.about?.story || currentData.personal?.story || ""}
                  onChange={(e) => {
                    const val = e.target.value;
                    setCurrentData((prev) => ({
                      ...prev,
                      personal: { ...prev.personal, story: val },
                      about: { ...(prev.about || { story: "", skills: { backend: [], frontend: [], services: [] } }), story: val },
                    }));
                  }}
                  placeholder="Escribe en texto plano, HTML enriquecido o pega tu string Base64..."
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3 text-xs text-white font-mono resize-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Correo Electrónico</label>
                  <input
                    type="email"
                    value={currentData.personal?.email || ""}
                    onChange={(e) =>
                      setCurrentData((prev) => ({
                        ...prev,
                        personal: { ...prev.personal, email: e.target.value },
                      }))
                    }
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Teléfono / WhatsApp</label>
                  <input
                    type="text"
                    value={currentData.personal?.phone || ""}
                    onChange={(e) =>
                      setCurrentData((prev) => ({
                        ...prev,
                        personal: { ...prev.personal, phone: e.target.value },
                      }))
                    }
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Ubicación</label>
                  <input
                    type="text"
                    value={currentData.personal?.location || ""}
                    onChange={(e) =>
                      setCurrentData((prev) => ({
                        ...prev,
                        personal: { ...prev.personal, location: e.target.value },
                      }))
                    }
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Perfil LinkedIn</label>
                  <input
                    type="text"
                    value={currentData.personal?.linkedin || ""}
                    onChange={(e) =>
                      setCurrentData((prev) => ({
                        ...prev,
                        personal: { ...prev.personal, linkedin: e.target.value },
                      }))
                    }
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Perfil GitHub</label>
                  <input
                    type="text"
                    value={currentData.personal?.github || ""}
                    onChange={(e) =>
                      setCurrentData((prev) => ({
                        ...prev,
                        personal: { ...prev.personal, github: e.target.value },
                      }))
                    }
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                  />
                </div>
              </div>

              <div className="pt-2">
                <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-300">
                  <input
                    type="checkbox"
                    checked={Boolean(currentData.personal?.available)}
                    onChange={(e) =>
                      setCurrentData((prev) => ({
                        ...prev,
                        personal: { ...prev.personal, available: e.target.checked },
                      }))
                    }
                    className="rounded bg-slate-800 border-slate-700 text-blue-600 focus:ring-blue-500 w-4 h-4"
                  />
                  <span>Disponible para nuevas oportunidades laborales / proyectos</span>
                </label>
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* TAB 3: EXPERIENCE */}
          {/* ========================================================= */}
          {activeTab === "experience" && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
                <div>
                  <h2 className="text-lg font-bold text-white">Módulo: experience ({activeLang.toUpperCase()})</h2>
                  <p className="text-xs text-slate-400">Trayectoria laboral y logros clave.</p>
                </div>
                <div className="flex items-center gap-3">
                  <LanguageTabSelector size="sm" />
                  <button
                    onClick={() => {
                      const { es: newExpEs, en: newExpEn } = portfolioService.createExperience();
                      setDataEs((prev) => ({
                        ...prev,
                        experience: [newExpEs, ...(prev.experience || [])],
                      }));
                      setDataEn((prev) => ({
                        ...prev,
                        experience: [newExpEn, ...(prev.experience || [])],
                      }));
                      setEditingExpIndex(0);
                    }}
                    className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-500 text-white px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Agregar Empleo</span>
                  </button>
                </div>
              </div>

              <AdminDataTable
                items={currentData.experience || []}
                keyExtractor={(exp, idx) => String(exp.id || idx)}
                emptyMessage="No hay experiencias laborales registradas."
                onEdit={(_exp, idx) => setEditingExpIndex(idx)}
                onDelete={(exp, idx) => {
                  openConfirm({
                    title: "¿Eliminar experiencia laboral?",
                    description: "Esta acción eliminará el registro de trayectoria laboral en todos los idiomas de forma permanente.",
                    detail: `${exp.position || "Cargo"} en ${exp.company || "Empresa"} (${exp.period || ""})`,
                    variant: "danger",
                    confirmText: "Eliminar Empleo",
                    onConfirm: () => {
                      if (exp.id) {
                        const updated = portfolioService.deleteExperience(exp.id, { es: dataEs, en: dataEn });
                        setDataEs(updated.es);
                        setDataEn(updated.en);
                      } else {
                        setDataEs((prev) => ({
                          ...prev,
                          experience: (prev.experience || []).filter((_, i) => i !== idx),
                        }));
                        setDataEn((prev) => ({
                          ...prev,
                          experience: (prev.experience || []).filter((_, i) => i !== idx),
                        }));
                      }
                      if (editingExpIndex === idx) setEditingExpIndex(null);
                      closeConfirm();
                    },
                  });
                }}
                columns={[
                  {
                    key: "role",
                    header: "Cargo / Empresa",
                    render: (exp) => (
                      <div>
                        <p className="font-semibold text-white">{exp.position || "Sin cargo"}</p>
                        <p className="text-[11px] text-slate-400">{exp.company || "Sin empresa"}</p>
                      </div>
                    ),
                  },
                  {
                    key: "period",
                    header: "Período",
                    render: (exp) => (
                      <span className="text-xs font-mono text-slate-300 whitespace-nowrap">
                        {exp.period || "—"}
                      </span>
                    ),
                  },
                  {
                    key: "location",
                    header: "Ubicación",
                    render: (exp) => (
                      <span className="text-xs text-slate-400">{exp.location || "—"}</span>
                    ),
                  },
                  {
                    key: "achievements",
                    header: "Logros",
                    render: (exp) => (
                      <span className="inline-flex px-2 py-0.5 rounded-md bg-slate-800 border border-slate-700 text-[11px] text-slate-300">
                        {(exp.achievements || []).length} logros
                      </span>
                    ),
                  },
                ]}
              />

              {/* Experience Edit Modal */}
              {editingExpIndex !== null && currentData.experience?.[editingExpIndex] && (() => {
                const exp = currentData.experience[editingExpIndex];
                const idx = editingExpIndex;
                return (
                  <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
                    <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-2xl w-full p-6 my-8 max-h-[90vh] overflow-y-auto space-y-4 shadow-2xl">
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
                        <h3 className="font-bold text-white text-base">
                          Editar Experiencia ({activeLang.toUpperCase()})
                        </h3>
                        <div className="flex items-center gap-2">
                          <LanguageTabSelector size="sm" />
                          <button
                            onClick={() => setEditingExpIndex(null)}
                            className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-slate-800 cursor-pointer"
                          >
                            <X className="w-5 h-5" />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] text-slate-400 mb-1">Empresa</label>
                          <input
                            type="text"
                            value={exp.company}
                            onChange={(e) => {
                              const val = e.target.value;
                              setCurrentData((prev) => {
                                const updated = [...prev.experience];
                                updated[idx] = { ...updated[idx], company: val };
                                return { ...prev, experience: updated };
                              });
                            }}
                            className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] text-slate-400 mb-1">Cargo</label>
                          <input
                            type="text"
                            value={exp.position}
                            onChange={(e) => {
                              const val = e.target.value;
                              setCurrentData((prev) => {
                                const updated = [...prev.experience];
                                updated[idx] = { ...updated[idx], position: val };
                                return { ...prev, experience: updated };
                              });
                            }}
                            className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] text-slate-400 mb-1">Periodo</label>
                          <input
                            type="text"
                            value={exp.period}
                            onChange={(e) => {
                              const val = e.target.value;
                              setCurrentData((prev) => {
                                const updated = [...prev.experience];
                                updated[idx] = { ...updated[idx], period: val };
                                return { ...prev, experience: updated };
                              });
                            }}
                            className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] text-slate-400 mb-1">Ubicación</label>
                          <input
                            type="text"
                            value={exp.location}
                            onChange={(e) => {
                              const val = e.target.value;
                              setCurrentData((prev) => {
                                const updated = [...prev.experience];
                                updated[idx] = { ...updated[idx], location: val };
                                return { ...prev, experience: updated };
                              });
                            }}
                            className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] text-slate-400 mb-1">Descripción</label>
                        <textarea
                          rows={2}
                          value={exp.description}
                          onChange={(e) => {
                            const val = e.target.value;
                            setCurrentData((prev) => {
                              const updated = [...prev.experience];
                              updated[idx] = { ...updated[idx], description: val };
                              return { ...prev, experience: updated };
                            });
                          }}
                          className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-xs text-white resize-none"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] text-slate-400 mb-1">Logros (uno por línea)</label>
                        <textarea
                          rows={4}
                          value={exp.achievements?.join("\n") || ""}
                          onChange={(e) => {
                            const val = e.target.value.split("\n");
                            setCurrentData((prev) => {
                              const updated = [...prev.experience];
                              updated[idx] = { ...updated[idx], achievements: val };
                              return { ...prev, experience: updated };
                            });
                          }}
                          className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-xs text-white font-mono"
                        />
                      </div>

                      <div className="pt-3 border-t border-slate-800 flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingExpIndex(null)}
                          className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-800 border border-slate-700 cursor-pointer"
                        >
                          Cancelar
                        </button>
                        <button
                          type="button"
                          disabled={saving}
                          onClick={async () => {
                            await handleSaveToFirestore();
                            setEditingExpIndex(null);
                          }}
                          className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-500 text-white px-5 py-2 rounded-xl text-xs font-semibold cursor-pointer disabled:opacity-50"
                        >
                          <Save className="w-3.5 h-3.5" />
                          <span>{saving ? "Guardando..." : "Guardar Empleo"}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>
          )}

          {/* ========================================================= */}
          {/* TAB 4: SKILLS (Unified) */}
          {/* ========================================================= */}
          {activeTab === "skills" && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
                <div>
                  <h2 className="text-lg font-bold text-white">Módulo: skills ({activeLang.toUpperCase()})</h2>
                  <p className="text-xs text-slate-400">
                    Agrupación consolidada de habilidades por categoría (Backend, Frontend, Database, Cloud) sin duplicación.
                  </p>
                </div>
                <LanguageTabSelector size="sm" />
              </div>

              {(["backend", "frontend", "database", "cloud"] as const).map((category) => {
                const categoryList = (currentData.skills as any)?.[category] || [];
                const stringValues = categoryList
                  .map((item: any) => (typeof item === "string" ? item : item.name))
                  .join(", ");

                return (
                  <div key={category} className="bg-slate-800/40 p-4 rounded-xl border border-slate-800 space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-semibold uppercase tracking-wider text-blue-400">
                        {category} ({categoryList.length})
                      </label>
                      <span className="text-[11px] text-slate-500">Valores separados por coma</span>
                    </div>

                    <input
                      type="text"
                      value={stringValues}
                      onChange={(e) => {
                        const tags = e.target.value.split(",").map((s) => s.trim()).filter(Boolean);
                        setCurrentData((prev) => {
                          const updatedSkills = { ...(prev.skills as any), [category]: tags };
                          return {
                            ...prev,
                            skills: updatedSkills,
                            about: {
                              ...(prev.about || { story: "", skills: { backend: [], frontend: [], services: [] } }),
                              skills: {
                                ...(prev.about?.skills || { backend: [], frontend: [], services: [] }),
                                ...(category === "cloud"
                                  ? { services: tags.map((t) => ({ name: t, logo: t.toLowerCase().replace(/[^a-z0-9]/g, "") })) }
                                  : { [category]: tags.map((t) => ({ name: t, logo: t.toLowerCase().replace(/[^a-z0-9]/g, "") })) }),
                              },
                            },
                          };
                        });
                      }}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                    />

                    {/* Chips preview */}
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {categoryList.map((item: any, i: number) => {
                        const name = typeof item === "string" ? item : item.name;
                        return (
                          <span key={i} className="text-[11px] bg-slate-800 border border-slate-700 text-slate-300 px-2 py-0.5 rounded-lg">
                            {name}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* ========================================================= */}
          {/* TAB 5: CERTIFICATES */}
          {/* ========================================================= */}
          {activeTab === "certificates" && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
                <div>
                  <h2 className="text-lg font-bold text-white">Módulo: certificates ({activeLang.toUpperCase()})</h2>
                  <p className="text-xs text-slate-400">
                    Rutas de almacenamiento: <code className="text-blue-400">certificates/&#123;id&#125;/image/</code> y{" "}
                    <code className="text-blue-400">certificates/&#123;id&#125;/document/</code>
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <LanguageTabSelector size="sm" />
                  <button
                    onClick={handleAddCertificate}
                    className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-500 text-white px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Nueva Certificación</span>
                  </button>
                </div>
              </div>

              {/* Hidden file inputs for certificates */}
              <input
                type="file"
                ref={certImageInputRef}
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files?.[0] && activeCertIndex !== null) {
                    handleCertImageUpload(e.target.files[0], activeCertIndex);
                  }
                }}
              />
              <input
                type="file"
                ref={certDocInputRef}
                accept=".pdf,.png,.jpg,.jpeg,.doc,.docx"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files?.[0] && activeCertIndex !== null) {
                    handleCertDocUpload(e.target.files[0], activeCertIndex);
                  }
                }}
              />

              <AdminDataTable
                items={(currentData.certifications || []).map((raw, i) => getCertObject(raw, i))}
                keyExtractor={(cert, idx) => String(cert.id || idx)}
                emptyMessage="No hay certificaciones registradas."
                onEdit={(_cert, idx) => setEditingCertIndex(idx)}
                onDelete={(_cert, idx) => handleDeleteCertificate(idx)}
                columns={[
                  {
                    key: "cert",
                    header: "Certificación",
                    render: (cert) => (
                      <div className="flex items-center gap-3 min-w-[200px]">
                        <div className="w-10 h-8 rounded-md overflow-hidden bg-slate-900 border border-slate-800 shrink-0 flex items-center justify-center">
                          {cert.image ? (
                            <img src={cert.image} alt="" className="w-full h-full object-cover" />
                          ) : (
                            <Award className="w-4 h-4 text-slate-600" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-white truncate max-w-[240px]">{cert.name}</p>
                          <p className="text-[11px] text-slate-400 truncate max-w-[200px]">
                            {cert.institution || "Sin institución"}
                          </p>
                        </div>
                      </div>
                    ),
                  },
                  {
                    key: "date",
                    header: "Fecha",
                    render: (cert) => (
                      <span className="text-xs font-mono text-slate-300">{cert.date || "—"}</span>
                    ),
                  },
                  {
                    key: "media",
                    header: "Archivos",
                    render: (cert) => (
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`text-[10px] px-1.5 py-0.5 rounded border ${
                            cert.document
                              ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                              : "bg-slate-800 text-slate-500 border-slate-700"
                          }`}
                        >
                          PDF
                        </span>
                        <span
                          className={`text-[10px] px-1.5 py-0.5 rounded border ${
                            cert.image
                              ? "bg-blue-500/10 text-blue-400 border-blue-500/20"
                              : "bg-slate-800 text-slate-500 border-slate-700"
                          }`}
                        >
                          IMG
                        </span>
                      </div>
                    ),
                  },
                ]}
              />

              {/* Certificate Edit Modal */}
              {editingCertIndex !== null && currentData.certifications?.[editingCertIndex] && (() => {
                const idx = editingCertIndex;
                const cert = getCertObject(currentData.certifications[idx], idx);
                return (
                  <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
                    <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-2xl w-full p-6 my-8 max-h-[90vh] overflow-y-auto space-y-4 shadow-2xl">
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
                        <h3 className="font-bold text-white text-base">
                          Editar Certificación ({activeLang.toUpperCase()})
                        </h3>
                        <div className="flex items-center gap-2">
                          <LanguageTabSelector size="sm" />
                          <button
                            onClick={() => setEditingCertIndex(null)}
                            className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-slate-800 cursor-pointer"
                          >
                            <X className="w-5 h-5" />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="sm:col-span-2">
                          <label className="block text-[11px] text-slate-400 mb-1">Nombre de la Certificación</label>
                          <input
                            type="text"
                            value={cert.name}
                            onChange={(e) => updateCertificateField(idx, "name", e.target.value)}
                            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] text-slate-400 mb-1">Emisor / Institución</label>
                          <input
                            type="text"
                            value={cert.institution || ""}
                            onChange={(e) => updateCertificateField(idx, "institution", e.target.value)}
                            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white"
                          />
                        </div>
                      </div>

                      {/* Storage files: Image & Document (Language-agnostic shared media) */}
                      <div className="pt-2">
                        <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full inline-flex items-center gap-1 mb-2">
                          🌐 Recursos y Documentos Compartidos (se actualizan en todos los idiomas)
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {/* Certificate Image */}
                        <div className="bg-slate-900/80 p-3 rounded-lg border border-slate-700/60 space-y-2">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-semibold text-slate-300 flex items-center gap-1">
                              <ImageIcon className="w-3.5 h-3.5 text-blue-400" />
                              Imagen / Miniatura del Certificado
                            </span>
                            <span className="text-[10px] text-slate-500 font-mono">image/</span>
                          </div>
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setActiveCertIndex(idx);
                                certImageInputRef.current?.click();
                              }}
                              className="bg-blue-600/30 hover:bg-blue-600/50 border border-blue-500/40 text-blue-300 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer"
                            >
                              Subir Imagen
                            </button>
                            <input
                              type="text"
                              value={cert.image || ""}
                              onChange={(e) => updateCertificateField(idx, "image", e.target.value)}
                              placeholder="URL de imagen o miniatura..."
                              className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1 text-xs text-white"
                            />
                          </div>

                          {cert.image && (
                            <div className="flex items-center gap-2.5 mt-2 p-1.5 rounded-lg bg-slate-950/70 border border-slate-800">
                              <img
                                src={cert.image}
                                alt=""
                                className="w-16 h-11 object-cover object-top rounded border border-slate-700 shrink-0"
                              />
                              <div className="flex-1 min-w-0 text-[11px]">
                                <span className="text-emerald-400 font-medium flex items-center gap-1">
                                  <Check className="w-3 h-3" /> Miniatura activa
                                </span>
                                <a
                                  href={cert.image}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-blue-400 hover:underline truncate block text-[10px]"
                                >
                                  Ver miniatura completa
                                </a>
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Certificate Document (PDF) */}
                        <div className="bg-slate-900/80 p-3 rounded-lg border border-slate-700/60 space-y-2">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-semibold text-slate-300 flex items-center gap-1">
                              <FileText className="w-3.5 h-3.5 text-emerald-400" />
                              Documento / PDF
                            </span>
                            <span className="text-[10px] text-slate-500 font-mono">document/</span>
                          </div>
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setActiveCertIndex(idx);
                                certDocInputRef.current?.click();
                              }}
                              className="bg-emerald-600/30 hover:bg-emerald-600/50 border border-emerald-500/40 text-emerald-300 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer"
                            >
                              Subir Documento
                            </button>
                            <input
                              type="text"
                              value={cert.document || ""}
                              onChange={(e) => updateCertificateField(idx, "document", e.target.value)}
                              placeholder="URL de PDF o documento..."
                              className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1 text-xs text-white"
                            />
                          </div>

                          {cert.document && (
                            <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-800/80">
                              <a
                                href={cert.document}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[11px] text-emerald-400 hover:underline flex items-center gap-1 truncate max-w-[170px]"
                              >
                                <ExternalLink className="w-3 h-3 shrink-0" />
                                <span className="truncate">Abrir PDF</span>
                              </a>
                              <button
                                type="button"
                                onClick={() => handleGenerateThumbFromDocUrl(idx)}
                                disabled={generatingThumbIndex === idx}
                                title="Extrae la primera página del PDF y la guarda como miniatura"
                                className="inline-flex items-center gap-1 text-[11px] font-semibold text-purple-300 hover:text-purple-200 bg-purple-600/20 hover:bg-purple-600/30 border border-purple-500/30 px-2 py-1 rounded-md transition-colors cursor-pointer disabled:opacity-50"
                              >
                                {generatingThumbIndex === idx ? (
                                  <>
                                    <Loader2 className="w-3 h-3 animate-spin" />
                                    <span>Generando...</span>
                                  </>
                                ) : (
                                  <>
                                    <Sparkles className="w-3 h-3" />
                                    <span>⚡ Extraer miniatura</span>
                                  </>
                                )}
                              </button>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="pt-3 border-t border-slate-800 flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingCertIndex(null)}
                          className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-800 border border-slate-700 cursor-pointer"
                        >
                          Cancelar
                        </button>
                        <button
                          type="button"
                          disabled={saving}
                          onClick={async () => {
                            await handleSaveToFirestore();
                            setEditingCertIndex(null);
                          }}
                          className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-500 text-white px-5 py-2 rounded-xl text-xs font-semibold cursor-pointer disabled:opacity-50"
                        >
                          <Save className="w-3.5 h-3.5" />
                          <span>{saving ? "Guardando..." : "Guardar Certificación"}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>
          )}

          {/* ========================================================= */}
          {/* TAB 6: COURSES */}
          {/* ========================================================= */}
          {activeTab === "courses" && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
                <div>
                  <h2 className="text-lg font-bold text-white">Módulo: courses ({activeLang.toUpperCase()})</h2>
                  <p className="text-xs text-slate-400">Cursos completados e instituciones formativas.</p>
                </div>
                <div className="flex items-center gap-3">
                  <LanguageTabSelector size="sm" />
                  <button
                    onClick={() => {
                      const { es: newCourseEs, en: newCourseEn } = portfolioService.createCourse();
                      setDataEs((prev) => ({
                        ...prev,
                        courses: [newCourseEs, ...(prev.courses || [])],
                      }));
                      setDataEn((prev) => ({
                        ...prev,
                        courses: [newCourseEn, ...(prev.courses || [])],
                      }));
                      setEditingCourseIndex(0);
                    }}
                    className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-500 text-white px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Agregar Curso</span>
                  </button>
                </div>
              </div>

              <AdminDataTable
                items={currentData.courses || []}
                keyExtractor={(course, idx) => String(course.id || idx)}
                emptyMessage="No hay cursos registrados."
                onEdit={(_course, idx) => setEditingCourseIndex(idx)}
                onDelete={(course, idx) => {
                  openConfirm({
                    title: "¿Eliminar curso?",
                    description: "Esta acción eliminará el curso en todos los idiomas de forma permanente.",
                    detail: `${course.name || "Curso"} • ${course.institution || "Institución"}`,
                    variant: "danger",
                    confirmText: "Eliminar Curso",
                    onConfirm: () => {
                      if (course.id) {
                        const updated = portfolioService.deleteCourse(course.id, { es: dataEs, en: dataEn });
                        setDataEs(updated.es);
                        setDataEn(updated.en);
                      } else {
                        setDataEs((prev) => ({
                          ...prev,
                          courses: prev.courses.filter((_, i) => i !== idx),
                        }));
                        setDataEn((prev) => ({
                          ...prev,
                          courses: prev.courses.filter((_, i) => i !== idx),
                        }));
                      }
                      if (editingCourseIndex === idx) setEditingCourseIndex(null);
                      closeConfirm();
                    },
                  });
                }}
                columns={[
                  {
                    key: "name",
                    header: "Curso",
                    render: (course) => (
                      <span className="font-semibold text-white">{course.name || "Sin nombre"}</span>
                    ),
                  },
                  {
                    key: "institution",
                    header: "Institución",
                    render: (course) => (
                      <span className="text-slate-300">{course.institution || "—"}</span>
                    ),
                  },
                ]}
              />

              {/* Course Edit Modal */}
              {editingCourseIndex !== null && currentData.courses?.[editingCourseIndex] && (() => {
                const course = currentData.courses[editingCourseIndex];
                const idx = editingCourseIndex;
                return (
                  <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
                      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                        <h3 className="font-bold text-white text-sm">Editar Curso ({activeLang.toUpperCase()})</h3>
                        <div className="flex items-center gap-2">
                          <LanguageTabSelector size="sm" />
                          <button
                            onClick={() => setEditingCourseIndex(null)}
                            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 cursor-pointer"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      <div className="space-y-3">
                        <div>
                          <label className="block text-[11px] text-slate-400 mb-1">Nombre del curso</label>
                          <input
                            type="text"
                            value={course.name}
                            onChange={(e) => {
                              const val = e.target.value;
                              setCurrentData((prev) => {
                                const list = [...prev.courses];
                                list[idx] = { ...list[idx], name: val };
                                return { ...prev, courses: list };
                              });
                            }}
                            className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] text-slate-400 mb-1">Institución</label>
                          <input
                            type="text"
                            value={course.institution}
                            onChange={(e) => {
                              const val = e.target.value;
                              setCurrentData((prev) => {
                                const list = [...prev.courses];
                                list[idx] = { ...list[idx], institution: val };
                                return { ...prev, courses: list };
                              });
                            }}
                            className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white"
                          />
                        </div>
                      </div>
                      <div className="pt-3 border-t border-slate-800 flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingCourseIndex(null)}
                          className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-800 border border-slate-700 cursor-pointer"
                        >
                          Cancelar
                        </button>
                        <button
                          type="button"
                          disabled={saving}
                          onClick={async () => {
                            await handleSaveToFirestore();
                            setEditingCourseIndex(null);
                          }}
                          className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer disabled:opacity-50"
                        >
                          <Save className="w-3.5 h-3.5" />
                          <span>{saving ? "Guardando..." : "Guardar Curso"}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>
          )}

          {/* ========================================================= */}
          {/* TAB 7: LANGUAGES */}
          {/* ========================================================= */}
          {activeTab === "languages" && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
                <div>
                  <h2 className="text-lg font-bold text-white">Módulo: languages ({activeLang.toUpperCase()})</h2>
                  <p className="text-xs text-slate-400">Idiomas dominados y porcentaje de fluidez.</p>
                </div>
                <div className="flex items-center gap-3">
                  <LanguageTabSelector size="sm" />
                  <button
                    onClick={() => {
                      const { es: newLangEs, en: newLangEn } = portfolioService.createLanguage();
                      setDataEs((prev) => ({
                        ...prev,
                        languages: [newLangEs, ...(prev.languages || [])],
                      }));
                      setDataEn((prev) => ({
                        ...prev,
                        languages: [newLangEn, ...(prev.languages || [])],
                      }));
                      setEditingLangIndex(0);
                    }}
                    className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-500 text-white px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Agregar Idioma</span>
                  </button>
                </div>
              </div>

              <AdminDataTable
                items={currentData.languages || []}
                keyExtractor={(lang, idx) => String(lang.id || idx)}
                emptyMessage="No hay idiomas registrados."
                onEdit={(_lang, idx) => setEditingLangIndex(idx)}
                onDelete={(lang, idx) => {
                  openConfirm({
                    title: "¿Eliminar idioma?",
                    description: "Esta acción eliminará el idioma en todos los idiomas de forma permanente.",
                    detail: `${lang.name || "Idioma"} (Nivel: ${lang.level || "N/A"})`,
                    variant: "danger",
                    confirmText: "Eliminar Idioma",
                    onConfirm: () => {
                      if (lang.id) {
                        const updated = portfolioService.deleteLanguage(lang.id, { es: dataEs, en: dataEn });
                        setDataEs(updated.es);
                        setDataEn(updated.en);
                      } else {
                        setDataEs((prev) => ({
                          ...prev,
                          languages: (prev.languages || []).filter((_, i) => i !== idx),
                        }));
                        setDataEn((prev) => ({
                          ...prev,
                          languages: (prev.languages || []).filter((_, i) => i !== idx),
                        }));
                      }
                      if (editingLangIndex === idx) setEditingLangIndex(null);
                      closeConfirm();
                    },
                  });
                }}
                columns={[
                  {
                    key: "name",
                    header: "Idioma",
                    render: (lang) => (
                      <span className="font-semibold text-white">{lang.name || "Sin nombre"}</span>
                    ),
                  },
                  {
                    key: "level",
                    header: "Nivel",
                    render: (lang) => (
                      <span className="inline-flex px-2 py-0.5 rounded-md bg-slate-800 border border-slate-700 text-[11px] text-slate-300">
                        {lang.level || "—"}
                      </span>
                    ),
                  },
                  {
                    key: "percentage",
                    header: "Fluidez",
                    render: (lang) => (
                      <div className="flex items-center gap-2 min-w-[120px]">
                        <div className="flex-1 h-1.5 rounded-full bg-slate-800 overflow-hidden">
                          <div
                            className="h-full bg-blue-500 rounded-full"
                            style={{ width: `${Math.min(100, Math.max(0, lang.percentage || 0))}%` }}
                          />
                        </div>
                        <span className="text-[11px] font-mono text-slate-300 w-8 text-right">
                          {lang.percentage || 0}%
                        </span>
                      </div>
                    ),
                  },
                ]}
              />

              {/* Language Edit Modal */}
              {editingLangIndex !== null && currentData.languages?.[editingLangIndex] && (() => {
                const lang = currentData.languages[editingLangIndex];
                const idx = editingLangIndex;
                return (
                  <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
                      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                        <h3 className="font-bold text-white text-sm">Editar Idioma ({activeLang.toUpperCase()})</h3>
                        <div className="flex items-center gap-2">
                          <LanguageTabSelector size="sm" />
                          <button
                            onClick={() => setEditingLangIndex(null)}
                            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 cursor-pointer"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      <div className="space-y-3">
                        <div>
                          <label className="block text-[11px] text-slate-400 mb-1">Idioma</label>
                          <input
                            type="text"
                            value={lang.name}
                            onChange={(e) => {
                              const val = e.target.value;
                              setCurrentData((prev) => {
                                const list = [...prev.languages];
                                list[idx] = { ...list[idx], name: val };
                                return { ...prev, languages: list };
                              });
                            }}
                            className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-[11px] text-slate-400 mb-1">Nivel</label>
                            <input
                              type="text"
                              value={lang.level}
                              placeholder="Ej: B2, Nativo"
                              onChange={(e) => {
                                const val = e.target.value;
                                setCurrentData((prev) => {
                                  const list = [...prev.languages];
                                  list[idx] = { ...list[idx], level: val };
                                  return { ...prev, languages: list };
                                });
                              }}
                              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] text-slate-400 mb-1">Porcentaje (%)</label>
                            <input
                              type="number"
                              min={0}
                              max={100}
                              value={lang.percentage}
                              onChange={(e) => {
                                const val = Number(e.target.value);
                                setCurrentData((prev) => {
                                  const list = [...prev.languages];
                                  list[idx] = { ...list[idx], percentage: val };
                                  return { ...prev, languages: list };
                                });
                              }}
                              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white"
                            />
                          </div>
                        </div>
                      </div>
                      <div className="pt-3 border-t border-slate-800 flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingLangIndex(null)}
                          className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-800 border border-slate-700 cursor-pointer"
                        >
                          Cancelar
                        </button>
                        <button
                          type="button"
                          disabled={saving}
                          onClick={async () => {
                            await handleSaveToFirestore();
                            setEditingLangIndex(null);
                          }}
                          className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer disabled:opacity-50"
                        >
                          <Save className="w-3.5 h-3.5" />
                          <span>{saving ? "Guardando..." : "Guardar Idioma"}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>
          )}

          {/* ========================================================= */}
          {/* TAB 8: JSON AVANZADO */}
          {/* ========================================================= */}
          {activeTab === "json" && (
            <div className="space-y-4">
              <div className="border-b border-slate-800 pb-3 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-amber-400 flex items-center gap-2">
                    <FileCode className="w-5 h-5" />
                    Modo JSON ({activeLang.toUpperCase()})
                  </h2>
                  <p className="text-xs text-slate-400">
                    Edición directa o respaldo completo de los módulos.
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <LanguageTabSelector size="sm" />
                  <button
                    onClick={handleApplyJson}
                    className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-4 py-1.5 rounded-lg text-xs cursor-pointer shadow-sm transition-colors"
                  >
                    Aplicar al Formulario
                  </button>
                </div>
              </div>

              {jsonError && (
                <div className="p-3 bg-red-500/20 border border-red-500/40 text-red-300 rounded-lg text-xs">
                  {jsonError}
                </div>
              )}

              <textarea
                value={jsonText}
                onChange={(e) => setJsonText(e.target.value)}
                spellCheck={false}
                rows={25}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 font-mono text-xs text-emerald-400 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
          )}

          {/* ========================================================= */}
          {/* TAB: CLIENTS */}
          {/* ========================================================= */}
          {activeTab === "clients" && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800 pb-5">
                <div>
                  <h2 className="text-2xl font-semibold tracking-tight text-zinc-50">Clientes</h2>
                  <p className="text-sm text-zinc-400 mt-1">
                    Empresas y clientes mostrados en la franja de logos y disponibles al editar proyectos.
                  </p>
                </div>
                <button
                  onClick={() => {
                    const newClient = portfolioService.createClient();
                    setDataEs((prev) => ({ ...prev, clients: [newClient, ...(prev.clients || [])] }));
                    setDataEn((prev) => ({ ...prev, clients: [newClient, ...(prev.clients || [])] }));
                    setEditingClientIndex(0);
                  }}
                  className="inline-flex h-9 items-center gap-1.5 rounded-md bg-zinc-50 hover:bg-zinc-200 text-zinc-900 px-4 text-xs font-medium transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Nuevo Cliente</span>
                </button>
              </div>

              <AdminDataTable
                items={currentData.clients || []}
                keyExtractor={(client, idx) => String(client.id || idx)}
                emptyMessage="No hay clientes registrados todavía."
                onEdit={(_client, idx) => setEditingClientIndex(idx)}
                onDelete={(client, idx) => {
                  openConfirm({
                    title: "¿Eliminar cliente?",
                    description: "Se eliminará este cliente de la franja de logos.",
                    detail: client.name || "Cliente",
                    variant: "danger",
                    confirmText: "Eliminar",
                    onConfirm: async () => {
                      const updated = portfolioService.deleteClient(client.id, { es: dataEs, en: dataEn });
                      setDataEs(updated.es);
                      setDataEn(updated.en);
                      if (editingClientIndex === idx) setEditingClientIndex(null);
                      closeConfirm();
                      await handleSaveToFirestore(updated.es, updated.en);
                    },
                  });
                }}
                columns={[
                  {
                    key: "client",
                    header: "Cliente",
                    render: (client) => (
                      <div className="flex items-center gap-3.5">
                        <div className="relative w-12 h-10 rounded-md overflow-hidden bg-zinc-900 border border-zinc-800 flex items-center justify-center shrink-0 p-1.5">
                          {client.logo ? (
                            <img
                              src={client.logo}
                              alt=""
                              className="max-w-full max-h-full object-contain"
                            />
                          ) : (
                            <Building2 className="w-4 h-4 text-zinc-600" />
                          )}
                        </div>
                        <span className="font-medium text-sm text-zinc-50">{client.name}</span>
                      </div>
                    ),
                  },
                  {
                    key: "website",
                    header: "Sitio web",
                    render: (client) =>
                      client.website ? (
                        <a
                          href={client.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-zinc-400 hover:text-zinc-100 hover:underline"
                        >
                          {client.website}
                        </a>
                      ) : (
                        <span className="text-xs text-zinc-600">—</span>
                      ),
                  },
                ]}
              />

              {/* Client Edit Modal */}
              {editingClientIndex !== null && currentData.clients?.[editingClientIndex] && (() => {
                const idx = editingClientIndex;
                const client = currentData.clients[idx];
                const updateClient = (field: keyof ClientItem, value: string) => {
                  const apply = (prev: PortfolioData) => {
                    const list = [...(prev.clients || [])];
                    if (list[idx]) list[idx] = { ...list[idx], [field]: value };
                    return { ...prev, clients: list };
                  };
                  setDataEs(apply);
                  setDataEn(apply);
                };
                return (
                  <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-[2px] flex items-center justify-center p-4">
                    <div className="bg-zinc-950 border border-zinc-800 rounded-lg max-w-md w-full p-6 space-y-4 shadow-2xl">
                      <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
                        <h3 className="font-semibold text-zinc-50 text-sm">Editar Cliente</h3>
                        <button
                          onClick={() => setEditingClientIndex(null)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-md text-zinc-400 hover:text-zinc-50 hover:bg-zinc-900 cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="space-y-3.5">
                        <div>
                          <label className="block text-xs font-medium text-zinc-300 mb-1">Nombre</label>
                          <input
                            type="text"
                            value={client.name}
                            onChange={(e) => updateClient("name", e.target.value)}
                            className="w-full h-9 bg-zinc-900 border border-zinc-800 rounded-md px-3 text-xs text-zinc-100"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-medium text-zinc-300 mb-1">Logo</label>
                          <div className="flex items-center gap-2">
                            <input
                              type="file"
                              ref={clientLogoInputRef}
                              accept="image/*"
                              className="hidden"
                              onChange={async (e) => {
                                const file = e.target.files?.[0];
                                if (!file) return;
                                setUploadingImage(true);
                                try {
                                  const url = await storageService.uploadClientLogo(client.id, file);
                                  updateClient("logo", url);
                                } catch (err: any) {
                                  openAlert({
                                    title: "Error al subir logo",
                                    message: err.message || "No se pudo subir el logo.",
                                    variant: "error",
                                  });
                                } finally {
                                  setUploadingImage(false);
                                  e.target.value = "";
                                }
                              }}
                            />
                            <button
                              type="button"
                              disabled={uploadingImage}
                              onClick={() => clientLogoInputRef.current?.click()}
                              className="inline-flex h-9 items-center gap-1.5 rounded-md bg-zinc-50 hover:bg-zinc-200 text-zinc-900 px-3 text-xs font-medium cursor-pointer disabled:opacity-50 shrink-0"
                            >
                              <Upload className="w-3.5 h-3.5" />
                              <span>{uploadingImage ? "Subiendo..." : "Subir"}</span>
                            </button>
                            <input
                              type="text"
                              value={client.logo || ""}
                              onChange={(e) => updateClient("logo", e.target.value)}
                              placeholder="O pega URL del logo..."
                              className="flex-1 min-w-0 h-9 bg-zinc-900 border border-zinc-800 rounded-md px-3 text-xs text-zinc-100"
                            />
                          </div>
                          {client.logo && (
                            <div className="mt-2 h-16 rounded-md border border-zinc-800 bg-zinc-900/60 flex items-center justify-center p-2">
                              <img src={client.logo} alt="" className="max-h-full max-w-full object-contain" />
                            </div>
                          )}
                        </div>

                        <div>
                          <label className="block text-xs font-medium text-zinc-300 mb-1">Sitio web (opcional)</label>
                          <input
                            type="text"
                            value={client.website || ""}
                            onChange={(e) => updateClient("website", e.target.value)}
                            placeholder="https://..."
                            className="w-full h-9 bg-zinc-900 border border-zinc-800 rounded-md px-3 text-xs text-zinc-100"
                          />
                        </div>
                      </div>

                      <div className="pt-3 border-t border-zinc-800 flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingClientIndex(null)}
                          className="inline-flex h-9 items-center rounded-md border border-zinc-800 bg-zinc-950 px-4 text-xs font-medium text-zinc-200 hover:bg-zinc-900 cursor-pointer"
                        >
                          Cancelar
                        </button>
                        <button
                          type="button"
                          disabled={saving}
                          onClick={async () => {
                            await handleSaveToFirestore();
                            setEditingClientIndex(null);
                          }}
                          className="inline-flex h-9 items-center gap-1.5 rounded-md bg-zinc-50 hover:bg-zinc-200 text-zinc-900 px-4 text-xs font-medium cursor-pointer disabled:opacity-50"
                        >
                          <Save className="w-3.5 h-3.5" />
                          <span>{saving ? "Guardando..." : "Guardar Cliente"}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>
          )}

          {/* Contextual footer bar ONLY for single-form tabs (Perfil y Habilidades) */}
          {(activeTab === "personalData" || activeTab === "skills") && (
            <div className="mt-8 pt-4 border-t border-slate-800/80 flex items-center justify-end">
              <button
                type="button"
                onClick={() => handleSaveToFirestore()}
                disabled={saving}
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-5 py-2.5 rounded-xl text-xs font-semibold shadow-md transition-all disabled:opacity-50 cursor-pointer"
              >
                {saving ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Guardando...</span>
                  </>
                ) : (
                  <>
                    <Save className="w-3.5 h-3.5" />
                    <span>
                      {activeTab === "personalData" ? "Guardar Perfil" : "Guardar Habilidades"}
                    </span>
                  </>
                )}
              </button>
            </div>
          )}
        </main>
      </div>

      {/* Quick-Create Client Dialog (opened from Project Modal) */}
      {quickClientModal.isOpen && (
        <div className="fixed inset-0 z-[60] bg-black/80 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="bg-zinc-950 border border-zinc-800 rounded-lg max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <h3 className="font-semibold text-zinc-50 text-sm">Nuevo Cliente</h3>
              <button
                onClick={() => setQuickClientModal((prev) => ({ ...prev, isOpen: false }))}
                className="inline-flex h-8 w-8 items-center justify-center rounded-md text-zinc-400 hover:text-zinc-50 hover:bg-zinc-900 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">Nombre de la empresa / cliente</label>
                <input
                  type="text"
                  autoFocus
                  value={quickClientModal.name}
                  onChange={(e) => setQuickClientModal((prev) => ({ ...prev, name: e.target.value }))}
                  placeholder="Ej: Tecnoglass, Korintio..."
                  className="w-full h-9 bg-zinc-900 border border-zinc-800 rounded-md px-3 text-xs text-zinc-100"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">Logo (opcional)</label>
                <div className="flex gap-2">
                  <input
                    type="file"
                    ref={quickClientLogoInputRef}
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      setUploadingImage(true);
                      try {
                        const tempClient = portfolioService.createClient();
                        const url = await storageService.uploadClientLogo(tempClient.id, file);
                        setQuickClientModal((prev) => ({ ...prev, logo: url }));
                      } catch (err: any) {
                        openAlert({
                          title: "Error al subir logo",
                          message: err.message || "No se pudo subir el logo.",
                          variant: "error",
                        });
                      } finally {
                        setUploadingImage(false);
                        e.target.value = "";
                      }
                    }}
                  />
                  <button
                    type="button"
                    disabled={uploadingImage}
                    onClick={() => quickClientLogoInputRef.current?.click()}
                    className="inline-flex h-9 items-center gap-1.5 rounded-md bg-zinc-50 hover:bg-zinc-200 text-zinc-900 px-3 text-xs font-medium cursor-pointer disabled:opacity-50 shrink-0"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploadingImage ? "Subiendo..." : "Subir"}</span>
                  </button>
                  <input
                    type="text"
                    value={quickClientModal.logo}
                    onChange={(e) => setQuickClientModal((prev) => ({ ...prev, logo: e.target.value }))}
                    placeholder="O pega URL del logo..."
                    className="flex-1 min-w-0 h-9 bg-zinc-900 border border-zinc-800 rounded-md px-3 text-xs text-zinc-100"
                  />
                </div>
                {quickClientModal.logo && (
                  <div className="mt-2 h-14 rounded-md border border-zinc-800 bg-zinc-900/60 flex items-center justify-center p-2">
                    <img src={quickClientModal.logo} alt="" className="max-h-full max-w-full object-contain" />
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">Sitio web (opcional)</label>
                <input
                  type="text"
                  value={quickClientModal.website}
                  onChange={(e) => setQuickClientModal((prev) => ({ ...prev, website: e.target.value }))}
                  placeholder="https://..."
                  className="w-full h-9 bg-zinc-900 border border-zinc-800 rounded-md px-3 text-xs text-zinc-100"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-zinc-800 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setQuickClientModal((prev) => ({ ...prev, isOpen: false }))}
                className="inline-flex h-9 items-center rounded-md border border-zinc-800 bg-zinc-950 px-4 text-xs font-medium text-zinc-200 hover:bg-zinc-900 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={!quickClientModal.name.trim() || saving}
                onClick={async () => {
                  const name = quickClientModal.name.trim();
                  if (!name) return;
                  const newClient = portfolioService.createClient({
                    name,
                    logo: quickClientModal.logo.trim(),
                    website: quickClientModal.website.trim(),
                  });
                  const nextEs = { ...dataEs, clients: [newClient, ...(dataEs.clients || [])] };
                  const nextEn = { ...dataEn, clients: [newClient, ...(dataEn.clients || [])] };
                  setDataEs(nextEs);
                  setDataEn(nextEn);
                  if (editingProjectIndex !== null) {
                    updateProjectField(editingProjectIndex, "company", name);
                  }
                  setQuickClientModal({ isOpen: false, name: "", logo: "", website: "" });
                  await handleSaveToFirestore(nextEs, nextEn);
                }}
                className="inline-flex h-9 items-center gap-1.5 rounded-md bg-zinc-50 hover:bg-zinc-200 text-zinc-900 px-4 text-xs font-medium cursor-pointer disabled:opacity-50"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Crear y asignar</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Dialogos Modales Propios del Administrador (Cero uso del navegador nativo) */}
      <AdminConfirmDialog
        isOpen={confirmModal.isOpen}
        title={confirmModal.title}
        description={confirmModal.description}
        detail={confirmModal.detail}
        confirmText={confirmModal.confirmText}
        cancelText={confirmModal.cancelText}
        variant={confirmModal.variant}
        isLoading={confirmModal.isLoading}
        onConfirm={confirmModal.onConfirm}
        onClose={closeConfirm}
      />

      <AdminAlertDialog
        isOpen={alertModal.isOpen}
        title={alertModal.title}
        message={alertModal.message}
        variant={alertModal.variant}
        buttonText={alertModal.buttonText}
        onClose={closeAlert}
      />
    </div>
  );
}
