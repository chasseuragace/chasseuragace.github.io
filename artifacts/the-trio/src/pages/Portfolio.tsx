import { useEffect, useState } from "react";
import { PageLayout } from "@/layouts/PageLayout";
import { ScrollReveal } from "@/components/ScrollReveal";
import { S, PAD } from "@/lib/styles";
import content from "@/data/content.json";

const portfolio = content.portfolio;

interface Project {
  title: string;
  description: string;
  url: string;
  imageUrl: string;
}

interface CaseStudyItem {
  number: string;
  label: string;
  body: string;
}

interface Category {
  id: string;
  tabLabel: string;
  caseStudy: {
    label: string;
    heading: string[];
    items: CaseStudyItem[];
    cover?: string;
    coverCaption?: string;
  };
  projects: Project[];
  experience?: { title: string; sections: { label: string; body: string; url?: string; linkLabel?: string; links?: { url: string; label: string }[] }[] };
  architecture: {
    title: string;
    description: string;
    nodes: string[];
    note: string;
    details?: { label: string; body: string }[];
    diagram?: string;
  };
}

function ProjectCard({ project }: { project: Project }) {
  const [hovered, setHovered] = useState(false);
  const hasImage = !!project.imageUrl;
  const hasUrl = !!project.url;

  const Tag = hasUrl ? "a" : "div";
  const linkProps = hasUrl
    ? { href: project.url, target: "_blank", rel: "noopener noreferrer" }
    : {};

  return (
    <Tag
      {...linkProps}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: "block",
        textDecoration: "none",
        background: S.bgPrimary,
        border: "none",
        overflow: "hidden",
        transition: "border-color 200ms ease",
        cursor: hasUrl ? "pointer" : "default",
      }}
    >
      <div
        style={{
          width: "100%",
          aspectRatio: "16 / 10",
          background: S.bgPrimary,
          overflow: "hidden",
          position: "relative",
        }}
      >
        {hasImage ? (
          <img
            src={project.imageUrl}
            alt={project.title}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        ) : (
          <div
            style={{
              width: "100%",
              height: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: S.mono,
              fontSize: "13px",
              color: S.textGhost,
            }}
          >
            {project.title}
          </div>
        )}
      </div>

      <div style={{ padding: "20px 0 0" }}>
        <h3
          style={{
            fontFamily: S.serif,
            fontSize: "22px",
            color: S.textPrimary,
            marginBottom: "8px",
            lineHeight: 1.2,
          }}
        >
          {project.title}
        </h3>
        <p
          style={{
            fontFamily: S.mono,
            fontSize: "14px",
            lineHeight: 1.7,
            color: S.textSecondary,
          }}
        >
          {project.description}
        </p>
      </div>
    </Tag>
  );
}

