"use client";

import React from "react";
import type { PortfolioData } from "../types/portfolio";
import { useLanguage } from "@/contexts/LanguageContext";

import Navigation from "../components/Navigation";
import Hero from "../components/Hero";
import ClientsStrip from "../components/ClientsStrip";
import About from "../components/About";
import Projects from "../components/Projects";
import Experience from "../components/Experience";
import Certificates from "../components/Certificates";
import Contact from "../components/Contact";
import Footer from "../components/Footer";
import PeekingAvatar from "../components/PeekingAvatar";
import { FloatingCvButton } from "../components/CvDownloadModal";

const Portfolio = () => {
  const { data } = useLanguage();

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors duration-200 relative">
      <Navigation name={data.personal.name} />

      <main>
        <Hero
          name={data.personal.name}
          role={data.personal.role}
          bio={data.personal.bio}
        />

        <ClientsStrip clients={data.clients} />

        <About
          story={data.about?.story || data.personal?.story || data.personal?.bio || ""}
          skills={data.about?.skills || { backend: [], frontend: [], services: [] }}
        />

        <Projects projects={data.projects} />

        <Experience experience={data.experience} />

        <Certificates
          certifications={data.certifications}
          studentName={data.personal.name}
        />

        <Contact personal={data.personal} />
      </main>

      <PeekingAvatar />
      <FloatingCvButton />

      <Footer name={data.personal.name} />
    </div>
  );
};

export default Portfolio;
