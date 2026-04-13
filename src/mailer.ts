import * as nodemailer from "nodemailer";
import { ExtractedPageData } from "./crawl";

export async function sendReport(
  pages: Record<string, ExtractedPageData>,
  toEmail: string
): Promise<void> {
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS, // Gmail app password, not your real password
    },
  });

  const pageCount = Object.keys(pages).length;
  const rows = Object.values(pages)
    .sort((a, b) => a.url.localeCompare(b.url))
    .map(
      (p) => `
        <tr>
          <td>${p.url}</td>
          <td>${p.heading}</td>
          <td>${p.outgoing_links.length}</td>
          <td>${p.external_links.length}</td>
          <td>${p.image_urls.length}</td>
        </tr>`
    )
    .join("");

  const html = `
    <h2>Crawl Report</h2>
    <p>Total pages crawled: <strong>${pageCount}</strong></p>
    <table border="1" cellpadding="6" cellspacing="0">
      <thead>
        <tr>
          <th>URL</th>
          <th>Heading</th>
          <th>Internal Links</th>
          <th>External Links</th>
          <th>Images</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
  `;

  await transporter.sendMail({
    from: process.env.EMAIL_USER,
    to: toEmail,
    subject: `Crawl Report — ${pageCount} pages`,
    html,
    attachments: [
      {
        filename: "report.json",
        path: "./report.json",
      },
    ],
  });

  console.log(`Report emailed to ${toEmail}`);
}