import {
  useGetProfile,
  useUpdateProfile,
  useListProjects,
  useCreateProject,
  useUpdateProject,
  useDeleteProject,
  useListDocuments,
  useDeleteDocument,
  useUploadDocument,
  getGetProfileQueryKey,
  getListProjectsQueryKey,
  getListDocumentsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useState, useRef } from "react";

type Tab = "profile" | "projects" | "documents";

const CATEGORIES = ["NLP", "Computer Vision", "MLOps", "Reinforcement Learning", "Other"];
const DOC_CATEGORIES = ["general", "resume", "paper", "notebook", "other"];

function inputStyle(focused = false): React.CSSProperties {
  return {
    width: "100%",
    background: "#0a0a0a",
    border: `1px solid ${focused ? "rgba(255,107,0,0.5)" : "rgba(255,255,255,0.1)"}`,
    borderRadius: "7px",
    padding: "10px 14px",
    color: "#F5F0E8",
    fontSize: "0.9rem",
    outline: "none",
    fontFamily: "inherit",
    transition: "border-color 0.2s",
  };
}

function label(text: string) {
  return (
    <label
      style={{
        fontSize: "0.78rem",
        color: "rgba(245,240,232,0.5)",
        fontFamily: "var(--app-font-mono)",
        textTransform: "uppercase",
        letterSpacing: "0.08em",
        display: "block",
        marginBottom: "6px",
      }}
    >
      {text}
    </label>
  );
}

export default function Admin() {
  const [tab, setTab] = useState<Tab>("profile");
  const qc = useQueryClient();

  return (
    <div style={{ minHeight: "100vh", background: "#0a0a0a", padding: "60px 24px" }}>
      <div style={{ maxWidth: "900px", margin: "0 auto" }}>
        <div style={{ marginBottom: "40px" }}>
          <span
            style={{
              fontFamily: "var(--app-font-mono)",
              fontSize: "0.78rem",
              color: "#FF6B00",
              letterSpacing: "0.12em",
              textTransform: "uppercase",
              display: "block",
              marginBottom: "12px",
            }}
          >
            Control Panel
          </span>
          <h1
            style={{
              fontSize: "2.5rem",
              fontWeight: 800,
              color: "#F5F0E8",
              letterSpacing: "-0.04em",
            }}
          >
            Admin
          </h1>
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", gap: "4px", marginBottom: "32px", background: "#111", padding: "4px", borderRadius: "9px", width: "fit-content" }}>
          {(["profile", "projects", "documents"] as Tab[]).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              style={{
                padding: "8px 20px",
                borderRadius: "7px",
                fontSize: "0.88rem",
                fontWeight: 600,
                cursor: "pointer",
                border: "none",
                background: tab === t ? "#FF6B00" : "transparent",
                color: tab === t ? "#000" : "rgba(245,240,232,0.5)",
                transition: "all 0.2s",
                textTransform: "capitalize",
              }}
            >
              {t}
            </button>
          ))}
        </div>

        {tab === "profile" && <ProfileTab />}
        {tab === "projects" && <ProjectsTab />}
        {tab === "documents" && <DocumentsTab />}
      </div>
    </div>
  );
}

