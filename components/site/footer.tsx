import { site } from "@/content/site";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-top">
          <span>{site.fullName} · {site.location}</span>
          <span className="footer-note">Scenes: layered search · local canvas · no dependencies</span>
        </div>
        <div className="footer-links">
          <a href={site.url}>donaldfilimon.github.io</a>
          <a href={site.domain} target="_blank" rel="noreferrer">donaldfilimon.com</a>
          <a href={site.quesar} target="_blank" rel="noreferrer">quesar.cloud</a>
          <a href={site.github} target="_blank" rel="noreferrer">GitHub</a>
          <a href={site.linkedIn} target="_blank" rel="noreferrer">LinkedIn</a>
          <a href={site.x} target="_blank" rel="noreferrer">X</a>
        </div>
        <p className="footer-copy">
          © {new Date().getFullYear()} {site.fullName}. Built with Next.js, React 19, Bun,
          and a static export for GitHub Pages.
        </p>
      </div>
    </footer>
  );
}
