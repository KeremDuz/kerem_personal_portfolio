import { randomBytes } from "node:crypto";
import { Request, Response } from "express";
import multer from "multer";
import { MEDIA_PREFIX, mediaBucket, mediaUrl, purgeCachedMedia } from "../storage/media";

const ALLOWED_TYPES: Record<string, string> = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
    "image/gif": "gif",
    "video/mp4": "mp4",
    "video/webm": "webm",
};

export const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 50 * 1024 * 1024 }, // 50MB
    fileFilter: (_req, file, cb) => {
        if (file.mimetype in ALLOWED_TYPES) {
            cb(null, true);
        } else {
            cb(new Error("Desteklenmeyen dosya türü."));
        }
    },
});

function slug(value: string, fallback: string, max: number): string {
    return value
        .toLowerCase()
        .normalize("NFKD")
        .replace(/[̀-ͯ]/g, "")
        .replace(/[^a-z0-9_-]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, max) || fallback;
}

// POST /api/admin/upload — Admin: store a file in R2
export const uploadFile = async (req: Request, res: Response): Promise<void> => {
    try {
        if (!req.file) {
            res.status(400).json({ error: "Dosya bulunamadı." });
            return;
        }
        const bucket = mediaBucket();
        if (!bucket) {
            res.status(503).json({ error: "Dosya yükleme yalnızca Cloudflare üzerinde çalışır." });
            return;
        }

        const folder = slug(String(req.body.folder || "portfolio"), "portfolio", 50);
        const extension = ALLOWED_TYPES[req.file.mimetype];
        const baseName = slug(req.file.originalname.replace(/\.[^.]+$/, ""), "file", 60);
        // The random part keeps keys unique, so files can be cached forever.
        const key = `${MEDIA_PREFIX}${folder}/${randomBytes(6).toString("hex")}-${baseName}.${extension}`;

        await bucket.put(key, req.file.buffer, {
            httpMetadata: {
                contentType: req.file.mimetype,
                cacheControl: "public, max-age=31536000, immutable",
            },
        });

        res.json({
            url: mediaUrl(key),
            publicId: key,
            format: extension,
            size: req.file.size,
            resourceType: req.file.mimetype.startsWith("video") ? "video" : "image",
        });
    } catch (error) {
        console.error("Upload error:", error);
        res.status(500).json({ error: "Dosya yüklenirken hata oluştu." });
    }
};

// DELETE /api/admin/upload/:publicId — Admin: delete a file from R2
export const deleteFile = async (req: Request, res: Response): Promise<void> => {
    try {
        // Express 5 returns a wildcard param as its path segments.
        const raw = req.params.publicId as string | string[];
        const key = decodeURIComponent(Array.isArray(raw) ? raw.join("/") : raw);
        if (!key.startsWith(MEDIA_PREFIX) || key.includes("..")) {
            res.status(400).json({ error: "Geçersiz medya kimliği." });
            return;
        }
        const bucket = mediaBucket();
        if (!bucket) {
            res.status(503).json({ error: "Dosya silme yalnızca Cloudflare üzerinde çalışır." });
            return;
        }

        await bucket.delete(key);
        // The edge cache is keyed by the public https URL; only local dev is plain http.
        const host = req.get("host") ?? "";
        const protocol = /^(localhost|127\.0\.0\.1)(:|$)/.test(host) ? req.protocol : "https";
        await purgeCachedMedia(`${protocol}://${host}${mediaUrl(key)}`);
        res.json({ message: "Dosya silindi." });
    } catch (error) {
        res.status(500).json({ error: "Dosya silinirken hata oluştu." });
    }
};