function CaseStudy({ caseStudy }: { caseStudy: Category["caseStudy"] }) {
  return (
    <div>
      <p
        style={{
          fontFamily: S.mono,
          fontSize: "11px",
          letterSpacing: "0.12em",
          textTransform: "uppercase",
          color: S.accent,
          marginBottom: "16px",
        }}
      >
        {caseStudy.label}
      </p>
      <h3
        style={{
          fontFamily: S.serif,
          fontSize: "clamp(26px, 3.2vw, 40px)",
          lineHeight: 1.15,
          color: S.textPrimary,
          marginBottom: "40px",
        }}
      >
        {caseStudy.heading.map((line, i) => (
          <span key={i} style={{ display: "block" }}>{line}</span>
        ))}
      </h3>

      {caseStudy.cover && (
        <figure style={{ margin: "0 0 40px", maxWidth: "1000px" }}>
          <img src={caseStudy.cover} alt={caseStudy.coverCaption ?? "Project preview"} style={{ display: "block", width: "100%", height: "auto", border: `1px solid ${S.bgBorder}` }} />
          {caseStudy.coverCaption && <figcaption style={{ fontFamily: S.mono, fontSize: "12px", color: S.textSecondary, marginTop: "12px" }}>{caseStudy.coverCaption}</figcaption>}
        </figure>
      )}

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "minmax(0, 1fr)",
          maxWidth: "760px",
          gap: "28px",
          marginBottom: "64px",
        }}
        className="case-study-grid"
      >
        {caseStudy.items.map((item) => (
          <div key={item.number} style={{ borderTop: `1px solid ${S.bgBorder}`, paddingTop: "18px" }}>
            <p style={{ fontFamily: S.mono, fontSize: "12px", color: S.accent, marginBottom: "14px" }}>
              {item.number} / {item.label}
            </p>
            <p style={{ fontFamily: S.serif, fontSize: "16px", lineHeight: 1.75, color: S.textPrimary }}>
              {item.body}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

function MermaidDiagram({ source }: { source: string }) {
  const [svg, setSvg] = useState("");
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setSvg("");
    setError(false);
    async function render() {
      try {
        const { default: mermaid } = await import("mermaid");
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: "strict",
          theme: "base",
          themeVariables: {
            background: "#141310",
            primaryColor: "#24221e",
            primaryTextColor: "#c5bfb3",
            primaryBorderColor: "#655b49",
            lineColor: "#a08d6b",
            secondaryColor: "#1b1a17",
            tertiaryColor: "#1b1a17",
            clusterBkg: "#191815",
            clusterBorder: "#403a30",
            fontFamily: "DM Mono, monospace",
          },
          flowchart: { useMaxWidth: false, curve: "basis" },
        });
        const result = await mermaid.render(`architecture-${crypto.randomUUID()}`, source);
        if (!cancelled) setSvg(result.svg);
      } catch {
        if (!cancelled) setError(true);
      }
    }
    void render();
    return () => { cancelled = true; };
  }, [source]);

  return (
    <figure style={{ margin: "0 0 24px", border: `1px solid ${S.bgBorder}`, background: S.bgPrimary, padding: "clamp(12px, 3vw, 28px)" }}>
      <figcaption style={{ fontFamily: S.mono, fontSize: "12px", color: S.accent, marginBottom: "20px" }}>
        System architecture
      </figcaption>
      {error ? <p style={{ color: S.textSecondary }}>Diagram unavailable. The architecture description below remains available.</p>
        : svg ? <div className="mermaid-diagram" role="img" aria-label="System architecture flow diagram" dangerouslySetInnerHTML={{ __html: svg }} />
        : <p style={{ color: S.textSecondary }}>Loading diagram…</p>}
    </figure>
  );
}

function Architecture({ architecture }: { architecture: Category["architecture"] }) {
  return (
    <section style={{ maxWidth: "900px", marginBottom: "64px" }}>
      <p style={{ fontFamily: S.mono, fontSize: "12px", color: S.accent, marginBottom: "16px" }}>
        Architecture
      </p>
      <h3 style={{ fontFamily: S.serif, fontSize: "clamp(26px, 3.2vw, 40px)", color: S.textPrimary, marginBottom: "20px" }}>
        {architecture.title}
      </h3>
      <p style={{ fontFamily: S.serif, fontSize: "17px", lineHeight: 1.75, color: S.textPrimary, maxWidth: "760px", marginBottom: "32px" }}>
        {architecture.description}
      </p>
      {architecture.diagram ? <MermaidDiagram source={architecture.diagram} /> : (
      <ol aria-label="Architecture flow" style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "12px", listStyle: "none", padding: 0 }}>
        {architecture.nodes.map((node, index) => (
          <li key={node} style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            {index > 0 && <span aria-hidden="true" style={{ color: S.accent }}>→</span>}
            <span style={{ display: "block", border: `1px solid ${S.bgBorder}`, background: S.bgSurface, padding: "18px 22px", fontFamily: S.mono, fontSize: "14px", color: S.textPrimary }}>
              {node}
            </span>
          </li>
        ))}
      </ol>
      )}
      <p style={{ fontFamily: S.serif, fontSize: "16px", lineHeight: 1.7, color: S.textSecondary, marginTop: "24px" }}>
        {architecture.note}
      </p>
      {architecture.details?.map((detail) => (
        <div key={detail.label} style={{ borderTop: `1px solid ${S.bgBorder}`, marginTop: "28px", paddingTop: "20px", maxWidth: "760px" }}>
          <h4 style={{ fontFamily: S.mono, fontSize: "13px", color: S.accent, marginBottom: "10px" }}>{detail.label}</h4>
          <p style={{ fontFamily: S.serif, fontSize: "16px", lineHeight: 1.75, color: S.textPrimary }}>{detail.body}</p>
        </div>
      ))}
    </section>
  );
}

