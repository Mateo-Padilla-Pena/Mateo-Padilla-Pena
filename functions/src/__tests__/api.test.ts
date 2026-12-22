import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";
import { generateUlid, isValidUlid } from "../utils/ulid";

// Mock Firebase Admin before importing app
const mockVerifyIdToken = vi.fn();
const mockGet = vi.fn();
const mockBatchSet = vi.fn();
const mockBatchCommit = vi.fn();
const mockFileSave = vi.fn();
const mockFileMakePublic = vi.fn();
const mockFileExists = vi.fn();
const mockFileDelete = vi.fn();

vi.mock("../config/firebase", () => ({
  auth: {
    verifyIdToken: (...args: unknown[]) => mockVerifyIdToken(...args),
  },
  db: {
    collection: () => ({
      doc: () => ({
        get: (...args: unknown[]) => mockGet(...args),
      }),
    }),
    batch: () => ({
      set: (...args: unknown[]) => mockBatchSet(...args),
      commit: (...args: unknown[]) => mockBatchCommit(...args),
    }),
  },
  STORAGE_BUCKET: "mateo-padilla-pena.firebasestorage.app",
  storage: {
    bucket: () => ({
      name: "mateo-padilla-pena.firebasestorage.app",
      file: () => ({
        save: (...args: unknown[]) => mockFileSave(...args),
        exists: (...args: unknown[]) => mockFileExists(...args),
        delete: (...args: unknown[]) => mockFileDelete(...args),
      }),
    }),
  },
}));

import app from "../app";

const VALID_TOKEN = "Bearer valid-firebase-token";
const AUTH_HEADER = { Authorization: VALID_TOKEN };

const seedProjectId = generateUlid();
const seedProjectId2 = generateUlid();
const seedExpId = generateUlid();
const seedCertId = generateUlid();
const seedCourseId = generateUlid();
const seedLangId = generateUlid();

function createSeedDoc() {
  return {
    es: {
      personal: {
        name: "Mateo Padilla",
        role: "Full Stack Developer",
        email: "mateo@example.com",
        profilePhoto: "https://example.com/photo.jpg",
      },
      projects: [
        {
          id: seedProjectId,
          title: "Proyecto 1",
          sector: "SaaS",
          description: "Desc 1",
          tech: ["TypeScript"],
          image: "https://example.com/p1.jpg",
        },
        {
          id: seedProjectId2,
          title: "Proyecto 2",
          sector: "FinTech",
          description: "Desc 2",
          tech: ["React"],
          image: "https://example.com/p2.jpg",
        },
      ],
      experience: [
        {
          id: seedExpId,
          company: "Boston Project LLC",
          position: "Full Stack Developer",
          period: "2024 - Actualidad",
          achievements: ["35% faster queries"],
        },
      ],
      certifications: [
        {
          id: seedCertId,
          name: "Rest API",
          institution: "HackerRank",
          date: "2024",
        },
      ],
      courses: [
        {
          id: seedCourseId,
          name: "NestJS Avanzado",
          institution: "Platzi",
        },
      ],
      languages: [
        {
          id: seedLangId,
          name: "Español",
          level: "Nativo",
          percentage: 100,
        },
      ],
      skills: {
        technical: ["TypeScript", "Node.js"],
        tools: ["Docker"],
        soft: ["Leadership"],
      },
    },
    en: {
      personal: {
        name: "Mateo Padilla",
        role: "Full Stack Developer",
        email: "mateo@example.com",
        profilePhoto: "https://example.com/photo.jpg",
      },
      projects: [
        {
          id: seedProjectId,
          title: "Project 1",
          sector: "SaaS",
          description: "Desc 1 EN",
          tech: ["TypeScript"],
          image: "https://example.com/p1.jpg",
        },
        {
          id: seedProjectId2,
          title: "Project 2",
          sector: "FinTech",
          description: "Desc 2 EN",
          tech: ["React"],
          image: "https://example.com/p2.jpg",
        },
      ],
      experience: [
        {
          id: seedExpId,
          company: "Boston Project LLC",
          position: "Full Stack Developer",
          period: "2024 - Present",
          achievements: ["35% faster queries"],
        },
      ],
      certifications: [
        {
          id: seedCertId,
          name: "Rest API",
          institution: "HackerRank",
          date: "2024",
        },
      ],
      courses: [
        {
          id: seedCourseId,
          name: "Advanced NestJS",
          institution: "Platzi",
        },
      ],
      languages: [
        {
          id: seedLangId,
          name: "Spanish",
          level: "Native",
          percentage: 100,
        },
      ],
      skills: {
        technical: ["TypeScript", "Node.js"],
        tools: ["Docker"],
        soft: ["Leadership"],
      },
    },
    shared: {
      profilePhoto: "https://example.com/photo.jpg",
      projects: {},
      certificates: {},
    },
    updatedAt: "2026-12-21T00:00:00.000Z",
  };
}

