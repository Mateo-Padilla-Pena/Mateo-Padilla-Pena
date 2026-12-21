import type {
  PortfolioData,
  Project,
  CertificateItem,
  SharedMediaData,
} from "@/types/portfolio";
import { generateUlid } from "./ulid";

/**
 * Normaliza y extrae todos los recursos multimedia y documentos independientes
 * del idioma (proyectos, certificados, foto de perfil).
 */
export function extractSharedMedia(
  data: Partial<PortfolioData>,
  existingShared?: Partial<SharedMediaData>
): SharedMediaData {
  const result: SharedMediaData = {
    projects: { ...(existingShared?.projects || {}) },
    certificates: { ...(existingShared?.certificates || {}) },
    profilePhoto: existingShared?.profilePhoto || data.personal?.profilePhoto || "",
  };

  if (data.personal?.profilePhoto) {
    result.profilePhoto = data.personal.profilePhoto;
  }

  if (Array.isArray(data.projects)) {
    data.projects.forEach((p) => {
      if (!p || !p.id) return;
      const key = String(p.id);
      const prev = result.projects[key] || { image: "" };

      result.projects[key] = {
        image: p.image || prev.image || "",
        coverImage: p.coverImage || p.image || prev.coverImage || prev.image || "",
        images: Array.isArray(p.images) && p.images.length > 0 ? p.images : prev.images || [],
        demo: p.demo !== undefined && p.demo !== "" ? p.demo : prev.demo || "",
        code: p.code !== undefined && p.code !== "" ? p.code : prev.code || "",
      };
    });
  }

  if (Array.isArray(data.certifications)) {
    data.certifications.forEach((raw) => {
      if (!raw || typeof raw === "string") return;
      const key = String(raw.id || generateUlid());
      const prev = result.certificates[key] || {};

      result.certificates[key] = {
        document: raw.document || prev.document || "",
        image: raw.image || prev.image || "",
        credentialUrl: raw.credentialUrl || prev.credentialUrl || "",
      };
    });
  }

  return result;
}

/**
 * Fusiona los recursos multimedia compartidos en una estructura de datos de portafolio,
 * asegurando que el contenido localizado use los recursos globales sin importar el idioma activo.
 */
export function mergePortfolioWithSharedMedia(
  portfolio: PortfolioData,
  sharedMedia?: Partial<SharedMediaData>
): PortfolioData {
  if (!portfolio || !sharedMedia) return portfolio;

  const updatedPersonal = { ...portfolio.personal };
  if (sharedMedia.profilePhoto) {
    updatedPersonal.profilePhoto = sharedMedia.profilePhoto;
  }

  const updatedProjects: Project[] = (portfolio.projects || []).map((proj) => {
    if (!proj || !proj.id) return proj;
    const media = sharedMedia.projects?.[String(proj.id)];
    if (!media) return proj;

    return {
      ...proj,
      image: media.image || proj.image,
      coverImage: media.coverImage || media.image || proj.coverImage || proj.image,
      images: Array.isArray(media.images) && media.images.length > 0 ? media.images : proj.images || [],
      demo: media.demo !== undefined && media.demo !== "" ? media.demo : proj.demo,
      code: media.code !== undefined && media.code !== "" ? media.code : proj.code,
    };
  });

  const updatedCertifications = (portfolio.certifications || []).map((cert) => {
    if (!cert || typeof cert === "string") return cert;
    const key = String(cert.id);
    const media = sharedMedia.certificates?.[key];
    if (!media) return cert;

    return {
      ...cert,
      document: media.document || cert.document,
      image: media.image || cert.image,
      credentialUrl: media.credentialUrl || cert.credentialUrl,
    } as CertificateItem;
  });

  return {
    ...portfolio,
    personal: updatedPersonal,
    projects: updatedProjects,
    certifications: updatedCertifications,
  };
}

/**
 * Sincroniza bidireccionalmente los recursos multimedia de ES y EN,
 * garantizando que ambos idiomas compartan exactamente las mismas imágenes,
 * galerías, documentos PDF y credenciales sin duplicar esfuerzos.
 */
export function synchronizeBilingualMedia(
  es: PortfolioData,
  en: PortfolioData,
  explicitShared?: Partial<SharedMediaData>
): { es: PortfolioData; en: PortfolioData; shared: SharedMediaData } {
  let combinedShared = extractSharedMedia(en, explicitShared);
  combinedShared = extractSharedMedia(es, combinedShared);

  const unifiedEs = mergePortfolioWithSharedMedia(es, combinedShared);
  const unifiedEn = mergePortfolioWithSharedMedia(en, combinedShared);

  return {
    es: unifiedEs,
    en: unifiedEn,
    shared: combinedShared,
  };
}
