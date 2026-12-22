import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import localPortfolioData from "@/data/portfolio.json";
import {
  PortfolioData,
  PersonalData,
  Project,
  Experience,
  Skills,
  CertificateItem,
  Course,
  Language,
  ClientItem,
  SharedMediaData,
} from "@/types/portfolio";
import { synchronizeBilingualMedia } from "./mediaSync.service";
import { generateUlid } from "./ulid";

export interface BilingualPortfolioContent {
  es: PortfolioData;
  en: PortfolioData;
  shared?: SharedMediaData;
  updatedAt?: string;
}

export type PortfolioModuleName =
  | "projects"
  | "personalData"
  | "experience"
  | "skills"
  | "certificates"
  | "courses"
  | "languages";

export class PortfolioService {
  private readonly collectionName = "portfolio";

  private getDocRef(docId: string = "content") {
    return doc(db, this.collectionName, docId);
  }

  /**
   * Obtiene los datos locales por defecto desde data/portfolio.json con medios unificados y ULIDs
   */
  getDefaultContent(): BilingualPortfolioContent {
    const rawShared = (localPortfolioData as any).shared as SharedMediaData | undefined;
    const synchronized = synchronizeBilingualMedia(
      localPortfolioData.es as unknown as PortfolioData,
      localPortfolioData.en as unknown as PortfolioData,
      rawShared
    );
    return {
      es: synchronized.es,
      en: synchronized.en,
      shared: synchronized.shared,
    };
  }

  /**
   * Consulta el contenido bilingüe desde Firestore. Si no existe documento remoto, hay timeout o no hay conexión, retorna null de forma segura.
   */
  async getRemoteContent(): Promise<BilingualPortfolioContent | null> {
    try {
      const fetchPromise = getDoc(this.getDocRef("content"));
      const timeoutPromise = new Promise<null>((resolve) =>
        setTimeout(() => resolve(null), 4000)
      );

      const docSnap = await Promise.race([fetchPromise, timeoutPromise]);
      if (docSnap && "exists" in docSnap && docSnap.exists()) {
        const data = docSnap.data();
        const sharedMedia = data.shared || (localPortfolioData as any).shared;
        const merged = synchronizeBilingualMedia(
          data.es as PortfolioData,
          data.en as PortfolioData,
          sharedMedia
        );
        return {
          es: merged.es,
          en: merged.en,
          shared: merged.shared,
          updatedAt: data.updatedAt,
        };
      }
      return null;
    } catch (err: any) {
      console.warn("Aviso al consultar contenido remoto en Firestore:", err.message);
      return null;
    }
  }

  private getApiBaseUrl(): string {
    return (process.env.NEXT_PUBLIC_API_URL || "/api").replace(/\/$/, "");
  }

