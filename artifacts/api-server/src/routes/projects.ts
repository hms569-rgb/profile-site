import { Router } from "express";
import { db, projectsTable } from "@workspace/db";
import { CreateProjectBody, GetProjectParams, UpdateProjectParams, DeleteProjectParams } from "@workspace/api-zod";
import { eq } from "drizzle-orm";

const router = Router();

function mapProject(p: typeof projectsTable.$inferSelect) {
  return {
    id: p.id,
    title: p.title,
    description: p.description,
    techStack: p.techStack,
    githubUrl: p.githubUrl,
    demoUrl: p.demoUrl,
    category: p.category,
    featured: p.featured,
    createdAt: p.createdAt,
  };
}

router.get("/", async (req, res) => {
  const projects = await db.select().from(projectsTable).orderBy(projectsTable.createdAt);
  res.json(projects.map(mapProject));
});

router.post("/", async (req, res) => {
  const parsed = CreateProjectBody.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.message });
  }
  const d = parsed.data;
  const inserted = await db.insert(projectsTable).values({
    title: d.title,
    description: d.description,
    techStack: d.techStack,
    githubUrl: d.githubUrl,
    demoUrl: d.demoUrl,
    category: d.category,
    featured: d.featured ?? false,
  }).returning();
  res.status(201).json(mapProject(inserted[0]));
});

router.get("/:id", async (req, res) => {
  const params = GetProjectParams.safeParse({ id: Number(req.params.id) });
  if (!params.success) return res.status(400).json({ error: "Invalid id" });
  const projects = await db.select().from(projectsTable).where(eq(projectsTable.id, params.data.id));
  if (projects.length === 0) return res.status(404).json({ error: "Not found" });
  res.json(mapProject(projects[0]));
});

router.put("/:id", async (req, res) => {
  const params = UpdateProjectParams.safeParse({ id: Number(req.params.id) });
  if (!params.success) return res.status(400).json({ error: "Invalid id" });
  const body = CreateProjectBody.safeParse(req.body);
  if (!body.success) return res.status(400).json({ error: body.error.message });
  const d = body.data;
  const updated = await db.update(projectsTable).set({
    title: d.title,
    description: d.description,
    techStack: d.techStack,
    githubUrl: d.githubUrl,
    demoUrl: d.demoUrl,
    category: d.category,
    featured: d.featured ?? false,
  }).where(eq(projectsTable.id, params.data.id)).returning();
  if (updated.length === 0) return res.status(404).json({ error: "Not found" });
  res.json(mapProject(updated[0]));
});

router.delete("/:id", async (req, res) => {
  const params = DeleteProjectParams.safeParse({ id: Number(req.params.id) });
  if (!params.success) return res.status(400).json({ error: "Invalid id" });
  await db.delete(projectsTable).where(eq(projectsTable.id, params.data.id));
  res.status(204).send();
});

export default router;
