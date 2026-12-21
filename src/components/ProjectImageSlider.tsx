"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  X,
  Sparkles,
  Layers,
} from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

interface ProjectImageSliderProps {
  coverImage: string;
  images?: string[];
  title: string;
  sector?: string;
  projectId?: number | string;
  className?: string;
}

export const ProjectImageSlider: React.FC<ProjectImageSliderProps> = ({
  coverImage,
  images = [],
  title,
  sector,
  projectId,
  className = "",
}) => {
  const { language } = useLanguage();
  const isEs = language === "es";

  // Build the list of distinct images, with coverImage always first
  const allImages = React.useMemo(() => {
    const list: string[] = [];
    if (coverImage && coverImage.trim()) {
      list.push(coverImage.trim());
    }
    if (Array.isArray(images)) {
      images.forEach((img) => {
        if (img && typeof img === "string" && img.trim() && !list.includes(img.trim())) {
          list.push(img.trim());
        }
      });
    }
    return list.length > 0 ? list : ["/avatar.jpg"];
  }, [coverImage, images]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);
  const [touchEndX, setTouchEndX] = useState<number | null>(null);

  const total = allImages.length;
  const hasMultiple = total > 1;

  const goToPrev = useCallback((e?: React.MouseEvent) => {
    e?.stopPropagation();
    e?.preventDefault();
    setCurrentIndex((prev) => (prev === 0 ? total - 1 : prev - 1));
  }, [total]);

  const goToNext = useCallback((e?: React.MouseEvent) => {
    e?.stopPropagation();
    e?.preventDefault();
    setCurrentIndex((prev) => (prev === total - 1 ? 0 : prev + 1));
  }, [total]);

  const goToIndex = (index: number, e?: React.MouseEvent) => {
    e?.stopPropagation();
    e?.preventDefault();
    setCurrentIndex(index);
  };

  // Touch swipe handling
  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStartX(e.targetTouches[0].clientX);
    setTouchEndX(null);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    setTouchEndX(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = () => {
    if (!touchStartX || !touchEndX) return;
    const distance = touchStartX - touchEndX;
    const minSwipeDistance = 45;
    if (distance > minSwipeDistance) {
      goToNext();
    } else if (distance < -minSwipeDistance) {
      goToPrev();
    }
    setTouchStartX(null);
    setTouchEndX(null);
  };

  // Keyboard navigation inside lightbox
  useEffect(() => {
    if (!isLightboxOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsLightboxOpen(false);
      if (e.key === "ArrowLeft") goToPrev();
      if (e.key === "ArrowRight") goToNext();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isLightboxOpen, goToPrev, goToNext]);

  return (
    <>
      <div
        className={`relative aspect-video w-full overflow-hidden bg-muted select-none group/slider ${className}`}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        {/* Slides container */}
        <div className="relative w-full h-full overflow-hidden">
          {allImages.map((src, idx) => (
            <div
              key={`${src}-${idx}`}
              className={`absolute inset-0 transition-opacity duration-500 ease-in-out ${
                idx === currentIndex ? "opacity-100 z-10 pointer-events-auto" : "opacity-0 z-0 pointer-events-none"
              }`}
            >
              <img
                src={src}
                alt={`${title} - ${idx === 0 ? "Portada" : `Slide ${idx + 1}`}`}
                loading={idx === 0 ? "eager" : "lazy"}
                decoding="async"
                className="w-full h-full object-cover transition-transform duration-700 group-hover/slider:scale-105"
              />
            </div>
          ))}
        </div>

        {/* Gradient shadow for text readability */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20 pointer-events-none z-20" />

        {/* Sector badge (Top Left) */}
        {sector && (
          <div className="absolute top-3 left-3 z-30 flex items-center px-2.5 py-1 rounded-md bg-card/90 dark:bg-card/85 backdrop-blur-md text-[11px] font-mono font-medium text-foreground border border-border/70 shadow-xs pointer-events-none">
            <span>{sector}</span>
          </div>
        )}

        {/* Top Right: Badges and Lightbox button */}
        <div className="absolute top-3 right-3 z-30 flex items-center gap-1.5">
          {/* Cover indicator badge */}
          {hasMultiple && (
            <span
              className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded-md backdrop-blur-md border shadow-xs transition-colors ${
                currentIndex === 0
                  ? "bg-primary text-primary-foreground border-primary/40"
                  : "bg-black/60 text-white/90 border-white/20"
              }`}
            >
              {currentIndex === 0
                ? isEs ? "Portada" : "Cover"
                : `${currentIndex + 1}/${total}`}
            </span>
          )}

          {projectId && (
            <span className="text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-md bg-card/90 dark:bg-card/85 backdrop-blur-md text-foreground border border-border/70 shadow-sm pointer-events-none" title={`ID: ${projectId}`}>
              #{typeof projectId === "string" && projectId.length > 8 ? projectId.slice(0, 8) : projectId}
            </span>
          )}

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              e.preventDefault();
              setIsLightboxOpen(true);
            }}
            aria-label={isEs ? "Ampliar galería" : "Expand gallery"}
            className="p-1.5 rounded-md bg-black/60 hover:bg-black/85 text-white/90 hover:text-white border border-white/20 backdrop-blur-md transition-all shadow-sm cursor-pointer opacity-80 hover:opacity-100"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Navigation chevrons (Only if multiple images) */}
        {hasMultiple && (
          <>
            <button
              type="button"
              onClick={goToPrev}
              aria-label={isEs ? "Imagen anterior" : "Previous slide"}
              className="absolute left-2.5 top-1/2 -translate-y-1/2 z-30 p-1.5 sm:p-2 rounded-full bg-black/50 hover:bg-black/80 text-white border border-white/20 backdrop-blur-md opacity-0 group-hover/slider:opacity-100 sm:opacity-75 sm:hover:opacity-100 transition-all duration-200 cursor-pointer shadow-md active:scale-95"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={goToNext}
              aria-label={isEs ? "Siguiente imagen" : "Next slide"}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 z-30 p-1.5 sm:p-2 rounded-full bg-black/50 hover:bg-black/80 text-white border border-white/20 backdrop-blur-md opacity-0 group-hover/slider:opacity-100 sm:opacity-75 sm:hover:opacity-100 transition-all duration-200 cursor-pointer shadow-md active:scale-95"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </>
        )}

        {/* Bottom Pagination indicators (Dots & Thumb previews) */}
        {hasMultiple && (
          <div className="absolute bottom-2.5 left-0 right-0 z-30 flex items-center justify-center gap-1.5 px-4 pointer-events-auto">
            <div className="flex items-center gap-1.5 px-2 py-1 rounded-full bg-black/50 backdrop-blur-md border border-white/15">
              {allImages.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={(e) => goToIndex(idx, e)}
                  aria-label={`Slide ${idx + 1}`}
                  className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                    idx === currentIndex
                      ? "w-5 bg-primary shadow-xs"
                      : "w-1.5 bg-white/50 hover:bg-white/80"
                  }`}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Fullscreen Lightbox Modal */}
      {isLightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/95 backdrop-blur-xl flex flex-col justify-between p-4 sm:p-6 animate-fade-in"
          onClick={() => setIsLightboxOpen(false)}
        >
          {/* Top Bar */}
          <div
            className="flex items-center justify-between gap-4 max-w-6xl w-full mx-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-primary/20 border border-primary/30 flex items-center justify-center text-primary">
                <Layers className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-white text-sm sm:text-base font-semibold leading-tight">
                  {title}
                </h3>
                <p className="text-white/60 text-xs font-mono">
                  {currentIndex === 0
                    ? isEs ? "Portada principal" : "Main cover"
                    : `${isEs ? "Captura" : "Screenshot"} ${currentIndex + 1} ${isEs ? "de" : "of"} ${total}`}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-mono text-white/70 bg-white/10 px-2.5 py-1 rounded-md border border-white/10">
                {currentIndex + 1} / {total}
              </span>
              <button
                type="button"
                onClick={() => setIsLightboxOpen(false)}
                className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
                aria-label={isEs ? "Cerrar visor" : "Close viewer"}
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Main Slide in Lightbox */}
          <div
            className="relative flex-1 flex items-center justify-center my-4 max-w-6xl w-full mx-auto overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {hasMultiple && (
              <button
                type="button"
                onClick={goToPrev}
                className="absolute left-2 sm:left-4 z-40 p-3 rounded-full bg-black/70 hover:bg-black text-white border border-white/20 backdrop-blur-md transition-transform active:scale-90 cursor-pointer shadow-xl"
                aria-label={isEs ? "Anterior" : "Previous"}
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
            )}

            <div className="relative max-h-[75vh] w-auto max-w-full flex items-center justify-center rounded-xl overflow-hidden shadow-2xl border border-white/10">
              <img
                src={allImages[currentIndex]}
                alt={`${title} - slide ${currentIndex + 1}`}
                className="max-h-[75vh] w-auto max-w-full object-contain rounded-xl"
              />
            </div>

            {hasMultiple && (
              <button
                type="button"
                onClick={goToNext}
                className="absolute right-2 sm:right-4 z-40 p-3 rounded-full bg-black/70 hover:bg-black text-white border border-white/20 backdrop-blur-md transition-transform active:scale-90 cursor-pointer shadow-xl"
                aria-label={isEs ? "Siguiente" : "Next"}
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            )}
          </div>

          {/* Bottom Thumbnails Strip */}
          {hasMultiple && (
            <div
              className="max-w-3xl w-full mx-auto flex items-center justify-center gap-2 overflow-x-auto py-2 px-4"
              onClick={(e) => e.stopPropagation()}
            >
              {allImages.map((src, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setCurrentIndex(idx)}
                  className={`relative w-16 h-11 rounded-lg overflow-hidden border-2 transition-all shrink-0 cursor-pointer ${
                    idx === currentIndex
                      ? "border-primary scale-105 shadow-md shadow-primary/30"
                      : "border-white/20 opacity-50 hover:opacity-90"
                  }`}
                >
                  <img
                    src={src}
                    alt={`Thumbnail ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                  {idx === 0 && (
                    <span className="absolute bottom-0 inset-x-0 bg-primary/90 text-[8px] font-mono text-white text-center py-0.5">
                      {isEs ? "Portada" : "Cover"}
                    </span>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </>
  );
};

export default ProjectImageSlider;

