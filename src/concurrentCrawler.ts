import pLimit from "p-limit";
import { normalizeURL,extractPageData, ExtractedPageData } from "./crawl";

export class ConcurrentCrawler {
  private baseURL: string;
  pages: Record<string, ExtractedPageData>; //URL and page data
  private limit: ReturnType<typeof pLimit>; // Concurrency limiter
  private maxPages: number; // Maximum pages to crawl
  private shouldStop: boolean; // Flag to indicate when to stop crawling
  private allTasks: Set<Promise<void>>; // Track all ongoing crawl tasks

  constructor(baseURL: string, maxConcurrency: number = 5, maxPages: number = 3) {
    this.baseURL = baseURL;
    this.pages = {};
    this.limit = pLimit(maxConcurrency);
    this.maxPages = maxPages;
    this.shouldStop = false;
    this.allTasks = new Set();
  }

  private addPageVisit(normalizedURL: string): boolean {
    if (this.shouldStop) return false;

    if (this.pages[normalizedURL] !== undefined) {
      return false;
    }

    if (Object.keys(this.pages).length >= this.maxPages) {
      this.shouldStop = true;
      console.log("Reached maximum number of pages to crawl.");
      return false;
    }
    return true;
  }

private async getHTML(currentURL: string, retries = 3): Promise<string> {
  return await this.limit(async () => {
    for (let attempt = 1; attempt <= retries; attempt++) {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 10000); // 10s timeout

      try {
        const response = await fetch(currentURL, {
          headers: { "User-Agent": "BootCrawler/1.0" },
          signal: controller.signal,
        });

        clearTimeout(timeout);

        if (response.status === 429) {
          // Rate limited — wait and retry
          const wait = attempt * 2000;
          console.warn(`Rate limited on ${currentURL}, retrying in ${wait}ms...`);
          await new Promise((res) => setTimeout(res, wait));
          continue;
        }

        if (response.status >= 400) {
          console.error(`Error: received status code ${response.status} for ${currentURL}`);
          return "";
        }

        const contentType = response.headers.get("content-type");
        if (!contentType || !contentType.includes("text/html")) {
          console.error(`Error: received non-HTML content-type "${contentType}" for ${currentURL}`);
          return "";
        }

        return await response.text();

      } catch (e: any) {
        clearTimeout(timeout);
        if (e.name === "AbortError") {
          console.error(`Timeout fetching ${currentURL} (attempt ${attempt}/${retries})`);
        } else {
          console.error(`Error fetching ${currentURL} (attempt ${attempt}/${retries}): ${e}`);
        }
        if (attempt === retries) return "";
        await new Promise((res) => setTimeout(res, attempt * 1000)); // wait before retry
      }
    }
    return "";
  });
}

  private async crawlPage(currentURL: string): Promise<void> {
    if (this.shouldStop) return;
    
  let current: URL;
  try {
    current = new URL(currentURL);
  } catch {
    console.error(`Skipping invalid URL: ${currentURL}`);
    return;
  }

    const base = new URL(this.baseURL);
    if (base.hostname !== current.hostname) return;

    const normalized = normalizeURL(currentURL);
    const isNew = this.addPageVisit(normalized);
    if (!isNew) return;

    console.log(`Crawling: ${currentURL}`);
    const html = await this.getHTML(currentURL);
    if (!html) return;

   const data = extractPageData(html, currentURL);
    this.pages[normalized] = data;
     if (this.shouldStop) return; // check again after the fetch
// Only crawl outgoing links if we haven't reached the max page limit
//promises array will contain the crawl tasks for the outgoing links of the current page.
// We use .finally() to ensure that once each task is complete, it is removed from the allTasks set, allowing us to track only active tasks and prevent memory leaks as we crawl more pages.
    const promises = data.outgoing_links
      .filter(() => !this.shouldStop)
      .map((nextURL) => {
        const task: Promise<void> = this.crawlPage(nextURL).finally(() => {
          this.allTasks.delete(task);
        });
        // Add the task to the set of all tasks before it starts
        this.allTasks.add(task);
        return task;
      });

    await Promise.all(promises); // only await THIS page's children, not all tasks
  }

  async crawl(): Promise<Record<string, ExtractedPageData>> {
    await this.crawlPage(this.baseURL);
    return this.pages;
  }
}

export async function crawlSiteAsync(
  baseURL: string,
  maxConcurrency: number = 5,
  // Set a default maxPages value, e.g., 100, to prevent excessive crawling
  maxPages: number = 3
): Promise<Record<string, ExtractedPageData>> {
  const crawler = new ConcurrentCrawler(baseURL, maxConcurrency, maxPages);
  return await crawler.crawl();
}