import { db } from "../../config/firebase";
import { SharedMediaData } from "../../utils/mediaSync";

export interface PortfolioDocument {
  es: Record<string, any>;
  en: Record<string, any>;
  shared?: SharedMediaData;
  updatedAt?: string;
}

const COLLECTION = "portfolio";

export const portfolioModel = {
  async getContent(): Promise<PortfolioDocument | null> {
    const snap = await db.collection(COLLECTION).doc("content").get();
    if (!snap.exists) return null;
    return snap.data() as PortfolioDocument;
  },

  async saveAll(payload: PortfolioDocument): Promise<PortfolioDocument> {
    const updatedAt = new Date().toISOString();
    const docToSave: PortfolioDocument = {
      es: payload.es,
      en: payload.en,
      shared: payload.shared,
      updatedAt,
    };

    const batch = db.batch();

    batch.set(db.collection(COLLECTION).doc("content"), docToSave);

    if (payload.shared) {
      batch.set(db.collection(COLLECTION).doc("media"), {
        ...payload.shared,
        updatedAt,
      });
    }

    const modularDocs: Record<string, { es: unknown; en: unknown }> = {
      personalData: { es: payload.es.personal || {}, en: payload.en.personal || {} },
      projects: { es: payload.es.projects || [], en: payload.en.projects || [] },
      experience: { es: payload.es.experience || [], en: payload.en.experience || [] },
      skills: { es: payload.es.skills || {}, en: payload.en.skills || {} },
      certificates: { es: payload.es.certifications || [], en: payload.en.certifications || [] },
      courses: { es: payload.es.courses || [], en: payload.en.courses || [] },
      languages: { es: payload.es.languages || [], en: payload.en.languages || [] },
    };

    for (const [docId, value] of Object.entries(modularDocs)) {
      batch.set(db.collection(COLLECTION).doc(docId), {
        ...value,
        updatedAt,
      });
    }

    await batch.commit();
    return docToSave;
  },
};
