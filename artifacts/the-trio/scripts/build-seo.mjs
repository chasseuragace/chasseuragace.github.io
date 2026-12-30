import { readFile, writeFile, mkdir, readdir } from "node:fs/promises";
import { resolve } from "node:path";
import { pages, siteUrl, renderMetadata, escapeHtml } from "../seo.mjs";

const dist = resolve(import.meta.dirname, "../dist/public");
const template = await readFile(resolve(dist, "index.html"), "utf8");

// Publish an HTML entry point and sitemap URL for each indexed notebook post.
const markdownRoot = resolve(dist, "md");
for (const member of await readdir(markdownRoot, { withFileTypes: true })) {
  if (!member.isDirectory()) continue;
  let posts;
  try {
    posts = JSON.parse(await readFile(resolve(markdownRoot, member.name, "_index.json"), "utf8"));
  } catch {
    continue;
  }
  for (const post of posts) {
    if (!/^[a-z0-9-]+$/.test(post.slug) || !post.title) continue;
    const path = `/${member.name}/blog/${post.slug}`;
    pages[path] = {
      title: `${post.title} | Ajay Dahal`,
      description: post.excerpt || post.title,
      heading: post.title,
      summary: post.excerpt || post.title,
      date: post.date,
    };
  }
}

for (const [path, page] of Object.entries(pages)) {
  let html = template.replace(/<!-- seo:start -->[\s\S]*?<!-- seo:end -->/, `<!-- seo:start -->${renderMetadata(path)}<!-- seo:end -->`);
  html = html.replace('<div id="root"></div>', `<div id="root"></div><noscript><main><h1>${escapeHtml(page.heading)}</h1><p>${escapeHtml(page.summary)}</p></main></noscript>`);
  const dir = path === "/" ? dist : resolve(dist, "." + path);
  await mkdir(dir, { recursive: true });
  await writeFile(resolve(dir, "index.html"), html);
}
await writeFile(resolve(dist, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${Object.keys(pages).map(p => `  <url><loc>${siteUrl + (p === "/" ? "/" : p + "/")}</loc></url>`).join("\n")}\n</urlset>\n`);
