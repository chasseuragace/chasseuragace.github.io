import { S, PAD } from "@/lib/styles";
import content from "@/data/content.json";

export function Footer() {
  return (
    <footer
      style={{
        background: S.bgPrimary,
        borderTop: `1px solid ${S.bgBorder}`,
        padding: `48px ${PAD}`,
      }}
    >
      <div
        style={{
          maxWidth: "1200px",
          margin: "0 auto",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "24px",
          flexWrap: "wrap",
          gap: "20px",
        }}
        className="footer-row"
      >
        <span style={{ fontFamily: S.serif, fontSize: "18px", color: S.textPrimary }}>
          {content.footer.wordmark}
        </span>

        <p style={{ fontFamily: S.mono, fontSize: "12px", color: S.textSecondary, textAlign: "center" }}>
          {content.footer.subtitle}
        </p>
      </div>

      <nav aria-label="Social links" style={{ display: "flex", justifyContent: "center", flexWrap: "wrap", gap: "24px", margin: "24px 0" }}>
        {content.footer.socials.map((social) => (
          <a key={social.label} href={social.url} target="_blank" rel="noopener noreferrer"
            style={{ color: S.textSecondary, fontFamily: S.mono, fontSize: "13px", textDecoration: "underline", textUnderlineOffset: "4px" }}>
            {social.label}
          </a>
        ))}
      </nav>

      <div style={{ height: "1px", background: S.bgBorder, maxWidth: "1200px", margin: "0 auto 20px" }} />

      <p style={{ fontFamily: S.mono, fontSize: "11px", color: S.textSecondary, textAlign: "center" }}>
        {content.footer.copyright}
      </p>
    </footer>
  );
}

