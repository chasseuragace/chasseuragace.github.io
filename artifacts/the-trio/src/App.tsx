import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Router, Route, Switch, useLocation } from "wouter";
import { useEffect } from "react";
import { pages, siteUrl, structuredData } from "../seo.mjs";
import Landing from "@/pages/Landing";
import Assets from "@/pages/Assets";
import Portfolio from "@/pages/Portfolio";
import MemberPage from "@/pages/MemberPage";
import BlogPost from "@/pages/BlogPost";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient();

function PageMetadata() {
  const [location] = useLocation();
  useEffect(() => {
    const path = location.replace(/\/$/, "") || "/";
    let cancelled = false;
    async function applyMetadata() {
      if (!pages[path]) {
        const match = path.match(/^\/([a-z0-9-]+)\/blog\/([a-z0-9-]+)$/);
        if (!match) return;
        try {
          const response = await fetch(`/md/${match[1]}/_index.json`);
          if (!response.ok) return;
          const posts: { slug: string; title: string; excerpt: string; date: string }[] = await response.json();
          const post = posts.find((entry) => entry.slug === match[2]);
          if (!post || cancelled) return;
          pages[path] = { title: `${post.title} | Ajay Dahal`, description: post.excerpt || post.title, heading: post.title, summary: post.excerpt || post.title, ...{ date: post.date } };
        } catch {
          return;
        }
      }
      if (cancelled) return;
    const page = pages[path];
    document.title = page.title;
    const meta = (selector: string, attribute: string, key: string, value: string) => {
      let element = document.head.querySelector<HTMLMetaElement>(selector);
      if (!element) {
        element = document.createElement("meta");
        element.setAttribute(attribute, key);
        document.head.appendChild(element);
      }
      element.content = value;
    };
    meta('meta[name="description"]', "name", "description", page.description);
    meta('meta[property="og:title"]', "property", "og:title", page.title);
    meta('meta[property="og:description"]', "property", "og:description", page.description);
    const canonicalUrl = siteUrl + (path === "/" ? "/" : path + "/");
    meta('meta[property="og:url"]', "property", "og:url", canonicalUrl);
    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      document.head.appendChild(canonical);
    }
    canonical.href = canonicalUrl;
    let script = document.getElementById("page-structured-data");
    if (!script) {
      script = document.createElement("script");
      script.id = "page-structured-data";
      script.setAttribute("type", "application/ld+json");
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(structuredData(path));
    }
    void applyMetadata();
    return () => { cancelled = true; };
  }, [location]);
  return null;
}

function AppContent() {
  useEffect(() => {
    // Check if we were redirected from 404.html
    const redirect = sessionStorage.redirect;
    if (redirect) {
      delete sessionStorage.redirect;
      // Extract the path from the full URL
      const url = new URL(redirect);
      // Replace the history to clean up — keep search + hash so deep links
      // like /the-lead#writing survive the GitHub Pages 404 redirect.
      window.history.replaceState(null, "", url.pathname + url.search + url.hash);
    }
  }, []);

  return (
    <Router>
      <PageMetadata />
      <Switch>
        <Route path="/" component={Landing} />
        <Route path="/portfolio" component={Portfolio} />
        <Route path="/queries" component={Assets} />
        <Route path="/:memberId/blog/:slug" component={BlogPost} />
        <Route path="/:memberId" component={MemberPage} />
        <Route component={NotFound} />
      </Switch>
    </Router>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppContent />
    </QueryClientProvider>
  );
}

export default App;
