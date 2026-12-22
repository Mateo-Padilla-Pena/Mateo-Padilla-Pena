import crypto from "crypto";
import { storage, STORAGE_BUCKET } from "../../config/firebase";

export interface StoredFileResult {
  path: string;
  url: string;
}

export const storageModel = {
  async uploadFile(
    filePath: string,
    buffer: Buffer,
    contentType: string
  ): Promise<StoredFileResult> {
    const bucket = storage.bucket(STORAGE_BUCKET);
    const file = bucket.file(filePath);
    const downloadToken = crypto.randomUUID();

    // Uses Firebase download token metadata instead of file.makePublic(),
    // which is compatible with Uniform Bucket-Level Access on *.firebasestorage.app buckets.
    await file.save(buffer, {
      metadata: {
        contentType,
        cacheControl: "public, max-age=31536000",
        metadata: {
          firebaseStorageDownloadTokens: downloadToken,
        },
      },
      resumable: false,
    });

    const url = `https://firebasestorage.googleapis.com/v0/b/${bucket.name}/o/${encodeURIComponent(
      filePath
    )}?alt=media&token=${downloadToken}`;

    return { path: filePath, url };
  },

  async deleteFile(filePath: string): Promise<boolean> {
    const bucket = storage.bucket(STORAGE_BUCKET);
    const file = bucket.file(filePath);
    const [exists] = await file.exists();
    if (!exists) return false;
    await file.delete();
    return true;
  },
};