export default function Portfolio() {
  const categories = portfolio.categories as Category[];
  const [activeIndex, setActiveIndex] = useState(0);
  const active = categories[activeIndex];
  const views = active.experience ? ["casestudy", "architecture", "experience"] as const : ["casestudy", "architecture"] as const;
  const [view, setView] = useState<"casestudy" | "architecture" | "experience">("casestudy");

  return (
    <PageLayout>
      {/* Trio-level portfolio */}
      <section
        style={{
          minHeight: "100vh",
          paddingTop: "140px",
          paddingBottom: "80px",
          paddingLeft: PAD,
          paddingRight: PAD,
          background: S.bgPrimary,
        }}
      >
        <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
          <ScrollReveal>
            <p
              style={{
                fontFamily: S.mono,
                fontSize: "11px",
                letterSpacing: "0.12em",
                textTransform: "uppercase",
                color: S.textSecondary,
                marginBottom: "16px",
              }}
            >
              {portfolio.label}
            </p>
            <h2
              style={{
                fontFamily: S.serif,
                fontSize: "clamp(32px, 4vw, 52px)",
                lineHeight: 1.15,
                color: S.textPrimary,
                marginBottom: "16px",
              }}
            >
              {portfolio.heading.map((line, i) => (
                <span key={i} style={{ display: "block" }}>{line}</span>
              ))}
            </h2>
            <p
              style={{
                fontFamily: S.mono,
                fontSize: "15px",
                lineHeight: 1.7,
                color: S.textSecondary,
                maxWidth: "560px",
                marginBottom: "56px",
              }}
            >
              {portfolio.subheading}
            </p>
          </ScrollReveal>

          <div
              style={{
                display: "flex",
                gap: "8px",
                borderBottom: `1px solid ${S.bgBorder}`,
                marginBottom: "56px",
                flexWrap: "wrap",
              }}
              role="tablist"
              aria-label="Portfolio categories"
            >
              {categories.map((category, i) => {
                const isActive = i === activeIndex;
                return (
                  <button
                    key={category.id}
                    role="tab"
                    aria-selected={isActive}
                    tabIndex={isActive ? 0 : -1}
                    onKeyDown={(event) => {
                      const next = event.key === "ArrowRight" ? (i + 1) % categories.length
                        : event.key === "ArrowLeft" ? (i + categories.length - 1) % categories.length
                        : event.key === "Home" ? 0
                        : event.key === "End" ? categories.length - 1 : -1;
                      if (next < 0) return;
                      event.preventDefault();
                      setActiveIndex(next);
                      if (!categories[next].experience) setView((current) => current === "experience" ? "casestudy" : current);
                      const tabs = event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>('[role="tab"]');
                      tabs?.[next]?.focus();
                    }}
                    onClick={() => {
                      setActiveIndex(i);
                      if (!category.experience && view === "experience") setView("casestudy");
                    }}
                    style={{
                      appearance: "none",
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                      fontFamily: S.mono,
                      fontSize: "12px",
                      letterSpacing: "0.1em",
                      textTransform: "uppercase",
                      color: isActive ? S.textPrimary : S.textSecondary,
                      padding: "14px 4px",
                      marginRight: "32px",
                      borderBottom: `2px solid ${isActive ? S.accent : "transparent"}`,
                      transition: "color 200ms ease, border-color 200ms ease",
                    }}
                  >
                    {category.tabLabel}
                  </button>
                );
              })}
            </div>

          <div role="tablist" aria-label="Category details" style={{ display: "flex", gap: "20px", marginBottom: "40px" }}>
            {views.map((item, index) => (
              <button
                key={item}
                id={`detail-${item}`}
                role="tab"
                aria-selected={view === item}
                aria-controls="portfolio-detail"
                tabIndex={view === item ? 0 : -1}
                onClick={() => setView(item)}
                onKeyDown={(event) => {
                  if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
                  event.preventDefault();
                  const nextIndex = event.key === "Home" ? 0 : event.key === "End" ? views.length - 1
                    : (index + (event.key === "ArrowRight" ? 1 : -1) + views.length) % views.length;
                  const next = views[nextIndex];
                  setView(next);
                  document.getElementById(`detail-${next}`)?.focus();
                }}
                style={{
                  background: "transparent", border: "none", cursor: "pointer",
                  fontFamily: S.mono, fontSize: "14px", padding: "8px 0",
                  color: view === item ? S.accent : S.textSecondary,
                  borderBottom: `2px solid ${view === item ? S.accent : "transparent"}`,
                }}
              >
                {item === "casestudy" ? "Case Study" : item === "architecture" ? "Architecture" : "Experience"}
              </button>
            ))}
          </div>

          <div id="portfolio-detail" role="tabpanel" aria-labelledby={`detail-${view}`}>
            {view === "casestudy" ? (
              <>
                <CaseStudy caseStudy={active.caseStudy} />
                {active.projects.length > 0 && (
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 420px), 1fr))",
                      gap: "40px",
                    }}
                    className="portfolio-grid"
                  >
                    {active.projects.map((project) => (
                      <ProjectCard key={project.title} project={project} />
                    ))}
                  </div>
                )}
              </>
            ) : view === "architecture" ? (
              <Architecture architecture={active.architecture} />
            ) : active.experience && (
              <section style={{ maxWidth: "760px", marginBottom: "64px" }}>
                <p style={{ fontFamily: S.mono, fontSize: "11px", color: S.accent, marginBottom: "16px" }}>Experience · {active.tabLabel}</p>
                <h3 style={{ fontFamily: S.serif, fontSize: "clamp(26px, 3.2vw, 40px)", lineHeight: 1.2, color: S.textPrimary, marginBottom: "32px" }}>
                  {active.experience.title}
                </h3>
                {active.experience.sections.map((section) => (
                  <div key={section.label} style={{ borderTop: `1px solid ${S.bgBorder}`, padding: "22px 0" }}>
                    <h4 style={{ fontFamily: S.mono, fontSize: "13px", color: S.accent, marginBottom: "12px" }}>{section.label}</h4>
                    <p style={{ fontFamily: S.serif, fontSize: "17px", lineHeight: 1.75, color: S.textPrimary }}>{section.body}</p>
                    {section.url && <a href={section.url} target="_blank" rel="noopener noreferrer" style={{ display: "inline-block", marginTop: "12px", color: S.accent, fontFamily: S.mono, fontSize: "13px", textDecoration: "underline" }}>{section.linkLabel ?? section.url} ↗</a>}
                    {section.links && <div style={{ display: "flex", flexWrap: "wrap", gap: "20px", marginTop: "12px" }}>
                      {section.links.map((link) => <a key={link.url} href={link.url} target="_blank" rel="noopener noreferrer" style={{ color: S.accent, fontFamily: S.mono, fontSize: "13px", textDecoration: "underline" }}>{link.label} ↗</a>)}
                    </div>}
                  </div>
                ))}
              </section>
            )}
          </div>
        </div>
      </section>

    </PageLayout>
  );
}
