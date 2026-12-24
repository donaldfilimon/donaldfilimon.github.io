import { AskPage } from "@/components/site/ask-page";
import { CopyEmail } from "@/components/site/copy-email";
import { HeroScene } from "@/components/site/hero-scene";
import { PageIndex } from "@/components/site/page-index";
import { PersonalizedWork } from "@/components/site/personalized-work";
import { ProjectAtlas } from "@/components/site/project-atlas";
import { SystemRow, SystemShowcase } from "@/components/site/system-showcase";
import { projectCatalog, projectCatalogCounts } from "@/content/project-catalog";
import { credibility, links, practice, projects, services, site } from "@/content/site";

const featuredProjects = projects.filter((project) => project.featured);

function displayHref(href: string) {
  return href.replace(/^mailto:/, "").replace(/^https?:\/\//, "");
}

export default function Home() {
  return (
    <div id="top" className="page-shell">
      <section id="hero" className="hero" aria-labelledby="hero-title">
        <HeroScene />
        <div className="hero-inner">
          <p className="hero-kicker">
            <span className="hot-dot" aria-hidden="true" />
            Independent AI systems engineer
            <span aria-hidden="true">/</span>
            {site.location}
          </p>
          <h1 id="hero-title" className="hero-title" translate="no">{site.name}</h1>
          <p className="hero-role">{site.role} · Rust · WebGPU · local-first systems</p>
          <p className="hero-lede">{site.lede}</p>
          <div className="hero-actions">
            <a className="button button-primary" href="#work">Explore the work</a>
            <a className="button button-ghost" href={`mailto:${site.email}`}>Start a conversation</a>
          </div>
          <dl className="hero-spec">
            <div>
              <dt>Stack</dt>
              <dd>{site.stack.join(", ")}</dd>
            </div>
            <div>
              <dt>Org</dt>
              <dd>{site.company} <span>· XFOSS</span></dd>
            </div>
            <div>
              <dt>Availability</dt>
              <dd>{site.availability}</dd>
            </div>
          </dl>
        </div>
        <div className="hero-ticker" aria-label="Capabilities">
          <div className="ticker-track">
            {[...site.specialties, ...site.specialties].map((item, index) => (
              <span key={`${item}-${index}`} aria-hidden={index >= site.specialties.length}>
                {item}<i aria-hidden="true">◆</i>
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="credibility-band" aria-label="Systems domains">
        <ul>
          {credibility.map((item, index) => (
            <li key={item}>
              <span>{String(index + 1).padStart(2, "0")}</span>
              {item}
            </li>
          ))}
        </ul>
      </section>

      <section id="work" aria-labelledby="work-title" className="page-section">
        <div className="section-head">
          <p className="eyebrow">01 / Featured systems</p>
          <h2 id="work-title" className="section-title">
            Eight systems, <span className="outline-type">built to be read.</span>
          </h2>
          <p className="section-copy">
            Public links are restricted to repositories and documentation verified on GitHub.
            Private work stays private; every claim here maps to something inspectable.
          </p>
        </div>
        <SystemShowcase projects={featuredProjects}>
          {featuredProjects.map((project, index) => (
            <SystemRow key={project.id} project={project} index={index} />
          ))}
        </SystemShowcase>
        <div className="work-footer">
          <span className="label"><i className="blink-dot" aria-hidden="true" /> Curated static index · no external requests</span>
          <a className="ulink" href="https://github.com/donaldfilimon?tab=repositories" target="_blank" rel="noreferrer">
            All repositories on GitHub ↗
          </a>
        </div>
      </section>

      <section id="atlas" aria-labelledby="atlas-title" className="page-section">
        <div className="section-head">
          <p className="eyebrow">02 / PROJECT ATLAS</p>
          <h2 id="atlas-title" className="section-title">
            The reviewed <span className="outline-type">engineering record.</span>
          </h2>
          <p className="section-copy">
            {projectCatalogCounts.total} privacy-bounded project identities from the local
            reviewed registry: {projectCatalogCounts.active} active,{" "}
            {projectCatalogCounts.experimental} experimental,{" "}
            {projectCatalogCounts.archived} archived, {projectCatalogCounts.retired} retired,
            and {projectCatalogCounts.external} external. Only approved high-level metadata
            and verified public links are published. Local paths, repository state, source,
            and operational findings stay private.
          </p>
        </div>
        <ProjectAtlas projects={projectCatalog} />
      </section>

      <section id="index" aria-labelledby="index-title" className="page-section">
        <div className="section-head">
          <p className="eyebrow">03 / Index</p>
          <h2 id="index-title" className="section-title">
            Query this page. <span className="outline-type">It runs in your tab.</span>
          </h2>
        </div>
        <PageIndex />
        <AskPage />
      </section>

      <section id="services" aria-labelledby="services-title" className="page-section">
        <div className="section-head">
          <p className="eyebrow">04 / Services</p>
          <h2 id="services-title" className="section-title">
            Three ways <span className="outline-type">to work together.</span>
          </h2>
        </div>
        <div className="service-grid">
          {services.map((service, index) => (
            <article className="service-card" id={service.id} key={service.id}>
              <div className="service-meta">
                <span className="service-key">{String.fromCharCode(65 + index)}</span>
                <span>{service.number} / 03</span>
              </div>
              <h3 className="service-title">{service.title}</h3>
              <p className="service-summary">{service.summary}</p>
              <ol className="service-outputs">
                {service.outputs.map((output, outputIndex) => (
                  <li key={output}>
                    <span>{String(outputIndex + 1).padStart(2, "0")}</span>
                    {output}
                  </li>
                ))}
              </ol>
            </article>
          ))}
        </div>
      </section>

      <section id="practice" aria-labelledby="practice-title" className="page-section">
        <div className="section-head">
          <p className="eyebrow">05 / Practice</p>
          <h2 id="practice-title" className="section-title">
            Three rules, <span className="outline-type">always applied.</span>
          </h2>
          <p className="section-copy">
            The principles that decide how every system here gets designed, built, and checked.
          </p>
        </div>
        <ol className="practice-grid">
          {practice.map((item, index) => (
            <li key={item.title}>
              <span className="practice-number">{String(index + 1).padStart(2, "0")}</span>
              <h3>{item.title}<i>.</i></h3>
              <p>{item.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <PersonalizedWork projects={projectCatalog} />

      <section id="contact" aria-labelledby="contact-title" className="page-section contact-section">
        <div className="section-head">
          <p className="eyebrow">06 / Contact</p>
          <h2 id="contact-title" className="section-title">
            Start a <span className="outline-type">conversation.</span>
          </h2>
          <p className="section-copy">{site.contactPrompt}</p>
          <p className="contact-availability">{site.availability}.</p>
        </div>
        <div className="contact-grid">
          <div className="contact-card contact-email-card">
            <p className="eyebrow">Email</p>
            <CopyEmail />
          </div>
          <ul className="contact-links">
            {links.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  {...(link.href.startsWith("mailto:") ? {} : { target: "_blank", rel: "noreferrer" })}
                >
                  <span>{displayHref(link.href)}</span>
                  <span aria-hidden="true">↗</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