describe("Cloud Functions API - Auth & Error Handling", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockVerifyIdToken.mockResolvedValue({ uid: "admin-uid", email: "mateo@example.com" });
    mockGet.mockResolvedValue({ exists: true, data: () => createSeedDoc() });
    mockBatchCommit.mockResolvedValue(undefined);
  });

  it("returns 401 UNAUTHORIZED when Authorization header is missing", async () => {
    const res = await request(app).get("/api/portfolio");
    expect(res.status).toBe(401);
    expect(res.body).toEqual({
      error: { code: "UNAUTHORIZED", message: "Missing authorization token" },
    });
  });

  it("returns 401 INVALID_TOKEN when Firebase Auth rejects the token", async () => {
    mockVerifyIdToken.mockRejectedValueOnce(new Error("Token expired"));
    const res = await request(app).get("/api/portfolio").set("Authorization", "Bearer bad-token");
    expect(res.status).toBe(401);
    expect(res.body).toEqual({
      error: { code: "INVALID_TOKEN", message: "Invalid or expired token" },
    });
  });

  it("returns 404 RESOURCE_NOT_FOUND on unknown routes", async () => {
    const res = await request(app).get("/api/unknown-route").set(AUTH_HEADER);
    expect(res.status).toBe(404);
    expect(res.body).toEqual({
      error: { code: "RESOURCE_NOT_FOUND", message: "Route not found" },
    });
  });
});

describe("Portfolio Module (/api/portfolio)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockVerifyIdToken.mockResolvedValue({ uid: "admin-uid" });
    mockGet.mockResolvedValue({ exists: true, data: () => createSeedDoc() });
    mockBatchCommit.mockResolvedValue(undefined);
  });

  it("GET /api/portfolio returns bilingual content", async () => {
    const res = await request(app).get("/api/portfolio").set(AUTH_HEADER);
    expect(res.status).toBe(200);
    expect(res.body.es.personal.name).toBe("Mateo Padilla");
    expect(res.body.en.personal.name).toBe("Mateo Padilla");
  });

  it("GET /api/portfolio returns 404 when document does not exist", async () => {
    mockGet.mockResolvedValueOnce({ exists: false });
    const res = await request(app).get("/api/portfolio").set(AUTH_HEADER);
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe("RESOURCE_NOT_FOUND");
  });

  it("PUT /api/portfolio validates payload and saves via model", async () => {
    const seed = createSeedDoc();
    const res = await request(app).put("/api/portfolio").set(AUTH_HEADER).send(seed);
    expect(res.status).toBe(200);
    expect(mockBatchCommit).toHaveBeenCalledTimes(1);
  });

  it("PUT /api/portfolio returns 400 VALIDATION_ERROR on invalid body", async () => {
    const res = await request(app).put("/api/portfolio").set(AUTH_HEADER).send({ es: {} });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("VALIDATION_ERROR");
  });

  it("POST /api/portfolio/migrate saves seed data", async () => {
    const seed = createSeedDoc();
    const res = await request(app).post("/api/portfolio/migrate").set(AUTH_HEADER).send(seed);
    expect(res.status).toBe(200);
    expect(mockBatchCommit).toHaveBeenCalledTimes(1);
  });
});

