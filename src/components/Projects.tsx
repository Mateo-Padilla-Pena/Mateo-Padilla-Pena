"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  ExternalLink,
  Github,
  FolderGit2,
  CheckCircle2,
  ArrowRight,
  Layers,
  ChevronUp,
  ChevronDown,
  Pause,
  Play,
  Building2,
  Sparkles,
} from "lucide-react";
import type { Project } from "../types/portfolio";
import ScrollAnimation from "./ScrollAnimation";
import { useLanguage } from "@/contexts/LanguageContext";
import ProjectImageSlider from "./ProjectImageSlider";

interface ProjectsProps {
  projects: Project[];
}

const AUTO_ROTATE_MS = 6000;

const Projects: React.FC<ProjectsProps> = ({ projects }) => {
  const { language } = useLanguage();
  const isEs = language === "es";
  const prefersReducedMotion = useReducedMotion();

  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(1); // 1 = down/next, -1 = up/prev
  const [isHovered, setIsHovered] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const total = projects.length;
  const safeIndex = total > 0 ? activeIndex % total : 0;
  const activeProject = projects[safeIndex];

  const goTo = useCallback(
    (nextIndex: number) => {
      if (total <= 1) return;
      const wrapped = (nextIndex + total) % total;
      setDirection(nextIndex >= activeIndex ? 1 : -1);
      setActiveIndex(wrapped);
    },
    [activeIndex, total]
  );

  const handleNext = useCallback(() => {
    if (total <= 1) return;
    setDirection(1);
    setActiveIndex((prev) => (prev + 1) % total);
  }, [total]);

  const handlePrev = useCallback(() => {
    if (total <= 1) return;
    setDirection(-1);
    setActiveIndex((prev) => (prev - 1 + total) % total);
  }, [total]);

  useEffect(() => {
    if (prefersReducedMotion || isHovered || isPaused || total <= 1) return;
    const timer = setInterval(handleNext, AUTO_ROTATE_MS);
    return () => clearInterval(timer);
  }, [prefersReducedMotion, isHovered, isPaused, total, handleNext]);

  if (!activeProject) return null;

  const slideVariants = {
    enter: (dir: number) => ({
      y: prefersReducedMotion ? 0 : dir > 0 ? 48 : -48,
      opacity: 0,
      scale: prefersReducedMotion ? 1 : 0.98,
    }),
    center: {
      y: 0,
      opacity: 1,
      scale: 1,
    },
    exit: (dir: number) => ({
      y: prefersReducedMotion ? 0 : dir > 0 ? -48 : 48,
      opacity: 0,
      scale: prefersReducedMotion ? 1 : 0.98,
    }),
  };

  return (
    <section id="projects" className="py-24 px-6 border-t border-border/60 relative">
      <div className="max-w-6xl mx-auto">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row items-center md:items-end justify-between gap-6 mb-12">
          <ScrollAnimation direction="down" delay={0.1} className="text-center md:text-left flex-1 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-medium bg-primary/10 border border-primary/20 text-primary mb-3">
              <FolderGit2 className="w-3 h-3" />
              <span>{isEs ? "Trabajo Destacado" : "Featured Work"}</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-foreground">
              {isEs ? "Proyectos" : "Featured"}{" "}
              <span className="bg-gradient-to-r from-primary via-sky-500 to-blue-600 bg-clip-text text-transparent">
                {isEs ? "Principales" : "Projects"}
              </span>
            </h2>
            <p className="mt-3 text-muted-foreground text-sm sm:text-base leading-relaxed">
              {isEs
                ? "Sistemas reales desarrollados para resolver problemáticas de negocio con arquitecturas escalables y alto impacto."
                : "Production systems architected to solve real business challenges with high performance and scalability."}
            </p>
          </ScrollAnimation>

          {/* Vertical Controls */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-muted-foreground mr-1">
              {String(safeIndex + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
            </span>
            <button
              type="button"
              onClick={() => setIsPaused((p) => !p)}
              title={isPaused ? (isEs ? "Reanudar rotación" : "Resume rotation") : isEs ? "Pausar rotación" : "Pause rotation"}
              className="w-9 h-9 rounded-full border border-border bg-card hover:border-primary/50 hover:text-primary flex items-center justify-center transition-colors cursor-pointer"
            >
              {isPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
            </button>
            <button
              type="button"
              onClick={handlePrev}
              aria-label={isEs ? "Proyecto anterior" : "Previous project"}
              className="w-9 h-9 rounded-full border border-border bg-card hover:border-primary/50 hover:text-primary flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronUp className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label={isEs ? "Siguiente proyecto" : "Next project"}
              className="w-9 h-9 rounded-full border border-border bg-card hover:border-primary/50 hover:text-primary flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronDown className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Vertical Rotating Showcase */}
        <div
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          className="grid lg:grid-cols-12 gap-6 lg:h-[520px]"
        >
          {/* Active Project Vertical Deck (8 cols) */}
          <div className="lg:col-span-8 lg:h-full relative overflow-hidden rounded-2xl border border-border bg-card/80 backdrop-blur-sm shadow-sm flex flex-col">
            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={activeProject.id || safeIndex}
                custom={direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                className="flex flex-col h-full"
              >
                <div className="h-44 sm:h-48 shrink-0 overflow-hidden border-b border-border/60">
                  <ProjectImageSlider
                    coverImage={activeProject.coverImage || activeProject.image}
                    images={activeProject.images}
                    title={activeProject.title}
                    sector={activeProject.sector}
                    projectId={activeProject.id}
                    className="h-full"
                  />
                </div>

                <div className="p-5 flex flex-col flex-1 min-h-0">
                  {/* Ownership / Company Badge */}
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    {activeProject.ownership === "third_party" ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                        <Building2 className="w-3 h-3" />
                        <span>
                          {activeProject.company || (isEs ? "Cliente / Terceros" : "Client Project")}
                        </span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                        <Sparkles className="w-3 h-3" />
                        <span>
                          {isEs ? "Software propio" : "Own Software"}
                          {activeProject.company ? ` · ${activeProject.company}` : ""}
                        </span>
                      </span>
                    )}
                  </div>

                  <h3 className="text-lg sm:text-xl font-bold text-foreground mb-2 tracking-tight line-clamp-1">
                    {activeProject.title}
                  </h3>

                  <p className="text-muted-foreground text-xs sm:text-sm leading-relaxed mb-4 flex-1 overflow-y-auto pr-1">
                    {activeProject.description}
                  </p>

                  <div className="mt-auto space-y-2.5">
                    {activeProject.impact && (
                      <div className="rounded-xl bg-primary/5 border border-primary/15 px-3 py-2 flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-primary shrink-0 mt-0.5" />
                        <p className="text-xs font-medium text-foreground leading-snug line-clamp-2">
                          {activeProject.impact}
                        </p>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-border/60">
                      <div className="flex flex-wrap gap-1.5">
                        {activeProject.tech.slice(0, 6).map((t, idx) => (
                          <span
                            key={idx}
                            className="px-2 py-0.5 rounded-md text-[11px] font-mono bg-secondary text-secondary-foreground border border-border/60"
                          >
                            {t}
                          </span>
                        ))}
                      </div>

                      {activeProject.demo && activeProject.demo !== "#" && (
                        <a
                          href={activeProject.demo}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline transition-colors shrink-0"
                        >
                          <span>{isEs ? "Ver proyecto" : "Live Demo"}</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Vertical Selector Rail (4 cols, matched exact height) */}
          <div className="lg:col-span-4 lg:h-full max-h-[340px] lg:max-h-none flex flex-col rounded-2xl border border-border bg-card/60 backdrop-blur-sm p-3 overflow-y-auto space-y-1.5">
            {projects.map((proj, idx) => {
              const isActive = idx === safeIndex;
              return (
                <button
                  key={proj.id || idx}
                  type="button"
                  onClick={() => goTo(idx)}
                  className={`w-full shrink-0 text-left px-3 py-2.5 rounded-xl border transition-all cursor-pointer relative overflow-hidden ${
                    isActive
                      ? "bg-primary/10 border-primary/40 shadow-xs"
                      : "bg-transparent border-transparent hover:bg-muted/60 hover:border-border/60"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span
                      className={`text-xs font-semibold line-clamp-1 ${
                        isActive ? "text-primary" : "text-foreground"
                      }`}
                    >
                      {proj.title}
                    </span>
                    <span className="text-[10px] font-mono text-muted-foreground shrink-0">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <p className="text-[11px] text-muted-foreground line-clamp-1 mt-0.5">
                    {proj.ownership === "third_party" && proj.company
                      ? proj.company
                      : proj.sector || (isEs ? "Software propio" : "Own Software")}
                  </p>
                  {mounted && isActive && !isHovered && !isPaused && !prefersReducedMotion && (
                    <motion.div
                      key={`progress-${safeIndex}`}
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: AUTO_ROTATE_MS / 1000, ease: "linear" }}
                      style={{ transformOrigin: "left" }}
                      className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* View all projects CTA */}
        <ScrollAnimation direction="up" delay={0.2} className="mt-12 text-center">
          <Link
            href="/projects"
            className="group inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-primary text-primary-foreground hover:bg-primary/90 font-semibold text-sm shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 hover:-translate-y-0.5 transition-all"
          >
            <Layers className="w-4 h-4" />
            <span>
              {isEs
                ? `Explorar todos los proyectos (${projects.length})`
                : `Explore all projects (${projects.length})`}
            </span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </ScrollAnimation>
      </div>
    </section>
  );
};

export default Projects;
