import * as d3 from "d3";
import { JSDOM } from "jsdom";
import { writeFileSync } from "fs";
import { resolve } from "path";
import { ExtractedPageData } from "./crawl";

export function generateGraphSVG(
  pages: Record<string, ExtractedPageData>,
  filename = "graph.svg"
): void {
  const width = 2400;
  const height = 1800;

  const pageList = Object.values(pages);
  const urlSet = new Set(pageList.map((p) => p.url));

  const nodes: { id: string; linkCount: number }[] = pageList.map((p) => ({
    id: p.url,
    linkCount: p.outgoing_links.filter((l) => urlSet.has(l)).length,
  }));

  const links: { source: string; target: string }[] = [];
  for (const page of pageList) {
    for (const link of page.outgoing_links) {
      if (urlSet.has(link) && link !== page.url) {
        links.push({ source: page.url, target: link });
      }
    }
  }

  // Only label the top 20% most connected nodes
  const linkCountSorted = [...nodes].sort((a, b) => b.linkCount - a.linkCount);
  const labelThreshold = linkCountSorted[Math.floor(nodes.length * 0.2)]?.linkCount ?? 0;

  const dom = new JSDOM("<!DOCTYPE html><body></body>");
  const body = d3.select(dom.window.document.body);

  const svg = body
    .append("svg")
    .attr("xmlns", "http://www.w3.org/2000/svg")
    .attr("width", width)
    .attr("height", height)
    .style("background", "#1a1a2e");

  const simulation = d3
    .forceSimulation(nodes as any)
    .force(
      "link",
      d3.forceLink(links as any).id((d: any) => d.id).distance(200)
    )
    .force("charge", d3.forceManyBody().strength(-600)) // stronger repulsion = more spacing
    .force("center", d3.forceCenter(width / 2, height / 2))
    .force("collision", d3.forceCollide(30)) // prevent nodes overlapping
    .stop();

  for (let i = 0; i < 500; i++) simulation.tick(); // more ticks = more settled layout

  // Draw links
  svg
    .append("g")
    .selectAll("line")
    .data(links)
    .enter()
    .append("line")
    .attr("x1", (d: any) => d.source.x)
    .attr("y1", (d: any) => d.source.y)
    .attr("x2", (d: any) => d.target.x)
    .attr("y2", (d: any) => d.target.y)
    .attr("stroke", "#4a90e2")
    .attr("stroke-opacity", 0.4)
    .attr("stroke-width", 1);

  // Draw nodes — size based on link count
  svg
    .append("g")
    .selectAll("circle")
    .data(nodes)
    .enter()
    .append("circle")
    .attr("cx", (d: any) => d.x)
    .attr("cy", (d: any) => d.y)
    .attr("r", (d: any) => Math.max(4, Math.min(16, 4 + d.linkCount * 1.5)))
    .attr("fill", "#e94560")
    .attr("fill-opacity", 0.85);

  // Only label highly connected nodes
  svg
    .append("g")
    .selectAll("text")
    .data(nodes.filter((d) => d.linkCount >= labelThreshold))
    .enter()
    .append("text")
    .attr("x", (d: any) => d.x + 10)
    .attr("y", (d: any) => d.y + 4)
    .attr("fill", "#ffffff")
    .attr("font-size", "10px")
    .attr("font-family", "monospace")
    .text((d: any) => d.id.replace(/https?:\/\/[^/]+/, "") || "/");

  const svgContent = (body.select("svg").node() as HTMLElement)!.outerHTML;
  const filepath = resolve(process.cwd(), filename);
  writeFileSync(filepath, svgContent);
  console.log(`Graph written to: ${filepath}`);
}