describe("Projects Module (/api/projects)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockVerifyIdToken.mockResolvedValue({ uid: "admin-uid" });
    mockGet.mockResolvedValue({ exists: true, data: () => createSeedDoc() });
    mockBatchCommit.mockResolvedValue(undefined);
  });

  it("GET /api/projects lists projects", async () => {
    const res = await request(app).get("/api/projects").set(AUTH_HEADER);
    expect(res.status).toBe(200);
    expect(res.body.es).toHaveLength(2);
  });

  it("POST /api/projects creates a project with server-generated ULID", async () => {
    const res = await request(app)
      .post("/api/projects")
      .set(AUTH_HEADER)
      .send({
        es: { title: "Nuevo Proyecto", tech: ["Next.js"] },
        en: { title: "New Project", tech: ["Next.js"] },
      });
    expect(res.status).toBe(201);
    expect(isValidUlid(res.body.id)).toBe(true);
    expect(mockBatchCommit).toHaveBeenCalledTimes(1);
  });

  it("POST /api/projects returns 400 when title is missing", async () => {
    const res = await request(app)
      .post("/api/projects")
      .set(AUTH_HEADER)
      .send({ es: {}, en: { title: "Valid" } });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("VALIDATION_ERROR");
  });

  it("PUT /api/projects/:id updates an existing project", async () => {
    const res = await request(app)
      .put(`/api/projects/${seedProjectId}`)
      .set(AUTH_HEADER)
      .send({
        es: { title: "Proyecto Editado" },
        en: { title: "Edited Project" },
      });
    expect(res.status).toBe(200);
    expect(res.body.id).toBe(seedProjectId);
  });

  it("PUT /api/projects/:id returns 400 for invalid ULID", async () => {
    const res = await request(app)
      .put("/api/projects/not-a-ulid")
      .set(AUTH_HEADER)
      .send({
        es: { title: "Edit" },
        en: { title: "Edit" },
      });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("VALIDATION_ERROR");
  });

  it("PUT /api/projects/:id returns 404 when ULID does not exist", async () => {
    const res = await request(app)
      .put(`/api/projects/${generateUlid()}`)
      .set(AUTH_HEADER)
      .send({
        es: { title: "Edit" },
        en: { title: "Edit" },
      });
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe("RESOURCE_NOT_FOUND");
  });

  it("DELETE /api/projects/:id deletes existing project", async () => {
    const res = await request(app).delete(`/api/projects/${seedProjectId}`).set(AUTH_HEADER);
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ deleted: true, id: seedProjectId });
  });

  it("PATCH /api/projects/reorder swaps project order", async () => {
    const res = await request(app)
      .patch("/api/projects/reorder")
      .set(AUTH_HEADER)
      .send({ index: 0, direction: "down" });
    expect(res.status).toBe(200);
    expect(res.body.es[0].id).toBe(seedProjectId2);
  });

  it("PATCH /api/projects/reorder returns 400 when out of bounds", async () => {
    const res = await request(app)
      .patch("/api/projects/reorder")
      .set(AUTH_HEADER)
      .send({ index: 0, direction: "up" });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("BAD_REQUEST");
  });
});

