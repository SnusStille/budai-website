const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://stilledev.se").replace(/\/$/, "");
const escapeXml = (value: string) => value.replace(/[<>&'"]/g, (character) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" })[character]!);

/** Google image sitemap extension with titles and captions for owned assets. */
export function GET() {
  const portrait = { url: `${siteUrl}/oliver-stille-stilledev.jpg`, title: "Oliver Stille — Founder of Stilledev", caption: "Oliver Stille, founder of Stilledev, building digital products, AI solutions and intelligent software." };
  const pages = [
    { page: `${siteUrl}/oliver-stille`, images: [portrait] },
    { page: `${siteUrl}/sv/oliver-stille`, images: [portrait] },
    { page: `${siteUrl}/`, images: [portrait] },
  ];
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${pages.map(({ page, images }) => `  <url>\n    <loc>${escapeXml(page)}</loc>\n${images.map((image) => `    <image:image>\n      <image:loc>${escapeXml(image.url)}</image:loc>\n      <image:title>${escapeXml(image.title)}</image:title>\n      <image:caption>${escapeXml(image.caption)}</image:caption>\n    </image:image>`).join("\n")}\n  </url>`).join("\n")}\n</urlset>`;
  return new Response(body, { headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
}
