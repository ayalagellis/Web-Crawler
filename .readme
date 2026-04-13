# 🕷️ WebCrawler

A concurrent web crawler and scraper built with TypeScript and Node.js. Given a starting URL, it crawls all pages on the same domain, scrapes data from each page, generates a JSON report, a graph visualization, and emails you the results.

---

## ✨ Features

- ⚡ Concurrent crawling with configurable concurrency limit
- 🛑 Configurable max pages to avoid crawling entire large sites
- 🔍 Scrapes headings, first paragraph, internal links, external links, and images from each page
- 📄 Generates a `report.json` with all extracted data
- 🕸️ Generates a `graph.svg` visualizing links between pages
- 📧 Emails you the report automatically after each crawl
- 🛡️ Robust error handling with retries and timeouts

---

## 📸 Screenshots

### Graph Visualization

![Graph Visualization](./screenshots/graph.jpeg)

### Sample Report

![Sample Report](./screenshots/report.png)

> 💡 To add screenshots: create a `screenshots/` folder in the project root and drop your images in there, then update the paths above.

---

## 🧰 Requirements

- Node.js v18+
- npm

---

## 🚀 Getting Started

### 1. Clone the repo

```bash
git clone https://github.com/yourusername/WebCrawler.git
cd WebCrawler
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up environment variables

Create a `.env` file in the project root:

```
EMAIL_USER=yourgmail@gmail.com
EMAIL_PASS=your_gmail_app_password
EMAIL_TO=yourgmail@gmail.com
```

> 🔑 To get a Gmail App Password:
> 1. Go to https://myaccount.google.com/apppasswords
> 2. Sign in to your Google account
> 3. Type a name (e.g. "WebCrawler") and click Create
> 4. Copy the 16-character password into `EMAIL_PASS`

### 4. Run the crawler

```bash
# usage: npm run start <URL> <maxConcurrency> <maxPages>
npm run start https://quotes.toscrape.com/ 3 20
```

| Argument | Description | Default |
|---|---|---|
| `URL` | The starting URL to crawl | required |
| `maxConcurrency` | Max number of concurrent requests | 5 |
| `maxPages` | Max number of pages to crawl | 100 |

---

## 📦 Output

After each run you will get:

| Output | Description |
|---|---|
| 📄 `report.json` | Full extracted data for every page crawled, sorted by URL |
| 🕸️ `graph.svg` | Network graph showing links between pages, open in any browser |
| 📧 Email | Report sent to your `EMAIL_TO` address with `report.json` attached |

---

## 🗂️ Project Structure

```
src/
├── index.ts              # Entry point, parses CLI args
├── crawl.ts              # HTML parsing and data extraction utilities
├── concurrentCrawler.ts  # ConcurrentCrawler class and crawlSiteAsync function
├── report.ts             # Writes report.json to disk
├── graph.ts              # Generates graph.svg visualization
└── mailer.ts             # Sends email report via nodemailer
.env                      # Your credentials (never commit this)
screenshots/              # Add your screenshots here
```

---