describe("Experience, Certificates, Courses & Languages Modules", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockVerifyIdToken.mockResolvedValue({ uid: "admin-uid" });
    mockGet.mockResolvedValue({ exists: true, data: () => createSeedDoc() });
    mockBatchCommit.mockResolvedValue(undefined);
  });

  it("Experience CRUD: GET, POST, PUT, DELETE", async () => {
    const list = await request(app).get("/api/experience").set(AUTH_HEADER);
    expect(list.status).toBe(200);

    const created = await request(app)
      .post("/api/experience")
      .set(AUTH_HEADER)
      .send({
        es: { company: "Acme", position: "Dev" },
        en: { company: "Acme", position: "Dev" },
      });
    expect(created.status).toBe(201);
    expect(isValidUlid(created.body.id)).toBe(true);

    const updated = await request(app)
      .put(`/api/experience/${seedExpId}`)
      .set(AUTH_HEADER)
      .send({
        es: { company: "Acme 2", position: "Lead" },
        en: { company: "Acme 2", position: "Lead" },
      });
    expect(updated.status).toBe(200);

    const removed = await request(app).delete(`/api/experience/${seedExpId}`).set(AUTH_HEADER);
    expect(removed.status).toBe(200);
    expect(removed.body.deleted).toBe(true);
  });

  it("Certificates CRUD: GET, POST, PUT, DELETE", async () => {
    const list = await request(app).get("/api/certificates").set(AUTH_HEADER);
    expect(list.status).toBe(200);

    const created = await request(app)
      .post("/api/certificates")
      .set(AUTH_HEADER)
      .send({
        es: { name: "AWS Cloud", institution: "AWS" },
        en: { name: "AWS Cloud", institution: "AWS" },
      });
    expect(created.status).toBe(201);
    expect(isValidUlid(created.body.id)).toBe(true);

    const updated = await request(app)
      .put(`/api/certificates/${seedCertId}`)
      .set(AUTH_HEADER)
      .send({
        es: { name: "Rest API Pro" },
        en: { name: "Rest API Pro" },
      });
    expect(updated.status).toBe(200);

    const removed = await request(app).delete(`/api/certificates/${seedCertId}`).set(AUTH_HEADER);
    expect(removed.status).toBe(200);
  });

  it("Courses CRUD: GET, POST, PUT, DELETE", async () => {
    const list = await request(app).get("/api/courses").set(AUTH_HEADER);
    expect(list.status).toBe(200);

    const created = await request(app)
      .post("/api/courses")
      .set(AUTH_HEADER)
      .send({
        es: { name: "Docker", institution: "Udemy" },
        en: { name: "Docker", institution: "Udemy" },
      });
    expect(created.status).toBe(201);
    expect(isValidUlid(created.body.id)).toBe(true);

    const updated = await request(app)
      .put(`/api/courses/${seedCourseId}`)
      .set(AUTH_HEADER)
      .send({
        es: { name: "NestJS Pro" },
        en: { name: "NestJS Pro" },
      });
    expect(updated.status).toBe(200);

    const removed = await request(app).delete(`/api/courses/${seedCourseId}`).set(AUTH_HEADER);
    expect(removed.status).toBe(200);
  });

  it("Languages CRUD: GET, POST, PUT, DELETE", async () => {
    const list = await request(app).get("/api/languages").set(AUTH_HEADER);
    expect(list.status).toBe(200);

    const created = await request(app)
      .post("/api/languages")
      .set(AUTH_HEADER)
      .send({
        es: { name: "Inglés", level: "B2", percentage: 80 },
        en: { name: "English", level: "B2", percentage: 80 },
      });
    expect(created.status).toBe(201);
    expect(isValidUlid(created.body.id)).toBe(true);

    const updated = await request(app)
      .put(`/api/languages/${seedLangId}`)
      .set(AUTH_HEADER)
      .send({
        es: { name: "Español", level: "Nativo", percentage: 100 },
        en: { name: "Spanish", level: "Native", percentage: 100 },
      });
    expect(updated.status).toBe(200);

    const removed = await request(app).delete(`/api/languages/${seedLangId}`).set(AUTH_HEADER);
    expect(removed.status).toBe(200);
  });
});

describe("Personal & Skills Modules (/api/personal, /api/skills)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockVerifyIdToken.mockResolvedValue({ uid: "admin-uid" });
    mockGet.mockResolvedValue({ exists: true, data: () => createSeedDoc() });
    mockBatchCommit.mockResolvedValue(undefined);
  });

  it("GET and PUT /api/personal", async () => {
    const getRes = await request(app).get("/api/personal").set(AUTH_HEADER);
    expect(getRes.status).toBe(200);
    expect(getRes.body.es.name).toBe("Mateo Padilla");

    const putRes = await request(app)
      .put("/api/personal")
      .set(AUTH_HEADER)
      .send({
        es: { name: "Mateo", role: "Senior Dev", email: "mateo@example.com" },
        en: { name: "Mateo", role: "Senior Dev", email: "mateo@example.com" },
      });
    expect(putRes.status).toBe(200);

    const badRes = await request(app)
      .put("/api/personal")
      .set(AUTH_HEADER)
      .send({
        es: { name: "Mateo", role: "Dev", email: "not-an-email" },
        en: { name: "Mateo", role: "Dev", email: "mateo@example.com" },
      });
    expect(badRes.status).toBe(400);
    expect(badRes.body.error.code).toBe("VALIDATION_ERROR");
  });

  it("GET and PUT /api/skills", async () => {
    const getRes = await request(app).get("/api/skills").set(AUTH_HEADER);
    expect(getRes.status).toBe(200);
    expect(getRes.body.es.technical).toContain("TypeScript");

    const putRes = await request(app)
      .put("/api/skills")
      .set(AUTH_HEADER)
      .send({
        es: { technical: ["TypeScript", "Go"] },
        en: { technical: ["TypeScript", "Go"] },
      });
    expect(putRes.status).toBe(200);
  });
});

