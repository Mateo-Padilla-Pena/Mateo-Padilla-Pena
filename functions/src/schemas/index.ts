import Joi from "joi";

const ulidPattern = /^[0123456789ABCDEFGHJKMNPQRSTVWXYZ]{26}$/i;

export const ulidSchema = Joi.string().pattern(ulidPattern);

export const personalDataSchema = Joi.object({
  name: Joi.string().min(2).required(),
  role: Joi.string().min(2).required(),
  bio: Joi.string().allow("").optional(),
  story: Joi.string().allow("").optional(),
  email: Joi.string().email().required(),
  phone: Joi.string().allow("").optional(),
  location: Joi.string().allow("").optional(),
  profilePhoto: Joi.string().allow("").optional(),
  social: Joi.object({
    github: Joi.string().allow("").optional(),
    linkedin: Joi.string().allow("").optional(),
  }).optional(),
}).unknown(true);

export const projectSchema = Joi.object({
  id: ulidSchema.optional(),
  title: Joi.string().min(1).required(),
  sector: Joi.string().allow("").optional(),
  ownership: Joi.string().valid("own", "third_party").optional(),
  company: Joi.string().allow("").optional(),
  description: Joi.string().allow("").optional(),
  impact: Joi.string().allow("").optional(),
  tech: Joi.array().items(Joi.string()).default([]),
  image: Joi.string().allow("").optional(),
  coverImage: Joi.string().allow("").optional(),
  images: Joi.array().items(Joi.string().allow("")).optional(),
  demo: Joi.string().allow("").optional(),
  code: Joi.string().allow("").optional(),
}).unknown(true);

export const experienceSchema = Joi.object({
  id: ulidSchema.optional(),
  company: Joi.string().min(1).required(),
  position: Joi.string().min(1).required(),
  period: Joi.string().allow("").optional(),
  location: Joi.string().allow("").optional(),
  description: Joi.string().allow("").optional(),
  achievements: Joi.array().items(Joi.string()).default([]),
  tech: Joi.array().items(Joi.string()).optional(),
}).unknown(true);

export const certificateSchema = Joi.object({
  id: ulidSchema.optional(),
  name: Joi.string().min(1).required(),
  institution: Joi.string().allow("").optional(),
  date: Joi.string().allow("").optional(),
  category: Joi.string().allow("").optional(),
  description: Joi.string().allow("").optional(),
  document: Joi.string().allow("").optional(),
  image: Joi.string().allow("").optional(),
  credentialUrl: Joi.string().allow("").optional(),
}).unknown(true);

export const courseSchema = Joi.object({
  id: ulidSchema.optional(),
  name: Joi.string().min(1).required(),
  institution: Joi.string().allow("").optional(),
  date: Joi.string().allow("").optional(),
}).unknown(true);

export const languageSchema = Joi.object({
  id: ulidSchema.optional(),
  name: Joi.string().min(1).required(),
  level: Joi.string().allow("").optional(),
  percentage: Joi.number().min(0).max(100).default(60),
}).unknown(true);

export const skillsSchema = Joi.object({
  technical: Joi.array().items(Joi.string()).optional(),
  tools: Joi.array().items(Joi.string()).optional(),
  soft: Joi.array().items(Joi.string()).optional(),
}).unknown(true);

export const bilingualEntitySchema = (entitySchema: Joi.Schema) =>
  Joi.object({
    es: entitySchema.required(),
    en: entitySchema.required(),
  });

export const reorderSchema = Joi.object({
  index: Joi.number().integer().min(0).required(),
  direction: Joi.string().valid("up", "down").required(),
});

export const bilingualPortfolioSchema = Joi.object({
  es: Joi.object().required(),
  en: Joi.object().required(),
  shared: Joi.object().optional(),
}).unknown(true);

export const storageUploadSchema = Joi.object({
  fileName: Joi.string().min(1).max(255).required(),
  contentType: Joi.string().min(3).max(120).required(),
  fileBase64: Joi.string().min(1).required(),
});

export const storageDeleteSchema = Joi.object({
  path: Joi.string().min(1).max(500).required(),
});

export const clientSchema = Joi.object({
  id: ulidSchema.optional(),
  name: Joi.string().min(1).max(120).required(),
  logo: Joi.string().allow("").optional(),
  website: Joi.string().allow("").optional(),
}).unknown(true);
