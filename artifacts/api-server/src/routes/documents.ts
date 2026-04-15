import { Router } from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { db, documentsTable } from "@workspace/db";
import { DeleteDocumentParams } from "@workspace/api-zod";
import { eq } from "drizzle-orm";

const uploadDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `${unique}${path.extname(file.originalname)}`);
  },
});

const upload = multer({ storage, limits: { fileSize: 50 * 1024 * 1024 } });

const router = Router();

function mapDoc(d: typeof documentsTable.$inferSelect) {
  return {
    id: d.id,
    label: d.label,
    filename: d.filename,
    category: d.category,
    url: d.url,
    uploadedAt: d.uploadedAt,
  };
}

router.get("/", async (req, res) => {
  const docs = await db.select().from(documentsTable).orderBy(documentsTable.uploadedAt);
  res.json(docs.map(mapDoc));
});

router.post("/", upload.single("file"), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: "No file uploaded" });
  const label = req.body.label as string;
  const category = (req.body.category as string) || "general";
  if (!label) return res.status(400).json({ error: "label is required" });

  const url = `/api/documents/file/${req.file.filename}`;
  const inserted = await db.insert(documentsTable).values({
    label,
    filename: req.file.originalname,
    category,
    url,
  }).returning();
  res.status(201).json(mapDoc(inserted[0]));
});

router.get("/file/:filename", (req, res) => {
  const filePath = path.join(uploadDir, req.params.filename);
  if (!fs.existsSync(filePath)) return res.status(404).json({ error: "File not found" });
  res.sendFile(filePath);
});

router.delete("/:id", async (req, res) => {
  const params = DeleteDocumentParams.safeParse({ id: Number(req.params.id) });
  if (!params.success) return res.status(400).json({ error: "Invalid id" });
  const existing = await db.select().from(documentsTable).where(eq(documentsTable.id, params.data.id));
  if (existing.length > 0) {
    const filename = existing[0].url.split("/").pop();
    if (filename) {
      const filePath = path.join(uploadDir, filename);
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    }
  }
  await db.delete(documentsTable).where(eq(documentsTable.id, params.data.id));
  res.status(204).send();
});

export default router;
