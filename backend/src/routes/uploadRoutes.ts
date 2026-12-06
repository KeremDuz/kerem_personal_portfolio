import { Router } from "express";
import { uploadFile, deleteFile, upload } from "../controllers/uploadController";
import auth from "../middleware/auth";

const router = Router();

// All upload routes are admin-only
router.post("/", auth, upload.single("file"), uploadFile);
// Public ids contain slashes ("antigravity/folder/name"), so match the rest of the path.
router.delete("/*publicId", auth, deleteFile);

export default router;
