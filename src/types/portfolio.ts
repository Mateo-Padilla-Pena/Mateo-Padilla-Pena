export interface PersonalData {
  name: string;
  role: string;
  bio: string;
  story?: string; // Rich text / base64 or markdown narrative
  profilePhoto?: string;
  email: string;
  location: string;
  phone: string;
  linkedin: string;
  github: string;
  available?: boolean;
}

export type Personal = PersonalData;

export interface SkillItem {
  name: string;
  logo: string;
  level?: string;
}

export type Skill = SkillItem;

export interface UnifiedSkills {
  backend: SkillItem[];
  frontend: SkillItem[];
  database: SkillItem[];
  cloud: SkillItem[];
}

export interface About {
  story: string;
  skills: {
    backend: SkillItem[];
    frontend: SkillItem[];
    services: SkillItem[];
  };
}

export interface Project {
  id: string;
  title: string;
  description: string;
  sector?: string;
  ownership?: "own" | "third_party";
  company?: string;
  tech: string[];
  image: string;
  coverImage?: string;
  images?: string[];
  demo: string;
  code: string;
  impact: string;
}

export interface Experience {
  id?: string;
  company: string;
  position: string;
  period: string;
  location: string;
  description: string;
  achievements: string[];
  tech?: string[];
}

export interface Skills {
  backend: (string | SkillItem)[];
  frontend: (string | SkillItem)[];
  database: (string | SkillItem)[];
  cloud: (string | SkillItem)[];
}

export interface CertificateItem {
  id: string;
  name: string;
  institution?: string;
  date?: string;
  image?: string;
  document?: string;
  credentialUrl?: string;
  category?: string;
  description?: string;
}

export interface Course {
  id?: string;
  name: string;
  institution: string;
  date?: string;
}

export interface Language {
  id?: string;
  name: string;
  level: string;
  percentage: number;
}

export interface Reference {
  name: string;
  position: string;
  email: string;
  phone: string;
}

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
  projects: Record<string | number, SharedProjectMedia>;
  certificates: Record<string | number, SharedCertificateMedia>;
  profilePhoto?: string;
}

export interface ClientItem {
  id: string;
  name: string;
  logo?: string;
  website?: string;
}

export interface PortfolioData {
  personal: PersonalData;
  about: About;
  projects: Project[];
  experience: Experience[];
  skills: Skills | UnifiedSkills;
  certifications: (string | CertificateItem)[];
  courses: Course[];
  languages: Language[];
  clients?: ClientItem[];
  references?: Reference[];
}
