import { projects, services, site } from "@/content/site";

const personId = `${site.url}#person`;
const websiteId = `${site.url}#website`;
const profileId = `${site.url}#profile`;
const systemsId = `${site.url}#systems`;

export function buildStructuredData() {
  const featured = projects.filter((project) => project.featured);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": websiteId,
        url: site.url,
        name: site.name,
        description: site.description,
        inLanguage: "en-US",
        publisher: { "@id": personId },
      },
      {
        "@type": "ProfilePage",
        "@id": profileId,
        url: site.url,
        name: `${site.name} — ${site.title}`,
        description: site.description,
        isPartOf: { "@id": websiteId },
        about: { "@id": personId },
        mainEntity: { "@id": personId },
        primaryImageOfPage: {
          "@type": "ImageObject",
          url: `${site.url}og.png`,
          width: 1200,
          height: 630,
        },
        inLanguage: "en-US",
      },
      {
        "@type": "Person",
        "@id": personId,
        name: site.fullName,
        alternateName: site.name,
        url: site.url,
        image: `${site.url}og.png`,
        jobTitle: "AI Systems Engineer",
        description: site.lede,
        email: `mailto:${site.email}`,
        address: {
          "@type": "PostalAddress",
          addressLocality: "Land O’ Lakes",
          addressRegion: "FL",
          addressCountry: "US",
        },
        sameAs: [
          site.github,
          site.linkedIn,
          site.x,
          site.domain,
          site.orgDonaldCompany,
          site.orgXfoss,
          site.quesar,
        ],
        affiliation: [
          {
            "@type": "Organization",
            name: site.company,
            url: site.orgDonaldCompany,
          },
          {
            "@type": "Organization",
            name: "XFOSS",
            url: site.orgXfoss,
          },
        ],
        knowsAbout: [...site.specialties],
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: "Services",
          itemListElement: services.map((service) => ({
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: service.title,
              description: service.summary,
              provider: { "@id": personId },
              areaServed: "Worldwide",
            },
          })),
        },
      },
      {
        "@type": "ItemList",
        "@id": systemsId,
        name: "Featured systems",
        numberOfItems: featured.length,
        itemListElement: featured.map((project, index) => ({
          "@type": "ListItem",
          position: index + 1,
          item: {
            "@type":
              project.kind === "native" && !project.public
                ? "CreativeWork"
                : "SoftwareSourceCode",
            "@id": `${site.url}#${project.id}`,
            name: project.name,
            description: project.summary,
            url: `${site.url}#${project.id}`,
            author: { "@id": personId },
            keywords: project.stack,
            ...(project.href ? { codeRepository: project.href } : {}),
          },
        })),
      },
    ],
  };
}
