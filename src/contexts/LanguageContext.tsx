"use client";

import React, { createContext, useContext, useState, useEffect, useRef } from "react";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import localData from "@/data/portfolio.json";
import { mergePortfolioWithSharedMedia } from "@/services";
import type { PortfolioData } from "@/types/portfolio";

export type Language = "es" | "en";

interface LanguageContextProps {
  language: Language;
  setLanguage: (lang: Language) => void;
  data: PortfolioData;
  getDataForLanguage: (lang: Language) => PortfolioData;
  loading: boolean;
  isLiveFirestore: boolean;
}

const LanguageContext = createContext<LanguageContextProps | undefined>(
  undefined
);

// Fallback loader if offline or on very first cold render
const getLocalFallback = (lang: Language): PortfolioData => {
  const dict = localData as Record<string, any>;
  const base = dict[lang] || dict.es || localData;
  return mergePortfolioWithSharedMedia(base, dict.shared);
};

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [language, setLanguage] = useState<Language>("es");
  const [isLiveFirestore, setIsLiveFirestore] = useState(false);
  const remoteDocRef = useRef<Record<string, any> | null>(null);

  // Initialize data with local fallback consistently on both Server and Client initial render
  // This guarantees identical HTML during SSR and initial hydration, avoiding hydration errors.
  const [data, setData] = useState<PortfolioData>(() => getLocalFallback("es"));

  // Real-time Firestore subscription & client-side cache restoration
  useEffect(() => {
    let savedLang: Language = "es";
    try {
      const stored = localStorage.getItem("portfolio-lang") as Language;
      if (stored === "es" || stored === "en") {
        savedLang = stored;
        setLanguage(stored);
      }
    } catch {}

    // Restore cached remote data on mount after hydration
    try {
      const cachedRemote = localStorage.getItem("portfolio-remote-cache");
      if (cachedRemote) {
        const parsed = JSON.parse(cachedRemote);
        if (parsed) {
          remoteDocRef.current = parsed;
          if (parsed[savedLang]) {
            setData(
              mergePortfolioWithSharedMedia(
                parsed[savedLang],
                parsed.shared || (localData as any).shared
              )
            );
          }
        }
      } else if (savedLang !== "es") {
        setData(getLocalFallback(savedLang));
      }
    } catch {}

    const hasRealFirebase =
      Boolean(process.env.NEXT_PUBLIC_FIREBASE_API_KEY) &&
      process.env.NEXT_PUBLIC_FIREBASE_API_KEY !== "dummy-key-for-build";

    if (!hasRealFirebase) return;

    let unsubscribe: (() => void) | undefined;

    try {
      const contentDocRef = doc(db, "portfolio", "content");
      unsubscribe = onSnapshot(
        contentDocRef,
        (snapshot) => {
          if (snapshot.exists()) {
            const docData = snapshot.data();
            remoteDocRef.current = docData;
            setIsLiveFirestore(true);

            // Persist remote cache in localStorage
            try {
              localStorage.setItem("portfolio-remote-cache", JSON.stringify(docData));
            } catch {}

            const activeLang = (localStorage.getItem("portfolio-lang") as Language) || language;
            if (docData[activeLang]) {
              setData(
                mergePortfolioWithSharedMedia(
                  docData[activeLang],
                  docData.shared || (localData as any).shared
                )
              );
            }
          }
        },
        (error) => {
          console.warn("Live Firestore sync warning:", error.message);
        }
      );
    } catch (e: any) {
      console.warn("Failed to subscribe to Firestore:", e?.message);
    }

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, []);

  const getDataForLanguage = (lang: Language): PortfolioData => {
    if (remoteDocRef.current && remoteDocRef.current[lang]) {
      return mergePortfolioWithSharedMedia(
        remoteDocRef.current[lang],
        remoteDocRef.current.shared || (localData as any).shared
      );
    }
    return getLocalFallback(lang);
  };

  const handleSetLanguage = (lang: Language) => {
    setLanguage(lang);
    try {
      localStorage.setItem("portfolio-lang", lang);
    } catch (e) {}

    setData(getDataForLanguage(lang));
  };

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage: handleSetLanguage,
        data,
        getDataForLanguage,
        loading: false,
        isLiveFirestore,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
};
