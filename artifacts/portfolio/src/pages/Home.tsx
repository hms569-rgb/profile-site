import { useGetProfile, useListProjects } from "@workspace/api-client-react";
import { Link } from "wouter";

export default function Home() {
  const { data: profile } = useGetProfile();
  const { data: projects } = useListProjects();

  const featured = projects?.filter((p) => p.featured) ?? [];

  return (
    <div style={{ minHeight: "100vh", background: "#0a0a0a" }}>
      {/* Hero */}
      <section
        style={{
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          padding: "80px 24px 60px",
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* Background glow */}
        <div
          style={{
            position: "absolute",
            top: "20%",
            left: "50%",
            transform: "translate(-50%,-50%)",
            width: "600px",
            height: "600px",
            background: "radial-gradient(circle, rgba(255,107,0,0.06) 0%, transparent 70%)",
            pointerEvents: "none",
          }}
        />

        <div style={{ maxWidth: "860px", width: "100%", textAlign: "center", position: "relative" }}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              padding: "6px 16px",
              border: "1px solid rgba(255,107,0,0.3)",
              borderRadius: "999px",
              background: "rgba(255,107,0,0.06)",
              marginBottom: "32px",
            }}
          >
            <span
              style={{
                width: "7px",
                height: "7px",
                borderRadius: "50%",
                background: "#FF6B00",
                boxShadow: "0 0 8px #FF6B00",
                display: "inline-block",
              }}
            />
            <span
              style={{
                fontFamily: "var(--app-font-mono)",
                fontSize: "0.78rem",
                color: "#FF8C00",
                letterSpacing: "0.08em",
                textTransform: "uppercase",
              }}
            >
              ML · AI · Engineer
            </span>
          </div>

          <h1
            style={{
              fontSize: "clamp(2.8rem, 7vw, 5.5rem)",
              fontWeight: 800,
              lineHeight: 1.05,
              letterSpacing: "-0.04em",
              color: "#F5F0E8",
              marginBottom: "16px",
            }}
          >
            {profile?.name ?? "Your Name"}
          </h1>

          <p
            style={{
              fontSize: "clamp(1rem, 2vw, 1.3rem)",
              color: "#FF6B00",
              fontWeight: 500,
              marginBottom: "28px",
              letterSpacing: "-0.01em",
            }}
          >
            {profile?.tagline ?? "Building intelligent systems at scale"}
          </p>

          <p
            style={{
              fontSize: "1rem",
              color: "rgba(245,240,232,0.6)",
              lineHeight: 1.7,
              maxWidth: "640px",
              margin: "0 auto 48px",
            }}
          >
            {profile?.bio ?? ""}
          </p>

          {/* Skills */}
          {profile?.skills && profile.skills.length > 0 && (
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "8px",
                justifyContent: "center",
                marginBottom: "56px",
              }}
            >
              {profile.skills.map((skill) => (
                <span key={skill} className="skill-tag">
                  {skill}
                </span>
              ))}
            </div>
          )}

          {/* CTAs */}
          <div style={{ display: "flex", gap: "16px", justifyContent: "center", flexWrap: "wrap" }}>
            <Link href="/projects">
              <button
                style={{
                  padding: "14px 32px",
                  background: "#FF6B00",
                  color: "#000",
                  border: "none",
                  borderRadius: "8px",
                  fontSize: "0.95rem",
                  fontWeight: 700,
                  cursor: "pointer",
                  letterSpacing: "-0.01em",
                  boxShadow: "0 0 24px rgba(255,107,0,0.3)",
                  transition: "all 0.2s",
                }}
                onMouseEnter={(e) => {
                  (e.target as HTMLButtonElement).style.background = "#FF8C00";
                  (e.target as HTMLButtonElement).style.boxShadow = "0 0 36px rgba(255,107,0,0.5)";
                }}
                onMouseLeave={(e) => {
                  (e.target as HTMLButtonElement).style.background = "#FF6B00";
                  (e.target as HTMLButtonElement).style.boxShadow = "0 0 24px rgba(255,107,0,0.3)";
                }}
              >
                View Projects
              </button>
            </Link>
            <Link href="/documents">
              <button
                style={{
                  padding: "14px 32px",
                  background: "transparent",
                  color: "#F5F0E8",
                  border: "1px solid rgba(245,240,232,0.2)",
                  borderRadius: "8px",
                  fontSize: "0.95rem",
                  fontWeight: 600,
                  cursor: "pointer",
                  letterSpacing: "-0.01em",
                  transition: "all 0.2s",
                }}
                onMouseEnter={(e) => {
                  const btn = e.currentTarget;
                  btn.style.borderColor = "rgba(255,107,0,0.4)";
                  btn.style.color = "#FF8C00";
                }}
                onMouseLeave={(e) => {
                  const btn = e.currentTarget;
                  btn.style.borderColor = "rgba(245,240,232,0.2)";
                  btn.style.color = "#F5F0E8";
                }}
              >
                Documents
              </button>
            </Link>
          </div>
        </div>
      </section>

      {/* Social links */}
      {(profile?.github || profile?.email || profile?.linkedin) && (
        <section
          style={{
            borderTop: "1px solid rgba(255,107,0,0.08)",
            padding: "32px 24px",
            display: "flex",
            justifyContent: "center",
            gap: "32px",
            background: "#0a0a0a",
          }}
        >
          {profile.github && (
            <a
              href={profile.github.startsWith("http") ? profile.github : `https://${profile.github}`}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                fontFamily: "var(--app-font-mono)",
                fontSize: "0.85rem",
                color: "rgba(245,240,232,0.5)",
                textDecoration: "none",
                transition: "color 0.2s",
              }}
              onMouseEnter={(e) => ((e.target as HTMLAnchorElement).style.color = "#FF6B00")}
              onMouseLeave={(e) => ((e.target as HTMLAnchorElement).style.color = "rgba(245,240,232,0.5)")}
            >
              GitHub →
            </a>
          )}
          {profile.linkedin && (
            <a
              href={profile.linkedin.startsWith("http") ? profile.linkedin : `https://${profile.linkedin}`}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                fontFamily: "var(--app-font-mono)",
                fontSize: "0.85rem",
                color: "rgba(245,240,232,0.5)",
                textDecoration: "none",
                transition: "color 0.2s",
              }}
              onMouseEnter={(e) => ((e.target as HTMLAnchorElement).style.color = "#FF6B00")}
              onMouseLeave={(e) => ((e.target as HTMLAnchorElement).style.color = "rgba(245,240,232,0.5)")}
            >
              LinkedIn →
            </a>
          )}
          {profile.email && (
            <a
              href={`mailto:${profile.email}`}
              style={{
                fontFamily: "var(--app-font-mono)",
                fontSize: "0.85rem",
                color: "rgba(245,240,232,0.5)",
                textDecoration: "none",
                transition: "color 0.2s",
              }}
              onMouseEnter={(e) => ((e.target as HTMLAnchorElement).style.color = "#FF6B00")}
              onMouseLeave={(e) => ((e.target as HTMLAnchorElement).style.color = "rgba(245,240,232,0.5)")}
            >
              Email →
            </a>
          )}
        </section>
      )}

      {/* Featured Projects */}
      {featured.length > 0 && (
        <section style={{ padding: "80px 24px", maxWidth: "1200px", margin: "0 auto" }}>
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
              Featured Work
            </span>
            <h2
              style={{
                fontSize: "2rem",
                fontWeight: 700,
                color: "#F5F0E8",
                letterSpacing: "-0.03em",
              }}
            >
              Selected Projects
            </h2>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))",
              gap: "20px",
            }}
          >
            {featured.map((project) => (
              <div
                key={project.id}
                className="card-hover"
                style={{
                  background: "#111",
                  border: "1px solid rgba(255,107,0,0.12)",
                  borderRadius: "12px",
                  padding: "28px",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "12px" }}>
                  <span
                    style={{
                      fontFamily: "var(--app-font-mono)",
                      fontSize: "0.7rem",
                      color: "#FF6B00",
                      textTransform: "uppercase",
                      letterSpacing: "0.1em",
                      background: "rgba(255,107,0,0.08)",
                      border: "1px solid rgba(255,107,0,0.2)",
                      padding: "2px 8px",
                      borderRadius: "4px",
                    }}
                  >
                    {project.category}
                  </span>
                  <div style={{ display: "flex", gap: "8px" }}>
                    {project.githubUrl && (
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          fontSize: "0.78rem",
                          color: "rgba(245,240,232,0.4)",
                          textDecoration: "none",
                          transition: "color 0.2s",
                        }}
                        onMouseEnter={(e) => ((e.target as HTMLAnchorElement).style.color = "#FF6B00")}
                        onMouseLeave={(e) => ((e.target as HTMLAnchorElement).style.color = "rgba(245,240,232,0.4)")}
                      >
                        GitHub
                      </a>
                    )}
                    {project.demoUrl && (
                      <a
                        href={project.demoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          fontSize: "0.78rem",
                          color: "rgba(245,240,232,0.4)",
                          textDecoration: "none",
                          transition: "color 0.2s",
                        }}
                        onMouseEnter={(e) => ((e.target as HTMLAnchorElement).style.color = "#FF6B00")}
                        onMouseLeave={(e) => ((e.target as HTMLAnchorElement).style.color = "rgba(245,240,232,0.4)")}
                      >
                        Demo
                      </a>
                    )}
                  </div>
                </div>

                <h3
                  style={{
                    fontSize: "1.1rem",
                    fontWeight: 700,
                    color: "#F5F0E8",
                    marginBottom: "10px",
                    letterSpacing: "-0.02em",
                  }}
                >
                  {project.title}
                </h3>

                <p
                  style={{
                    fontSize: "0.875rem",
                    color: "rgba(245,240,232,0.55)",
                    lineHeight: 1.6,
                    marginBottom: "20px",
                  }}
                >
                  {project.description}
                </p>

                <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                  {project.techStack.map((t) => (
                    <span key={t} className="tech-badge">{t}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div style={{ marginTop: "40px", textAlign: "center" }}>
            <Link href="/projects">
              <button
                style={{
                  padding: "12px 28px",
                  background: "transparent",
                  color: "#FF6B00",
                  border: "1px solid rgba(255,107,0,0.3)",
                  borderRadius: "8px",
                  fontSize: "0.9rem",
                  fontWeight: 600,
                  cursor: "pointer",
                  transition: "all 0.2s",
                }}
                onMouseEnter={(e) => {
                  const btn = e.currentTarget;
                  btn.style.background = "rgba(255,107,0,0.08)";
                  btn.style.borderColor = "rgba(255,107,0,0.5)";
                }}
                onMouseLeave={(e) => {
                  const btn = e.currentTarget;
                  btn.style.background = "transparent";
                  btn.style.borderColor = "rgba(255,107,0,0.3)";
                }}
              >
                All Projects
              </button>
            </Link>
          </div>
        </section>
      )}
    </div>
  );
}
