import { useListProjects, useDeleteProject } from "@workspace/api-client-react";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { getListProjectsQueryKey } from "@workspace/api-client-react";

const CATEGORIES = ["All", "NLP", "Computer Vision", "MLOps", "Reinforcement Learning", "Other"];

export default function Projects() {
  const { data: projects, isLoading } = useListProjects();
  const [filter, setFilter] = useState("All");

  const filtered = projects?.filter((p) =>
    filter === "All" ? true : p.category === filter
  ) ?? [];

  const existingCategories = Array.from(new Set(projects?.map((p) => p.category) ?? []));
  const tabs = ["All", ...existingCategories.filter((c) => c !== "All")];

  return (
    <div style={{ minHeight: "100vh", background: "#0a0a0a", padding: "60px 24px" }}>
      <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
        {/* Header */}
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
            Portfolio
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
            Projects
          </h1>
          <p style={{ fontSize: "1rem", color: "rgba(245,240,232,0.5)", maxWidth: "560px" }}>
            A collection of ML/AI projects spanning NLP, computer vision, and production MLOps systems.
          </p>
        </div>

        {/* Category filter */}
        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "40px" }}>
          {tabs.map((cat) => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              style={{
                padding: "7px 18px",
                borderRadius: "6px",
                fontSize: "0.85rem",
                fontWeight: 500,
                cursor: "pointer",
                border: filter === cat ? "1px solid rgba(255,107,0,0.5)" : "1px solid rgba(255,255,255,0.08)",
                background: filter === cat ? "rgba(255,107,0,0.1)" : "transparent",
                color: filter === cat ? "#FF8C00" : "rgba(245,240,232,0.5)",
                transition: "all 0.2s",
                fontFamily: "var(--app-font-mono)",
              }}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Projects grid */}
        {isLoading ? (
          <div style={{ textAlign: "center", color: "rgba(245,240,232,0.3)", padding: "80px 0", fontFamily: "var(--app-font-mono)" }}>
            Loading projects...
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: "center", color: "rgba(245,240,232,0.3)", padding: "80px 0" }}>
            <p style={{ fontSize: "1rem" }}>No projects in this category yet.</p>
            <p style={{ fontSize: "0.85rem", marginTop: "8px", fontFamily: "var(--app-font-mono)" }}>
              Add projects from the Admin page.
            </p>
          </div>
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))",
              gap: "20px",
            }}
          >
            {filtered.map((project) => (
              <div
                key={project.id}
                className="card-hover"
                style={{
                  background: "#111",
                  border: project.featured
                    ? "1px solid rgba(255,107,0,0.25)"
                    : "1px solid rgba(255,255,255,0.07)",
                  borderRadius: "12px",
                  padding: "28px",
                  position: "relative",
                }}
              >
                {project.featured && (
                  <span
                    style={{
                      position: "absolute",
                      top: "16px",
                      right: "16px",
                      fontFamily: "var(--app-font-mono)",
                      fontSize: "0.65rem",
                      letterSpacing: "0.1em",
                      textTransform: "uppercase",
                      color: "#FF6B00",
                      background: "rgba(255,107,0,0.08)",
                      border: "1px solid rgba(255,107,0,0.2)",
                      padding: "2px 7px",
                      borderRadius: "4px",
                    }}
                  >
                    Featured
                  </span>
                )}

                <div style={{ marginBottom: "12px" }}>
                  <span
                    style={{
                      fontFamily: "var(--app-font-mono)",
                      fontSize: "0.7rem",
                      color: "rgba(245,240,232,0.4)",
                      textTransform: "uppercase",
                      letterSpacing: "0.1em",
                    }}
                  >
                    {project.category}
                  </span>
                </div>

                <h3
                  style={{
                    fontSize: "1.1rem",
                    fontWeight: 700,
                    color: "#F5F0E8",
                    marginBottom: "12px",
                    letterSpacing: "-0.02em",
                  }}
                >
                  {project.title}
                </h3>

                <p
                  style={{
                    fontSize: "0.875rem",
                    color: "rgba(245,240,232,0.55)",
                    lineHeight: 1.65,
                    marginBottom: "20px",
                  }}
                >
                  {project.description}
                </p>

                <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", marginBottom: "20px" }}>
                  {project.techStack.map((t) => (
                    <span key={t} className="tech-badge">{t}</span>
                  ))}
                </div>

                <div style={{ display: "flex", gap: "12px" }}>
                  {project.githubUrl && (
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        fontSize: "0.82rem",
                        color: "rgba(245,240,232,0.45)",
                        textDecoration: "none",
                        fontFamily: "var(--app-font-mono)",
                        transition: "color 0.2s",
                      }}
                      onMouseEnter={(e) => ((e.target as HTMLAnchorElement).style.color = "#FF6B00")}
                      onMouseLeave={(e) => ((e.target as HTMLAnchorElement).style.color = "rgba(245,240,232,0.45)")}
                    >
                      GitHub →
                    </a>
                  )}
                  {project.demoUrl && (
                    <a
                      href={project.demoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        fontSize: "0.82rem",
                        color: "rgba(245,240,232,0.45)",
                        textDecoration: "none",
                        fontFamily: "var(--app-font-mono)",
                        transition: "color 0.2s",
                      }}
                      onMouseEnter={(e) => ((e.target as HTMLAnchorElement).style.color = "#FF6B00")}
                      onMouseLeave={(e) => ((e.target as HTMLAnchorElement).style.color = "rgba(245,240,232,0.45)")}
                    >
                      Live Demo →
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
