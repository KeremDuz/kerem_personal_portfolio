/**
 * Uploaded media lives in the Cloudflare R2 bucket `keremduz-media`.
 *
 * The Worker hands its R2 binding to `setMediaBucket` on every request; the
 * Node dev server has none, so uploads answer 503 there. Files are served by
 * the Worker at `/api/media/<key>` (see worker.ts), which the site reaches
 * through its same-origin `/api` gateway.
 */
export interface MediaBucket {
    put(
        key: string,
        value: ArrayBuffer | Uint8Array,
        options?: { httpMetadata?: { contentType?: string; cacheControl?: string } }
    ): Promise<unknown>;
    delete(key: string): Promise<void>;
}

/** Keys the API may create and delete (admin uploads). */
export const MEDIA_PREFIX = "uploads/";
/** Keys served publicly: admin uploads, plus the travel library moved out of
 *  frontend/public (the site reaches it as /travel/... via a rewrite). */
export const SERVED_PREFIXES = [MEDIA_PREFIX, "travel/"];
export const MEDIA_ROUTE = "/api/media/";

let bucket: MediaBucket | null = null;

export function setMediaBucket(next: MediaBucket): void {
    bucket = next;
}

export function mediaBucket(): MediaBucket | null {
    return bucket;
}

export function mediaUrl(key: string): string {
    return MEDIA_ROUTE + key.split("/").map(encodeURIComponent).join("/");
}

/** Drop a served file from the Workers edge cache (no-op outside Workers). */
export async function purgeCachedMedia(absoluteUrl: string): Promise<void> {
    const edge = (globalThis as { caches?: { default?: { delete(request: Request): Promise<boolean> } } }).caches;
    await edge?.default?.delete(new Request(absoluteUrl));
}