function ProfileTab() {
  const { data: profile } = useGetProfile();
  const updateProfile = useUpdateProfile();
  const qc = useQueryClient();

  const [form, setForm] = useState({
    name: "",
    tagline: "",
    bio: "",
    email: "",
    github: "",
    linkedin: "",
    skillsStr: "",
  });
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);

  if (profile && !loaded) {
    setForm({
      name: profile.name,
      tagline: profile.tagline,
      bio: profile.bio,
      email: profile.email ?? "",
      github: profile.github ?? "",
      linkedin: profile.linkedin ?? "",
      skillsStr: profile.skills.join(", "),
    });
    setLoaded(true);
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccess(false);
    try {
      await updateProfile.mutateAsync({
        data: {
          name: form.name,
          tagline: form.tagline,
          bio: form.bio,
          email: form.email || undefined,
          github: form.github || undefined,
          linkedin: form.linkedin || undefined,
          skills: form.skillsStr.split(",").map((s) => s.trim()).filter(Boolean),
        },
      });
      qc.invalidateQueries({ queryKey: getGetProfileQueryKey() });
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } finally {
      setSaving(false);
    }
  };

  const upd = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  return (
    <form onSubmit={handleSave}>
      <div
        style={{
          background: "#111",
          border: "1px solid rgba(255,107,0,0.12)",
          borderRadius: "12px",
          padding: "28px",
          display: "grid",
          gap: "18px",
        }}
      >
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
          <div>
            {label("Name")}
            <input style={inputStyle()} value={form.name} onChange={upd("name")} placeholder="Your Full Name" />
          </div>
          <div>
            {label("Email")}
            <input style={inputStyle()} value={form.email} onChange={upd("email")} placeholder="you@example.com" type="email" />
          </div>
        </div>
        <div>
          {label("Tagline")}
          <input style={inputStyle()} value={form.tagline} onChange={upd("tagline")} placeholder="ML/AI Engineer · Building intelligent systems" />
        </div>
        <div>
          {label("Bio")}
          <textarea
            style={{ ...inputStyle(), minHeight: "120px", resize: "vertical" }}
            value={form.bio}
            onChange={upd("bio")}
            placeholder="Tell your story..."
          />
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
          <div>
            {label("GitHub URL")}
            <input style={inputStyle()} value={form.github} onChange={upd("github")} placeholder="github.com/yourhandle" />
          </div>
          <div>
            {label("LinkedIn URL")}
            <input style={inputStyle()} value={form.linkedin} onChange={upd("linkedin")} placeholder="linkedin.com/in/yourhandle" />
          </div>
        </div>
        <div>
          {label("Skills (comma-separated)")}
          <input style={inputStyle()} value={form.skillsStr} onChange={upd("skillsStr")} placeholder="Python, PyTorch, TensorFlow, ..." />
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <button
            type="submit"
            disabled={saving}
            style={{
              padding: "10px 24px",
              background: saving ? "rgba(255,107,0,0.4)" : "#FF6B00",
              color: "#000",
              border: "none",
              borderRadius: "7px",
              fontSize: "0.9rem",
              fontWeight: 700,
              cursor: saving ? "not-allowed" : "pointer",
            }}
          >
            {saving ? "Saving..." : "Save Profile"}
          </button>
          {success && (
            <span style={{ color: "#4CAF50", fontSize: "0.85rem", fontFamily: "var(--app-font-mono)" }}>
              Saved successfully
            </span>
          )}
        </div>
      </div>
    </form>
  );
}

