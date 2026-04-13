import "dotenv/config"; 
import { crawlSiteAsync } from "./concurrentCrawler";
import { writeJSONReport } from "./report";
import { sendReport } from "./mailer";
import { generateGraphSVG } from "./graph";


async function main() {
  const args = process.argv.slice(2);

  if (args.length < 1) {
    console.error("Error: no URL provided");
    process.exit(1);
  }

  if (args.length > 3) {
    console.error("Error: too many arguments provided");
    process.exit(1);
  }

  const baseURL = args[0];
  const maxConcurrency = args[1] ? parseInt(args[1]) : 5;
  const maxPages = args[2] ? parseInt(args[2]) : 100;

  if (isNaN(maxConcurrency) || isNaN(maxPages)) {
    console.error("Error: maxConcurrency and maxPages must be numbers");
    process.exit(1);
  }

  console.log(`Starting crawler at: ${baseURL}`);
  console.log(`Max concurrency: ${maxConcurrency} | Max pages: ${maxPages}`);
try{
  const pages = await crawlSiteAsync(baseURL, maxConcurrency, maxPages);

  console.log("\n=== Crawl Report ===");
  //definition of Object in this context is a key-value pair where the key is the URL and the value is the number of times it was visited 
  console.log("Finished crawling.");
  const firstPage = Object.values(pages)[0];
  if (firstPage) {
  console.log(
    `First page record: ${firstPage["url"]} - ${firstPage["heading"]}`,
  );
}
  writeJSONReport(pages, "report.json");
  generateGraphSVG(pages, "graph.svg");

  const toEmail = process.env.EMAIL_TO;
  if (!toEmail) {
      console.error("No EMAIL_TO set in .env, skipping email.");
  } else {
      await sendReport(pages, toEmail);
  }

}
catch(e){
  console.error(`Error during crawling: ${e}`);
}
}


main();