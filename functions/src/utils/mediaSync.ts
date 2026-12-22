import { generateUlid } from "./ulid";

export interface SharedProjectMedia {
  image: string;
  coverImage?: string;
  images?: string[];
  demo?: string;
  code?: string;
}

export interface SharedCertificateMedia {
  document?: string;
  image?: string;
  credentialUrl?: string;
}

export interface SharedMediaData {
  profilePhoto?: string;
  projects: Record<string, SharedProjectMedia>;
  certificates: Record<string, SharedCertificateMedia>;
}

export function extractSharedMedia(
  data: Record<string, any>,
  existingShared?: Partial<SharedMediaData>
): SharedMediaData {
  const result: SharedMediaData = {
    projects: { ...(existingShared?.projects || {}) },
    certificates: { ...(existingShared?.certificates || {}) },
    profilePhoto: existingShared?.profilePhoto || data?.personal?.profilePhoto || "",
  };

  if (data?.personal?.profilePhoto) {
    result.profilePhoto = data.personal.profilePhoto;
  }

  if (Array.isArray(data?.projects)) {
    data.projects.forEach((p: any) => {
      if (!p || p.id === undefined || p.id === null) return;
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

  if (Array.isArray(data?.certifications)) {
    data.certifications.forEach((raw: any) => {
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

export function mergePortfolioWithSharedMedia(
  data: Record<string, any>,
  shared?: Partial<SharedMediaData>
): Record<string, any> {
  if (!shared) return data;

  const merged: Record<string, any> = {
    ...data,
    personal: {
      ...(data.personal || {}),
      profilePhoto: shared.profilePhoto || data.personal?.profilePhoto || "",
    },
  };

  if (Array.isArray(data.projects)) {
    merged.projects = data.projects.map((p: any) => {
      const key = String(p.id);
      const sm = shared.projects?.[key];
      if (!sm) return p;

      const cover = sm.coverImage || sm.image || p.coverImage || p.image || "";
      const gallery =
        Array.isArray(sm.images) && sm.images.length > 0 ? sm.images : p.images || [];

      return {
        ...p,
        image: sm.image || cover,
        coverImage: cover,
        images: gallery,
        demo: sm.demo !== undefined && sm.demo !== "" ? sm.demo : p.demo,
        code: sm.code !== undefined && sm.code !== "" ? sm.code : p.code,
      };
    });
  }

  if (Array.isArray(data.certifications)) {
    merged.certifications = data.certifications.map((raw: any) => {
      if (typeof raw === "string") return raw;
      const key = String(raw.id || "");
      const sm = shared.certificates?.[key];
      if (!sm) return raw;

      return {
        ...raw,
        document: sm.document || raw.document || "",
        image: sm.image || raw.image || "",
        credentialUrl: sm.credentialUrl || raw.credentialUrl || "",
      };
    });
  }

  return merged;
}

export function synchronizeBilingualMedia(
  es: Record<string, any>,
  en: Record<string, any>,
  existingShared?: Partial<SharedMediaData>
): { es: Record<string, any>; en: Record<string, any>; shared: SharedMediaData } {
  const sharedFromEn = extractSharedMedia(en, existingShared);
  const shared = extractSharedMedia(es, sharedFromEn);

  return {
    es: mergePortfolioWithSharedMedia(es, shared),
    en: mergePortfolioWithSharedMedia(en, shared),
    shared,
  };
}