  private async requestApi<T>(path: string, options: RequestInit = {}): Promise<T> {
    const user = auth.currentUser;
    if (!user) {
      throw new Error("UNAUTHORIZED: Authentication required");
    }

    const token = await user.getIdToken();
    const response = await fetch(`${this.getApiBaseUrl()}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        ...(options.headers || {}),
      },
    });

    const body = await response.json().catch(() => ({}));
    if (!response.ok) {
      const errCode = body?.error?.code || "API_ERROR";
      const errMsg = body?.error?.message || `HTTP ${response.status}`;
      throw new Error(`${errCode}: ${errMsg}`);
    }

    return body as T;
  }

  /**
   * Persiste el contenido completo a través de la Cloud Function (PUT /api/portfolio)
   * usando el token JWT de Firebase Auth.
   */
  async saveContent(content: {
    es: PortfolioData;
    en: PortfolioData;
    shared?: SharedMediaData;
  }): Promise<void> {
    const synchronized = synchronizeBilingualMedia(content.es, content.en, content.shared);
    await this.requestApi("/portfolio", {
      method: "PUT",
      body: JSON.stringify({
        es: synchronized.es,
        en: synchronized.en,
        shared: synchronized.shared,
      }),
    });
  }

  /**
   * Migración completa a Firestore a través de la Cloud Function (POST /api/portfolio/migrate).
   */
  async migrateToFirestore(): Promise<BilingualPortfolioContent> {
    const defaults = this.getDefaultContent();
    await this.requestApi("/portfolio/migrate", {
      method: "POST",
      body: JSON.stringify({
        es: defaults.es,
        en: defaults.en,
        shared: defaults.shared,
      }),
    });
    return defaults;
  }

  // ===========================================================================
  // BACKEND FACTORY & ENTITY CREATION (ULID STANDARDS)
  // ===========================================================================

  /**
   * Crea un nuevo proyecto asignando un ULID canónico generado por el backend
   * y una estructura bilingüe consistente.
   */
  createProject(initial?: {
    es?: Partial<Project>;
    en?: Partial<Project>;
  }): { es: Project; en: Project } {
    const id = generateUlid();
    const esProject: Project = {
      id,
      title: initial?.es?.title || "Nuevo Proyecto",
      sector: initial?.es?.sector || "Tecnología & SaaS",
      ownership: initial?.es?.ownership || "own",
      company: initial?.es?.company || "",
      description: initial?.es?.description || "Descripción detallada del proyecto y retos técnicos resueltos...",
      impact: initial?.es?.impact || "Métrica cuantificable o impacto en negocio",
      tech: initial?.es?.tech || ["TypeScript", "React", "Next.js"],
      image: initial?.es?.image || "",
      coverImage: initial?.es?.coverImage || "",
      images: initial?.es?.images || [],
      demo: initial?.es?.demo || "#",
      code: initial?.es?.code || "https://github.com/Mateo-Padilla-Pena",
    };
    const enProject: Project = {
      id,
      title: initial?.en?.title || "New Project",
      sector: initial?.en?.sector || "Tech & SaaS",
      ownership: initial?.en?.ownership || "own",
      company: initial?.en?.company || "",
      description: initial?.en?.description || "Detailed description of architectural implementation and business solutions...",
      impact: initial?.en?.impact || "Measurable performance or business outcome",
      tech: initial?.en?.tech || ["TypeScript", "React", "Next.js"],
      image: initial?.en?.image || "",
      coverImage: initial?.en?.coverImage || "",
      images: initial?.en?.images || [],
      demo: initial?.en?.demo || "#",
      code: initial?.en?.code || "https://github.com/Mateo-Padilla-Pena",
    };
    return { es: esProject, en: enProject };
  }

  /**
   * Elimina un proyecto por ULID de ambos idiomas.
   */
  deleteProject(
    projectId: string,
    current: { es: PortfolioData; en: PortfolioData }
  ): { es: PortfolioData; en: PortfolioData } {
    return {
      es: {
        ...current.es,
        projects: (current.es.projects || []).filter((p) => p.id !== projectId),
      },
      en: {
        ...current.en,
        projects: (current.en.projects || []).filter((p) => p.id !== projectId),
      },
    };
  }

  /**
   * Reordena un proyecto en ambos idiomas.
   */
  moveProject(
    index: number,
    direction: "up" | "down",
    current: { es: PortfolioData; en: PortfolioData }
  ): { es: PortfolioData; en: PortfolioData } {
    const moveInList = (list: Project[]) => {
      const cloned = [...(list || [])];
      const targetIndex = direction === "up" ? index - 1 : index + 1;
      if (targetIndex < 0 || targetIndex >= cloned.length) return cloned;
      const temp = cloned[index];
      cloned[index] = cloned[targetIndex];
      cloned[targetIndex] = temp;
      return cloned;
    };
    return {
      es: { ...current.es, projects: moveInList(current.es.projects) },
      en: { ...current.en, projects: moveInList(current.en.projects) },
    };
  }

  /**
   * Crea una nueva experiencia laboral asignando un ULID canónico generado por el backend.
   */
  createExperience(initial?: {
    es?: Partial<Experience>;
    en?: Partial<Experience>;
  }): { es: Experience; en: Experience } {
    const id = generateUlid();
    const esExp: Experience = {
      id,
      company: initial?.es?.company || "Nueva Empresa",
      position: initial?.es?.position || "Full Stack Developer",
      period: initial?.es?.period || "2024 – Actualidad",
      location: initial?.es?.location || "Medellín, Colombia (Remoto)",
      description: initial?.es?.description || "Liderazgo técnico en desarrollo de soluciones escalables...",
      achievements: initial?.es?.achievements || [
        "Optimización de rendimiento en un 35% en consultas y backend",
        "Implementación de arquitectura basada en componentes reactivos y tipado estricto",
      ],
      tech: initial?.es?.tech || [],
    };
    const enExp: Experience = {
      id,
      company: initial?.en?.company || "New Company",
      position: initial?.en?.position || "Full Stack Developer",
      period: initial?.en?.period || "2024 – Present",
      location: initial?.en?.location || "Medellín, Colombia (Remote)",
      description: initial?.en?.description || "Technical leadership in architecting and delivering scalable solutions...",
      achievements: initial?.en?.achievements || [
        "35% query and backend performance optimization across microservices",
        "Reactive component architecture with strict TypeScript static typing",
      ],
      tech: initial?.en?.tech || [],
    };
    return { es: esExp, en: enExp };
  }

  /**
   * Elimina una experiencia laboral por ID de ambos idiomas.
   */
  deleteExperience(
    expId: string,
    current: { es: PortfolioData; en: PortfolioData }
  ): { es: PortfolioData; en: PortfolioData } {
    return {
      es: {
        ...current.es,
        experience: (current.es.experience || []).filter((e) => e.id !== expId),
      },
      en: {
        ...current.en,
        experience: (current.en.experience || []).filter((e) => e.id !== expId),
      },
    };
  }

  /**
   * Crea una nueva certificación oficial asignando un ULID canónico generado por el backend.
   */
  createCertificate(initial?: {
    es?: Partial<CertificateItem>;
    en?: Partial<CertificateItem>;
  }): { es: CertificateItem; en: CertificateItem } {
    const id = generateUlid();
    const esCert: CertificateItem = {
      id,
      name: initial?.es?.name || "Nueva Certificación",
      institution: initial?.es?.institution || "Plataforma / Institución",
      date: initial?.es?.date || new Date().getFullYear().toString(),
      category: initial?.es?.category || "Desarrollo",
      description: initial?.es?.description || "Descripción de habilidades evaluadas y certificadas.",
      document: initial?.es?.document || "",
      image: initial?.es?.image || "",
      credentialUrl: initial?.es?.credentialUrl || "",
    };
    const enCert: CertificateItem = {
      id,
      name: initial?.en?.name || "New Certification",
      institution: initial?.en?.institution || "Platform / Issuer",
      date: initial?.en?.date || new Date().getFullYear().toString(),
      category: initial?.en?.category || "Development",
      description: initial?.en?.description || "Description of evaluated and certified competencies.",
      document: initial?.en?.document || "",
      image: initial?.en?.image || "",
      credentialUrl: initial?.en?.credentialUrl || "",
    };
    return { es: esCert, en: enCert };
  }

  /**
   * Elimina un certificado por ID de ambos idiomas.
   */
  deleteCertificate(
    certId: string,
    current: { es: PortfolioData; en: PortfolioData }
  ): { es: PortfolioData; en: PortfolioData } {
    return {
      es: {
        ...current.es,
        certifications: (current.es.certifications || []).filter(
          (c) => (typeof c === "object" ? c.id !== certId : true)
        ),
      },
      en: {
        ...current.en,
        certifications: (current.en.certifications || []).filter(
          (c) => (typeof c === "object" ? c.id !== certId : true)
        ),
      },
    };
  }

  /**
   * Crea un nuevo curso asignando un ULID canónico generado por el backend.
   */
  createCourse(initial?: {
    es?: Partial<Course>;
    en?: Partial<Course>;
  }): { es: Course; en: Course } {
    const id = generateUlid();
    const esCourse: Course = {
      id,
      name: initial?.es?.name || "Nuevo Curso",
      institution: initial?.es?.institution || "Institución",
      date: initial?.es?.date || "",
    };
    const enCourse: Course = {
      id,
      name: initial?.en?.name || "New Course",
      institution: initial?.en?.institution || "Institution",
      date: initial?.en?.date || "",
    };
    return { es: esCourse, en: enCourse };
  }

  /**
   * Elimina un curso por ID de ambos idiomas.
   */
  deleteCourse(
    courseId: string,
    current: { es: PortfolioData; en: PortfolioData }
  ): { es: PortfolioData; en: PortfolioData } {
    return {
      es: {
        ...current.es,
        courses: (current.es.courses || []).filter((c) => c.id !== courseId),
      },
      en: {
        ...current.en,
        courses: (current.en.courses || []).filter((c) => c.id !== courseId),
      },
    };
  }

  /**
   * Crea un nuevo idioma asignando un ULID canónico generado por el backend.
   */
  createLanguage(initial?: {
    es?: Partial<Language>;
    en?: Partial<Language>;
  }): { es: Language; en: Language } {
    const id = generateUlid();
    const esLang: Language = {
      id,
      name: initial?.es?.name || "Nuevo Idioma",
      level: initial?.es?.level || "Intermedio",
      percentage: initial?.es?.percentage || 60,
    };
    const enLang: Language = {
      id,
      name: initial?.en?.name || "New Language",
      level: initial?.en?.level || "Intermediate",
      percentage: initial?.en?.percentage || 60,
    };
    return { es: esLang, en: enLang };
  }

  /**
   * Elimina un idioma por ID de ambos idiomas.
   */
  deleteLanguage(
    langId: string,
    current: { es: PortfolioData; en: PortfolioData }
  ): { es: PortfolioData; en: PortfolioData } {
    return {
      es: {
        ...current.es,
        languages: (current.es.languages || []).filter((l) => l.id !== langId),
      },
      en: {
        ...current.en,
        languages: (current.en.languages || []).filter((l) => l.id !== langId),
      },
    };
  }

  createClient(initial?: Partial<ClientItem>): ClientItem {
    return {
      id: generateUlid(),
      name: initial?.name || "Nuevo Cliente",
      logo: initial?.logo || "",
      website: initial?.website || "",
    };
  }

  deleteClient(
    clientId: string,
    current: { es: PortfolioData; en: PortfolioData }
  ): { es: PortfolioData; en: PortfolioData } {
    return {
      es: {
        ...current.es,
        clients: (current.es.clients || []).filter((c) => c.id !== clientId),
      },
      en: {
        ...current.en,
        clients: (current.en.clients || []).filter((c) => c.id !== clientId),
      },
    };
  }
}

export const portfolioService = new PortfolioService();
