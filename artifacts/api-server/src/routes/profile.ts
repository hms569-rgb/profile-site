import { Router } from "express";
import { db, profileTable } from "@workspace/db";
import { UpdateProfileBody } from "@workspace/api-zod";
import { eq } from "drizzle-orm";

const router = Router();

router.get("/", async (req, res) => {
  const profiles = await db.select().from(profileTable).limit(1);
  if (profiles.length === 0) {
    return res.status(404).json({ error: "Profile not found" });
  }
  const p = profiles[0];
  res.json({
    id: p.id,
    name: p.name,
    tagline: p.tagline,
    bio: p.bio,
    email: p.email,
    github: p.github,
    linkedin: p.linkedin,
    skills: p.skills,
    updatedAt: p.updatedAt,
  });
});

router.put("/", async (req, res) => {
  const parsed = UpdateProfileBody.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.message });
  }
  const data = parsed.data;
  const existing = await db.select().from(profileTable).limit(1);
  let profile;
  if (existing.length === 0) {
    const inserted = await db.insert(profileTable).values({
      name: data.name,
      tagline: data.tagline,
      bio: data.bio,
      email: data.email,
      github: data.github,
      linkedin: data.linkedin,
      skills: data.skills,
    }).returning();
    profile = inserted[0];
  } else {
    const updated = await db.update(profileTable).set({
      name: data.name,
      tagline: data.tagline,
      bio: data.bio,
      email: data.email,
      github: data.github,
      linkedin: data.linkedin,
      skills: data.skills,
      updatedAt: new Date(),
    }).where(eq(profileTable.id, existing[0].id)).returning();
    profile = updated[0];
  }
  res.json({
    id: profile.id,
    name: profile.name,
    tagline: profile.tagline,
    bio: profile.bio,
    email: profile.email,
    github: profile.github,
    linkedin: profile.linkedin,
    skills: profile.skills,
    updatedAt: profile.updatedAt,
  });
});

export default router;
