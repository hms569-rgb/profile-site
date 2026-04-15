import { useListDocuments, useDeleteDocument, useUploadDocument } from "@workspace/api-client-react";
import { getListDocumentsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useState, useRef } from "react";

const CATEGORIES = ["general", "resume", "paper", "notebook", "other"];

function fileIcon(filename: string) {
  const ext = filename.split(".").pop()?.toLowerCase() ?? "";
  if (["pdf"].includes(ext)) return "PDF";
  if (["ipynb"].includes(ext)) return "IPYNB";
  if (["doc", "docx"].includes(ext)) return "DOC";
  if (["ppt", "pptx"].includes(ext)) return "PPT";
  if (["csv", "xlsx", "xls"].includes(ext)) return "DATA";
  if (["py"].includes(ext)) return "PY";
  if (["md"].includes(ext)) return "MD";
  return "FILE";
}

export default function Documents() {
  const { data: documents, isLoading } = useListDocuments();
  const deleteMut = useDeleteDocument();
  const uploadMut = useUploadDocument();
  const queryClient = useQueryClient();

  const [uploading, setUploading] = useState(false);
  const [uploadLabel, setUploadLabel] = useState("");
  const [uploadCategory, setUploadCategory] = useState("general");
  const [uploadError, setUploadError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [filterCat, setFilterCat] = useState("all");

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
      await uploadMut.mutateAsync({ data: formData as unknown as { file: Blob; label: string; category?: string } });
      queryClient.invalidateQueries({ queryKey: getListDocumentsQueryKey() });
      setUploadLabel("");
      setUploadCategory("general");
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
    } catch (err) {
      setUploadError("Upload failed. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id: number) => {
    await deleteMut.mutateAsync({ id });
    queryClient.invalidateQueries({ queryKey: getListDocumentsQueryKey() });
  };

  const allCategories = Array.from(new Set(documents?.map((d) => d.category) ?? []));
  const tabs = ["all", ...allCategories];
  const filtered = documents?.filter((d) => filterCat === "all" ? true : d.category === filterCat) ?? [];

  return (
    <div style={{ minHeight: "100vh", background: "#0a0a0a", padding: "60px 24px" }}>
      <div style={{ maxWidth: "900px", margin: "0 auto" }}>
        <div style={{ marginBottom: "48px" }}>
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
            Resources
          </span>
          <h1
            style={{
              fontSize: "2.5rem",
              fontWeight: 800,
              color: "#F5F0E8",
              letterSpacing: "-0.04em",
              marginBottom: "16px",
            }}
          >
            Documents
          </h1>
          <p style={{ fontSize: "1rem", color: "rgba(245,240,232,0.5)" }}>
            Resume, research papers, notebooks, and other resources available for download.
          </p>
        </div>

        {/* Upload Form */}
        <div
          style={{
            background: "#111",
            border: "1px solid rgba(255,107,0,0.15)",
            borderRadius: "12px",
            padding: "28px",
            marginBottom: "40px",
          }}
        >
          <h2
            style={{
              fontSize: "1rem",
              fontWeight: 700,
              color: "#F5F0E8",
              marginBottom: "20px",
              letterSpacing: "-0.01em",
            }}
          >
            Upload a Document
          </h2>
          <form onSubmit={handleUpload}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginBottom: "12px" }}>
              <input
                type="text"
                placeholder="Label (e.g. Resume 2025)"
                value={uploadLabel}
                onChange={(e) => setUploadLabel(e.target.value)}
                style={{
                  background: "#0a0a0a",
                  border: "1px solid rgba(255,255,255,0.1)",
                  borderRadius: "7px",
                  padding: "10px 14px",
                  color: "#F5F0E8",
                  fontSize: "0.9rem",
                  outline: "none",
                  width: "100%",
                }}
              />
              <select
                value={uploadCategory}
                onChange={(e) => setUploadCategory(e.target.value)}
                style={{
                  background: "#0a0a0a",
                  border: "1px solid rgba(255,255,255,0.1)",
                  borderRadius: "7px",
                  padding: "10px 14px",
                  color: "#F5F0E8",
                  fontSize: "0.9rem",
                  outline: "none",
                  width: "100%",
                  cursor: "pointer",
                }}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div style={{ marginBottom: "12px" }}>
              <label
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "12px",
                  padding: "12px 16px",
                  background: "#0a0a0a",
                  border: "1px dashed rgba(255,107,0,0.25)",
                  borderRadius: "7px",
                  cursor: "pointer",
                  transition: "border-color 0.2s",
                }}
              >
                <span style={{ fontSize: "0.85rem", color: "#FF6B00", fontFamily: "var(--app-font-mono)" }}>
                  {selectedFile ? selectedFile.name : "Choose file..."}
                </span>
                <input
                  ref={fileInputRef}
                  type="file"
                  style={{ display: "none" }}
                  onChange={(e) => setSelectedFile(e.target.files?.[0] ?? null)}
                />
                {!selectedFile && (
                  <span style={{ fontSize: "0.8rem", color: "rgba(245,240,232,0.35)" }}>
                    PDF, DOCX, IPYNB, CSV, etc.
                  </span>
                )}
              </label>
            </div>
            {uploadError && (
              <p style={{ color: "#FF4444", fontSize: "0.82rem", marginBottom: "10px", fontFamily: "var(--app-font-mono)" }}>
                {uploadError}
              </p>
            )}
            <button
              type="submit"
              disabled={uploading}
              style={{
                padding: "10px 24px",
                background: uploading ? "rgba(255,107,0,0.4)" : "#FF6B00",
                color: "#000",
                border: "none",
                borderRadius: "7px",
                fontSize: "0.88rem",
                fontWeight: 700,
                cursor: uploading ? "not-allowed" : "pointer",
                transition: "all 0.2s",
              }}
            >
              {uploading ? "Uploading..." : "Upload"}
            </button>
          </form>
        </div>

        {/* Category filter */}
        {tabs.length > 1 && (
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "28px" }}>
            {tabs.map((cat) => (
              <button
                key={cat}
                onClick={() => setFilterCat(cat)}
                style={{
                  padding: "6px 16px",
                  borderRadius: "6px",
                  fontSize: "0.82rem",
                  fontWeight: 500,
                  cursor: "pointer",
                  border: filterCat === cat ? "1px solid rgba(255,107,0,0.5)" : "1px solid rgba(255,255,255,0.08)",
                  background: filterCat === cat ? "rgba(255,107,0,0.1)" : "transparent",
                  color: filterCat === cat ? "#FF8C00" : "rgba(245,240,232,0.5)",
                  transition: "all 0.2s",
                  fontFamily: "var(--app-font-mono)",
                }}
              >
                {cat}
              </button>
            ))}
          </div>
        )}

        {/* Document list */}
        {isLoading ? (
          <div style={{ textAlign: "center", color: "rgba(245,240,232,0.3)", padding: "60px 0", fontFamily: "var(--app-font-mono)" }}>
            Loading...
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: "center", color: "rgba(245,240,232,0.3)", padding: "60px 0" }}>
            <p style={{ fontSize: "1rem" }}>No documents uploaded yet.</p>
            <p style={{ fontSize: "0.85rem", marginTop: "8px", fontFamily: "var(--app-font-mono)" }}>
              Use the form above to upload your first document.
            </p>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {filtered.map((doc) => (
              <div
                key={doc.id}
                className="card-hover"
                style={{
                  background: "#111",
                  border: "1px solid rgba(255,255,255,0.07)",
                  borderRadius: "10px",
                  padding: "18px 22px",
                  display: "flex",
                  alignItems: "center",
                  gap: "16px",
                }}
              >
                <div
                  style={{
                    width: "48px",
                    height: "48px",
                    background: "rgba(255,107,0,0.08)",
                    border: "1px solid rgba(255,107,0,0.2)",
                    borderRadius: "8px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontFamily: "var(--app-font-mono)",
                    fontSize: "0.6rem",
                    fontWeight: 700,
                    color: "#FF6B00",
                    letterSpacing: "0.05em",
                    flexShrink: 0,
                  }}
                >
                  {fileIcon(doc.filename)}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: "0.95rem", fontWeight: 600, color: "#F5F0E8", marginBottom: "4px" }}>
                    {doc.label}
                  </div>
                  <div style={{ fontSize: "0.78rem", color: "rgba(245,240,232,0.38)", fontFamily: "var(--app-font-mono)" }}>
                    {doc.filename} · {doc.category}
                    {doc.uploadedAt && ` · ${new Date(doc.uploadedAt).toLocaleDateString()}`}
                  </div>
                </div>
                <div style={{ display: "flex", gap: "12px", flexShrink: 0 }}>
                  <a
                    href={doc.url}
                    download={doc.filename}
                    style={{
                      padding: "7px 16px",
                      background: "rgba(255,107,0,0.1)",
                      border: "1px solid rgba(255,107,0,0.25)",
                      borderRadius: "6px",
                      color: "#FF6B00",
                      fontSize: "0.82rem",
                      fontWeight: 600,
                      textDecoration: "none",
                      transition: "all 0.2s",
                      fontFamily: "var(--app-font-mono)",
                    }}
                    onMouseEnter={(e) => {
                      const el = e.currentTarget;
                      el.style.background = "rgba(255,107,0,0.2)";
                    }}
                    onMouseLeave={(e) => {
                      const el = e.currentTarget;
                      el.style.background = "rgba(255,107,0,0.1)";
                    }}
                  >
                    Download
                  </a>
                  <button
                    onClick={() => handleDelete(doc.id)}
                    style={{
                      padding: "7px 12px",
                      background: "transparent",
                      border: "1px solid rgba(255,68,68,0.2)",
                      borderRadius: "6px",
                      color: "rgba(255,68,68,0.6)",
                      fontSize: "0.82rem",
                      cursor: "pointer",
                      transition: "all 0.2s",
                    }}
                    onMouseEnter={(e) => {
                      const btn = e.currentTarget;
                      btn.style.borderColor = "rgba(255,68,68,0.5)";
                      btn.style.color = "#FF4444";
                    }}
                    onMouseLeave={(e) => {
                      const btn = e.currentTarget;
                      btn.style.borderColor = "rgba(255,68,68,0.2)";
                      btn.style.color = "rgba(255,68,68,0.6)";
                    }}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