function ProjectsTab() {
  const { data: projects } = useListProjects();
  const createProject = useCreateProject();
  const updateProject = useUpdateProject();
  const deleteProject = useDeleteProject();
  const qc = useQueryClient();

  const emptyForm = {
    title: "",
    description: "",
    techStackStr: "",
    githubUrl: "",
    demoUrl: "",
    category: "NLP",
    featured: false,
  };

  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        title: form.title,
        description: form.description,
        techStack: form.techStackStr.split(",").map((s) => s.trim()).filter(Boolean),
        githubUrl: form.githubUrl || undefined,
        demoUrl: form.demoUrl || undefined,
        category: form.category,
        featured: form.featured,
      };
      if (editId !== null) {
        await updateProject.mutateAsync({ id: editId, data: payload });
      } else {
        await createProject.mutateAsync({ data: payload });
      }
      qc.invalidateQueries({ queryKey: getListProjectsQueryKey() });
      setForm(emptyForm);
      setEditId(null);
      setShowForm(false);
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (p: NonNullable<typeof projects>[number]) => {
    setForm({
      title: p.title,
      description: p.description,
      techStackStr: p.techStack.join(", "),
      githubUrl: p.githubUrl ?? "",
      demoUrl: p.demoUrl ?? "",
      category: p.category,
      featured: p.featured,
    });
    setEditId(p.id);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this project?")) return;
    await deleteProject.mutateAsync({ id });
    qc.invalidateQueries({ queryKey: getListProjectsQueryKey() });
  };

  const upd = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  return (
    <div>
      <div style={{ marginBottom: "20px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h2 style={{ fontSize: "1.1rem", fontWeight: 700, color: "#F5F0E8" }}>
          {projects?.length ?? 0} Projects
        </h2>
        <button
          onClick={() => { setForm(emptyForm); setEditId(null); setShowForm(!showForm); }}
          style={{
            padding: "8px 18px",
            background: showForm && editId === null ? "rgba(255,107,0,0.1)" : "#FF6B00",
            color: showForm && editId === null ? "#FF6B00" : "#000",
            border: showForm && editId === null ? "1px solid rgba(255,107,0,0.3)" : "none",
            borderRadius: "7px",
            fontSize: "0.85rem",
            fontWeight: 700,
            cursor: "pointer",
          }}
        >
          {showForm && editId === null ? "Cancel" : "+ Add Project"}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit}>
          <div
            style={{
              background: "#111",
              border: "1px solid rgba(255,107,0,0.2)",
              borderRadius: "12px",
              padding: "24px",
              marginBottom: "24px",
              display: "grid",
              gap: "16px",
            }}
          >
            <h3 style={{ fontSize: "0.95rem", fontWeight: 700, color: "#FF6B00", margin: 0 }}>
              {editId !== null ? "Edit Project" : "New Project"}
            </h3>
            <div>
              {label("Title")}
              <input style={inputStyle()} value={form.title} onChange={upd("title")} placeholder="Project title" required />
            </div>
            <div>
              {label("Description")}
              <textarea style={{ ...inputStyle(), minHeight: "100px", resize: "vertical" }} value={form.description} onChange={upd("description")} placeholder="Describe the project..." required />
            </div>
            <div>
              {label("Tech Stack (comma-separated)")}
              <input style={inputStyle()} value={form.techStackStr} onChange={upd("techStackStr")} placeholder="Python, PyTorch, FastAPI, ..." />
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
              <div>
                {label("Category")}
                <select style={inputStyle()} value={form.category} onChange={upd("category")}>
                  {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div style={{ display: "flex", alignItems: "flex-end", gap: "10px", paddingBottom: "2px" }}>
                <label style={{ display: "flex", alignItems: "center", gap: "10px", cursor: "pointer" }}>
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) => setForm((f) => ({ ...f, featured: e.target.checked }))}
                    style={{ accentColor: "#FF6B00", width: "16px", height: "16px" }}
                  />
                  <span style={{ fontSize: "0.88rem", color: "rgba(245,240,232,0.65)" }}>Featured</span>
                </label>
              </div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
              <div>
                {label("GitHub URL")}
                <input style={inputStyle()} value={form.githubUrl} onChange={upd("githubUrl")} placeholder="https://github.com/..." />
              </div>
              <div>
                {label("Demo URL")}
                <input style={inputStyle()} value={form.demoUrl} onChange={upd("demoUrl")} placeholder="https://..." />
              </div>
            </div>
            <div style={{ display: "flex", gap: "12px" }}>
              <button
                type="submit"
                disabled={saving}
                style={{
                  padding: "10px 22px",
                  background: saving ? "rgba(255,107,0,0.4)" : "#FF6B00",
                  color: "#000",
                  border: "none",
                  borderRadius: "7px",
                  fontSize: "0.88rem",
                  fontWeight: 700,
                  cursor: saving ? "not-allowed" : "pointer",
                }}
              >
                {saving ? "Saving..." : editId !== null ? "Update" : "Create"}
              </button>
              <button
                type="button"
                onClick={() => { setShowForm(false); setEditId(null); setForm(emptyForm); }}
                style={{
                  padding: "10px 22px",
                  background: "transparent",
                  color: "rgba(245,240,232,0.5)",
                  border: "1px solid rgba(255,255,255,0.1)",
                  borderRadius: "7px",
                  fontSize: "0.88rem",
                  cursor: "pointer",
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        </form>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        {(projects ?? []).map((p) => (
          <div
            key={p.id}
            style={{
              background: "#111",
              border: "1px solid rgba(255,255,255,0.07)",
              borderRadius: "10px",
              padding: "16px 20px",
              display: "flex",
              alignItems: "center",
              gap: "16px",
            }}
          >
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "4px" }}>
                <span style={{ fontSize: "0.95rem", fontWeight: 700, color: "#F5F0E8" }}>{p.title}</span>
                {p.featured && (
                  <span style={{ fontSize: "0.65rem", color: "#FF6B00", fontFamily: "var(--app-font-mono)", textTransform: "uppercase", letterSpacing: "0.08em" }}>
                    Featured
                  </span>
                )}
              </div>
              <span style={{ fontSize: "0.78rem", color: "rgba(245,240,232,0.35)", fontFamily: "var(--app-font-mono)" }}>
                {p.category} · {p.techStack.slice(0, 4).join(", ")}{p.techStack.length > 4 ? ", ..." : ""}
              </span>
            </div>
            <div style={{ display: "flex", gap: "8px" }}>
              <button
                onClick={() => startEdit(p)}
                style={{
                  padding: "6px 14px",
                  background: "transparent",
                  border: "1px solid rgba(255,107,0,0.25)",
                  borderRadius: "6px",
                  color: "#FF6B00",
                  fontSize: "0.82rem",
                  cursor: "pointer",
                  fontWeight: 600,
                }}
              >
                Edit
              </button>
              <button
                onClick={() => handleDelete(p.id)}
                style={{
                  padding: "6px 12px",
                  background: "transparent",
                  border: "1px solid rgba(255,68,68,0.2)",
                  borderRadius: "6px",
                  color: "rgba(255,68,68,0.6)",
                  fontSize: "0.82rem",
                  cursor: "pointer",
                }}
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function DocumentsTab() {
  const { data: documents } = useListDocuments();
  const deleteDoc = useDeleteDocument();
  const uploadDoc = useUploadDocument();
  const qc = useQueryClient();

  const [uploading, setUploading] = useState(false);
  const [uploadLabel, setUploadLabel] = useState("");
  const [uploadCategory, setUploadCategory] = useState("general");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadError, setUploadError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile || !uploadLabel.trim()) {
      setUploadError("Please select a file and provide a label.");
      return;
    }
    setUploadError("");
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", selectedFile);
      formData.append("label", uploadLabel);
      formData.append("category", uploadCategory);
      await uploadDoc.mutateAsync({ data: formData as unknown as { file: Blob; label: string; category?: string } });
      qc.invalidateQueries({ queryKey: getListDocumentsQueryKey() });
      setUploadLabel("");
      setUploadCategory("general");
      setSelectedFile(null);
      if (fileRef.current) fileRef.current.value = "";
    } catch {
      setUploadError("Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this document?")) return;
    await deleteDoc.mutateAsync({ id });
    qc.invalidateQueries({ queryKey: getListDocumentsQueryKey() });
  };

  return (
    <div>
      <div
        style={{
          background: "#111",
          border: "1px solid rgba(255,107,0,0.12)",
          borderRadius: "12px",
          padding: "24px",
          marginBottom: "24px",
        }}
      >
        <h3 style={{ fontSize: "0.95rem", fontWeight: 700, color: "#F5F0E8", marginBottom: "18px" }}>
          Upload Document
        </h3>
        <form onSubmit={handleUpload} style={{ display: "grid", gap: "12px" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
            <input
              style={inputStyle()}
              type="text"
              placeholder="Label"
              value={uploadLabel}
              onChange={(e) => setUploadLabel(e.target.value)}
            />
            <select style={inputStyle()} value={uploadCategory} onChange={(e) => setUploadCategory(e.target.value)}>
              {DOC_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <label style={{ cursor: "pointer" }}>
            <div style={{ padding: "12px 16px", background: "#0a0a0a", border: "1px dashed rgba(255,107,0,0.25)", borderRadius: "7px", fontSize: "0.85rem", color: selectedFile ? "#FF6B00" : "rgba(245,240,232,0.35)", fontFamily: "var(--app-font-mono)" }}>
              {selectedFile ? selectedFile.name : "Choose file..."}
            </div>
            <input ref={fileRef} type="file" style={{ display: "none" }} onChange={(e) => setSelectedFile(e.target.files?.[0] ?? null)} />
          </label>
          {uploadError && <p style={{ color: "#FF4444", fontSize: "0.82rem", fontFamily: "var(--app-font-mono)" }}>{uploadError}</p>}
          <button
            type="submit"
            disabled={uploading}
            style={{
              padding: "10px 22px",
              background: uploading ? "rgba(255,107,0,0.4)" : "#FF6B00",
              color: "#000",
              border: "none",
              borderRadius: "7px",
              fontSize: "0.88rem",
              fontWeight: 700,
              cursor: uploading ? "not-allowed" : "pointer",
              width: "fit-content",
            }}
          >
            {uploading ? "Uploading..." : "Upload"}
          </button>
        </form>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        {(documents ?? []).map((doc) => (
          <div
            key={doc.id}
            style={{
              background: "#111",
              border: "1px solid rgba(255,255,255,0.07)",
              borderRadius: "10px",
              padding: "14px 18px",
              display: "flex",
              alignItems: "center",
              gap: "12px",
            }}
          >
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: "0.92rem", fontWeight: 600, color: "#F5F0E8" }}>{doc.label}</div>
              <div style={{ fontSize: "0.75rem", color: "rgba(245,240,232,0.35)", fontFamily: "var(--app-font-mono)" }}>
                {doc.filename} · {doc.category}
              </div>
            </div>
            <button
              onClick={() => handleDelete(doc.id)}
              style={{
                padding: "6px 12px",
                background: "transparent",
                border: "1px solid rgba(255,68,68,0.2)",
                borderRadius: "6px",
                color: "rgba(255,68,68,0.6)",
                fontSize: "0.82rem",
                cursor: "pointer",
              }}
            >
              Delete
            </button>
          </div>
        ))}
        {(documents ?? []).length === 0 && (
          <div style={{ textAlign: "center", color: "rgba(245,240,232,0.3)", padding: "40px 0", fontFamily: "var(--app-font-mono)", fontSize: "0.85rem" }}>
            No documents uploaded yet.
          </div>
        )}
      </div>
    </div>
  );
}
