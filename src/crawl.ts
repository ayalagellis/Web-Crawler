import { JSDOM } from "jsdom";


export function normalizeURL(url: string): string {
  const parsed = new URL(url);
  const hostname = parsed.hostname.replace(/^www\./, "");
  return `${hostname}${parsed.pathname}`.replace(/\/$/, "");
}


export function getHeadingFromHTML(html: string): string {
  const dom = new JSDOM(html);
  const doc = dom.window.document;
  const h1 = doc.querySelector("h1");
  if (h1) return h1.textContent ?? "";
  const h2 = doc.querySelector("h2");
  if (h2) return h2.textContent ?? "";
  return "";
}

export function getFirstParagraphFromHTML(html: string): string {
  const dom = new JSDOM(html);
  const doc = dom.window.document;
  const main = doc.querySelector("main");
  const p = main
    ? main.querySelector("p")
    : doc.querySelector("p");
  return p?.textContent ?? "";
}

export function getLinksFromHTML(html: string, baseURL: string): { internal: string[], external: string[] } {
  const dom = new JSDOM(html);
  const base = new URL(baseURL);
  const links = dom.window.document.querySelectorAll("a");
  const internal: string[] = [];
  const external: string[] = [];

  links.forEach((link) => {
    const href = link.getAttribute("href");
    if (href) {
      try {
        const url = new URL(href, baseURL);
        if (url.protocol === "http:" || url.protocol === "https:") {
          if (url.hostname === base.hostname) {
            internal.push(url.href);
          } else {
            external.push(url.href);
          }
        }
      } catch {
        // ignore invalid URLs
      }
    }
  });

  return { internal, external };
}

export function getImagesFromHTML(html: string, baseURL: string): string[] {
  const dom = new JSDOM(html);
  const imgs = dom.window.document.querySelectorAll("img");
  const urls: string[] = [];

  for (const img of imgs) {
    const src = img.getAttribute("src");
    if (!src) continue;
    try {
      urls.push(new URL(src, baseURL).href);
    } catch (e) {
      // skip malformed src values
    }
  }
  return urls;
}

export type ExtractedPageData = {
  url: string;
  heading: string;
  first_paragraph: string;
  outgoing_links: string[];
  external_links: string[]; 
  image_urls: string[];
};

export function extractPageData(html: string, pageURL: string): ExtractedPageData {
    const { internal, external } = getLinksFromHTML(html, pageURL);
  return {
    url: pageURL,
    heading: getHeadingFromHTML(html),
    first_paragraph: getFirstParagraphFromHTML(html),
    outgoing_links: internal,
    external_links: external,
    image_urls: getImagesFromHTML(html, pageURL),
  };
}
