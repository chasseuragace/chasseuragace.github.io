export const siteUrl = "https://chasseuragace.github.io";
export const person = {
  "@type": "Person",
  "@id": siteUrl + "/#person",
  name: "Ajay Dahal",
  jobTitle: "Senior Software Engineer",
  url: siteUrl + "/the-lead",
  sameAs: [
    "https://www.linkedin.com/in/chasseuragace/",
    "https://github.com/chasseuragace",
    "https://www.instagram.com/chasseuragace/"
  ],
  address: { "@type": "PostalAddress", addressLocality: "Kathmandu", addressCountry: "NP" },
  knowsAbout: ["Flutter", "Dart", "TypeScript", "React", "NestJS", "Python", "PostgreSQL", "Geospatial systems", "AI agent tooling", "Retrieval-augmented generation", "MongoDB", "PostGIS", "Software architecture"]
};
export const pages = {
  "/": {
    title: "Ajay Dahal | Software Engineering & Product Strategy",
    description: "Ajay Dahal is a Kathmandu-based senior software engineer working across Flutter, full-stack applications, product strategy and AI-assisted development.",
    heading: "Software engineering and product strategy",
    summary: "I shape product direction through domain modeling, technical architecture and working prototypes."
  },
  "/the-lead": {
    title: "About Ajay Dahal | Software Engineer",
    description: "Meet Ajay Dahal, a senior software engineer with experience in Flutter, React, geospatial applications, payment integrations and technical leadership.",
    heading: "About Ajay Dahal",
    summary: "I build mobile and web applications and have led development work at Kaha and Sastodeal. My experience includes Flutter architecture, payment integrations and geospatial systems."
  },
  "/portfolio": {
    title: "Engineering Portfolio | Ajay Dahal",
    description: "Explore Ajay Dahal's portfolio of hospitality websites, client projects, multi-tenant platforms and end-to-end software systems.",
    heading: "Engineering portfolio",
    summary: "Browse case studies and illustrative architectures for hospitality websites, client builds, booking platforms and retail operations."
  },
  "/queries": {
    title: "Product Queries | Ajay Dahal",
    description: "Explore product and software development queries from Ajay Dahal.",
    heading: "Product queries",
    summary: "Explore questions about product development and software delivery."
  }
};
export function structuredData(path) {
  const page = pages[path] || pages["/"];
  return {
    "@context": "https://schema.org",
    "@graph": [
      person,
      { "@type": "WebSite", "@id": siteUrl + "/#website", url: siteUrl + "/", name: "The Lead", author: { "@id": person["@id"] } },
      { "@type": path.includes("/blog/") ? "BlogPosting" : path === "/the-lead" ? "AboutPage" : "WebPage", "@id": siteUrl + (path === "/" ? "/" : path + "/") + "#webpage", url: siteUrl + (path === "/" ? "/" : path + "/"), name: page.title, ...(path.includes("/blog/") ? { headline: page.heading, author: { "@id": person["@id"] }, datePublished: page.date } : {}), description: page.description, isPartOf: { "@id": siteUrl + "/#website" }, about: { "@id": person["@id"] } }
    ]
  };
}
export const escapeHtml = (s) => s.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
export function renderMetadata(path) {
  const page = pages[path] || pages["/"];
  const url = siteUrl + (path === "/" ? "/" : path + "/");
  return `<title>${escapeHtml(page.title)}</title>
    <meta name="description" content="${escapeHtml(page.description)}" />
    <link rel="canonical" href="${url}" />
    <meta property="og:type" content="website" />
    <meta property="og:title" content="${escapeHtml(page.title)}" />
    <meta property="og:description" content="${escapeHtml(page.description)}" />
    <meta property="og:url" content="${url}" />
    <meta property="og:image" content="${siteUrl}/opengraph.jpg" />
    <meta name="twitter:card" content="summary_large_image" />
    <script type="application/ld+json" id="page-structured-data">${JSON.stringify(structuredData(path)).replaceAll("<", "\\u003c")}</script>`;
}