describe("Storage Module (/api/storage)", () => {
  const sampleBase64 = Buffer.from("fake-file-content").toString("base64");
  const sampleDataUrl = `data:image/png;base64,${sampleBase64}`;

  beforeEach(() => {
    vi.clearAllMocks();
    mockVerifyIdToken.mockResolvedValue({ uid: "admin-uid" });
    mockFileSave.mockResolvedValue(undefined);
    mockFileExists.mockResolvedValue([true]);
    mockFileDelete.mockResolvedValue(undefined);
  });

  it("POST /api/storage/profile-photo uploads an image with Firebase download token URL", async () => {
    const res = await request(app)
      .post("/api/storage/profile-photo")
      .set(AUTH_HEADER)
      .send({ fileName: "mi foto perfil.png", contentType: "image/png", fileBase64: sampleDataUrl });
    expect(res.status).toBe(201);
    expect(res.body.path).toMatch(/^profilePhoto\/\d+_mi_foto_perfil\.png$/);
    expect(res.body.url).toContain("https://firebasestorage.googleapis.com/v0/b/mateo-padilla-pena.firebasestorage.app/o/");
    expect(res.body.url).toContain("alt=media&token=");
    // Verify Uniform Bucket-Level Access compatible metadata token was saved
    expect(mockFileSave).toHaveBeenCalledTimes(1);
    const saveOpts = mockFileSave.mock.calls[0][1];
    expect(saveOpts.metadata.metadata.firebaseStorageDownloadTokens).toBeTruthy();
  });

  it("POST /api/storage/profile-photo rejects non-image contentType", async () => {
    const res = await request(app)
      .post("/api/storage/profile-photo")
      .set(AUTH_HEADER)
      .send({ fileName: "doc.pdf", contentType: "application/pdf", fileBase64: sampleBase64 });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("VALIDATION_ERROR");
  });

  it("POST /api/storage/projects/:projectId/image rejects images larger than 5MB", async () => {
    const oversizedBase64 = Buffer.alloc(5 * 1024 * 1024 + 100).toString("base64");
    const res = await request(app)
      .post(`/api/storage/projects/${seedProjectId}/image`)
      .set(AUTH_HEADER)
      .send({ fileName: "huge.png", contentType: "image/png", fileBase64: oversizedBase64 });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("VALIDATION_ERROR");
    expect(res.body.error.message).toContain("5MB");
  });

  it("POST /api/storage/projects/:projectId/image uploads project image", async () => {
    const res = await request(app)
      .post(`/api/storage/projects/${seedProjectId}/image`)
      .set(AUTH_HEADER)
      .send({ fileName: "cover.webp", contentType: "image/webp", fileBase64: sampleDataUrl });
    expect(res.status).toBe(201);
    expect(res.body.path).toContain(`projects/${seedProjectId}/images/`);
    expect(res.body.url).toContain("firebasestorage.googleapis.com");
  });

  it("POST /api/storage/certificates/:certificateId/image and /document upload files", async () => {
    const imgRes = await request(app)
      .post(`/api/storage/certificates/${seedCertId}/image`)
      .set(AUTH_HEADER)
      .send({ fileName: "thumb.webp", contentType: "image/webp", fileBase64: sampleBase64 });
    expect(imgRes.status).toBe(201);
    expect(imgRes.body.path).toContain(`certificates/${seedCertId}/image/`);

    const docRes = await request(app)
      .post(`/api/storage/certificates/${seedCertId}/document`)
      .set(AUTH_HEADER)
      .send({ fileName: "cert.pdf", contentType: "application/pdf", fileBase64: sampleBase64 });
    expect(docRes.status).toBe(201);
    expect(docRes.body.path).toContain(`certificates/${seedCertId}/document/`);
  });

  it("POST /api/storage/certificates/:certificateId/document rejects invalid MIME types", async () => {
    const res = await request(app)
      .post(`/api/storage/certificates/${seedCertId}/document`)
      .set(AUTH_HEADER)
      .send({ fileName: "script.exe", contentType: "application/x-msdownload", fileBase64: sampleBase64 });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("VALIDATION_ERROR");
  });

  it("DELETE /api/storage deletes existing file and returns 404 if missing", async () => {
    const okRes = await request(app)
      .delete("/api/storage")
      .set(AUTH_HEADER)
      .send({ path: "projects/123/images/a.png" });
    expect(okRes.status).toBe(200);
    expect(okRes.body.deleted).toBe(true);

    mockFileExists.mockResolvedValueOnce([false]);
    const notFoundRes = await request(app)
      .delete("/api/storage")
      .set(AUTH_HEADER)
      .send({ path: "projects/123/images/missing.png" });
    expect(notFoundRes.status).toBe(404);
    expect(notFoundRes.body.error.code).toBe("RESOURCE_NOT_FOUND");
  });
});
