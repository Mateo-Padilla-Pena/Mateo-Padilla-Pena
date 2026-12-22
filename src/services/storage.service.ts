import { auth } from "@/lib/firebase";

export type UploadProgressCallback = (progress: number) => void;

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsDataURL(file);
  });
}

export class StorageService {
  private getApiBaseUrl(): string {
    return (process.env.NEXT_PUBLIC_API_URL || "/api").replace(/\/$/, "");
  }

  private async uploadViaApi(
    endpoint: string,
    file: File,
    onProgress?: UploadProgressCallback
  ): Promise<string> {
    const user = auth.currentUser;
    if (!user) {
      throw new Error("UNAUTHORIZED: Authentication required");
    }

    onProgress?.(20);
    const fileBase64 = await fileToBase64(file);
    onProgress?.(50);

    const token = await user.getIdToken();
    const response = await fetch(`${this.getApiBaseUrl()}${endpoint}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        fileName: file.name,
        contentType: file.type || "application/octet-stream",
        fileBase64,
      }),
    });

    const body = await response.json().catch(() => ({}));
    if (!response.ok) {
      const code = body?.error?.code || "UPLOAD_ERROR";
      const message = body?.error?.message || `HTTP ${response.status}`;
      throw new Error(`${code}: ${message}`);
    }

    onProgress?.(100);
    return body.url as string;
  }

  async uploadProfilePhoto(file: File, onProgress?: UploadProgressCallback): Promise<string> {
    return this.uploadViaApi("/storage/profile-photo", file, onProgress);
  }

  async uploadProjectImage(
    projectId: string | number,
    file: File,
    onProgress?: UploadProgressCallback
  ): Promise<string> {
    return this.uploadViaApi(`/storage/projects/${projectId}/image`, file, onProgress);
  }

  async uploadCertificateImage(
    certificateId: string | number,
    file: File,
    onProgress?: UploadProgressCallback
  ): Promise<string> {
    return this.uploadViaApi(`/storage/certificates/${certificateId}/image`, file, onProgress);
  }

  async uploadCertificateDocument(
    certificateId: string | number,
    file: File,
    onProgress?: UploadProgressCallback
  ): Promise<string> {
    return this.uploadViaApi(`/storage/certificates/${certificateId}/document`, file, onProgress);
  }

  async uploadClientLogo(
    clientId: string,
    file: File,
    onProgress?: UploadProgressCallback
  ): Promise<string> {
    return this.uploadViaApi(`/storage/clients/${clientId}/logo`, file, onProgress);
  }

  async deleteFile(path: string): Promise<void> {
    const user = auth.currentUser;
    if (!user) {
      throw new Error("UNAUTHORIZED: Authentication required");
    }
    const token = await user.getIdToken();
    const response = await fetch(`${this.getApiBaseUrl()}/storage`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ path }),
    });

    if (!response.ok) {
      const body = await response.json().catch(() => ({}));
      const code = body?.error?.code || "DELETE_ERROR";
      const message = body?.error?.message || `HTTP ${response.status}`;
      throw new Error(`${code}: ${message}`);
    }
  }
}

export const storageService = new StorageService();
