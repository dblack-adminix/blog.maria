type MetaParams = {
  title: string;
  description: string;
  image?: string;
  url?: string;
};

function upsertMeta(key: "name" | "property", id: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${key}="${id}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(key, id);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

export function setSEO({ title, description, image, url }: MetaParams) {
  const siteUrl = import.meta.env.VITE_SITE_URL || window.location.origin;
  const resolvedUrl = url || window.location.href;
  const ogImage = image || `${siteUrl}/og-default.svg`;

  document.title = title;
  upsertMeta("name", "description", description);

  upsertMeta("property", "og:type", "website");
  upsertMeta("property", "og:title", title);
  upsertMeta("property", "og:description", description);
  upsertMeta("property", "og:image", ogImage);
  upsertMeta("property", "og:url", resolvedUrl);

  upsertMeta("name", "twitter:card", "summary_large_image");
  upsertMeta("name", "twitter:title", title);
  upsertMeta("name", "twitter:description", description);
  upsertMeta("name", "twitter:image", ogImage);

  const canonicalId = "canonical";
  let canonical =
    document.head.querySelector<HTMLLinkElement>(`link[rel="${canonicalId}"]`);
  if (!canonical) {
    canonical = document.createElement("link");
    canonical.rel = canonicalId;
    document.head.appendChild(canonical);
  }
  canonical.href = resolvedUrl;
}

