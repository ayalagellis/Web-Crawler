import { expect, test } from "vitest";
import { extractPageData, getURLsFromHTML, normalizeURL } from "./crawl";
import { getHeadingFromHTML, getFirstParagraphFromHTML, getImagesFromHTML } from "./crawl";

test("normalizeURL strips https protocol", () => {
  expect(normalizeURL("https://example.com/path")).toBe("example.com/path");
});

test("normalizeURL strips http protocol", () => {
  expect(normalizeURL("http://example.com/path")).toBe("example.com/path");
});

test("normalizeURL strips trailing slash", () => {
  expect(normalizeURL("https://example.com/path/")).toBe("example.com/path");
});


// getHeadingFromHTML tests
test("getHeadingFromHTML returns h1 text", () => {
  const input = `<html><body><h1>Test Title</h1></body></html>`;
  expect(getHeadingFromHTML(input)).toEqual("Test Title");
});

test("getHeadingFromHTML falls back to h2 when no h1", () => {
  const input = `<html><body><h2>Fallback Title</h2></body></html>`;
  expect(getHeadingFromHTML(input)).toEqual("Fallback Title");
});

test("getHeadingFromHTML prefers h1 over h2", () => {
  const input = `<html><body><h2>H2 Title</h2><h1>H1 Title</h1></body></html>`;
  expect(getHeadingFromHTML(input)).toEqual("H1 Title");
});

test("getHeadingFromHTML returns empty string when no h1 or h2", () => {
  const input = `<html><body><h3>Only H3</h3></body></html>`;
  expect(getHeadingFromHTML(input)).toEqual("");
});

// getFirstParagraphFromHTML tests
test("getFirstParagraphFromHTML returns first p tag", () => {
  const input = `<html><body><p>First paragraph.</p><p>Second paragraph.</p></body></html>`;
  expect(getFirstParagraphFromHTML(input)).toEqual("First paragraph.");
});

test("getFirstParagraphFromHTML prefers p inside main", () => {
  const input = `
    <html><body>
      <p>Outside paragraph.</p>
      <main>
        <p>Main paragraph.</p>
      </main>
    </body></html>
  `;
  expect(getFirstParagraphFromHTML(input)).toEqual("Main paragraph.");
});

test("getFirstParagraphFromHTML falls back to body p when no main", () => {
  const input = `<html><body><p>Only paragraph.</p></body></html>`;
  expect(getFirstParagraphFromHTML(input)).toEqual("Only paragraph.");
});

test("getFirstParagraphFromHTML returns empty string when no p tag", () => {
  const input = `<html><body><div>No paragraphs here.</div></body></html>`;
  expect(getFirstParagraphFromHTML(input)).toEqual("");
});

// getURLsFromHTML tests

test("getURLsFromHTML returns empty array when no links", () => {
  const input = `<html><body><p>No links here.</p></body></html>`;
  expect(getURLsFromHTML(input, "https://example.com")).toEqual([]);
});

test("getURLsFromHTML returns absolute URLs", () => {
  const input = `<html><body><a href="https://example.com/page1">Page 1</a></body></html>`;
  expect(getURLsFromHTML(input, "https://example.com")).toEqual(["https://example.com/page1"]);
}
);

test("getURLsFromHTML returns relative URLs resolved to absolute", () => {
  const input = `<html><body><a href="/page2">Page 2</a></body></html>`;
  expect(getURLsFromHTML(input, "https://example.com")).toEqual(["https://example.com/page2"]);
});


test("getImagesFromHTML relative URL resolved to absolute", () => {
  const input = `<html><body><img src="/logo.png" alt="Logo"></body></html>`;
  expect(getImagesFromHTML(input, "https://crawler-test.com")).toEqual([
    "https://crawler-test.com/logo.png",
  ]);
});

test("getImagesFromHTML absolute URL kept as-is", () => {
  const input = `<html><body><img src="https://cdn.example.com/photo.jpg"></body></html>`;
  expect(getImagesFromHTML(input, "https://example.com")).toEqual([
    "https://cdn.example.com/photo.jpg",
  ]);
});

test("getImagesFromHTML returns multiple images", () => {
  const input = `<html><body>
    <img src="/img/a.png">
    <img src="/img/b.png">
    <img src="/img/c.png">
  </body></html>`;
  expect(getImagesFromHTML(input, "https://example.com")).toEqual([
    "https://example.com/img/a.png",
    "https://example.com/img/b.png",
    "https://example.com/img/c.png",
  ]);
});

test("getImagesFromHTML skips img tags with no src", () => {
  const input = `<html><body><img alt="no src here"></body></html>`;
  expect(getImagesFromHTML(input, "https://example.com")).toEqual([]);
});

test("getImagesFromHTML returns empty array when no images", () => {
  const input = `<html><body><p>No images here.</p></body></html>`;
  expect(getImagesFromHTML(input, "https://example.com")).toEqual([]);
});


test("extractPageData basic", () => {
  const inputURL = "https://crawler-test.com";
  const inputBody = `
    <html><body>
      <h1>Test Title</h1>
      <p>This is the first paragraph.</p>
      <a href="/link1">Link 1</a>
      <img src="/image1.jpg" alt="Image 1">
    </body></html>
  `;
  expect(extractPageData(inputBody, inputURL)).toEqual({
    url: "https://crawler-test.com",
    heading: "Test Title",
    first_paragraph: "This is the first paragraph.",
    outgoing_links: ["https://crawler-test.com/link1"],
    image_urls: ["https://crawler-test.com/image1.jpg"],
  });
});

test("extractPageData falls back to h2 and returns empty arrays when no links or images", () => {
  const inputURL = "https://example.com";
  const inputBody = `
    <html><body>
      <h2>Fallback Heading</h2>
      <p>Only paragraph.</p>
    </body></html>
  `;
  expect(extractPageData(inputBody, inputURL)).toEqual({
    url: "https://example.com",
    heading: "Fallback Heading",
    first_paragraph: "Only paragraph.",
    outgoing_links: [],
    image_urls: [],
  });
});

test("extractPageData returns empty strings and arrays when page has no content", () => {
  const inputURL = "https://example.com/empty";
  const inputBody = `<html><body></body></html>`;
  expect(extractPageData(inputBody, inputURL)).toEqual({
    url: "https://example.com/empty",
    heading: "",
    first_paragraph: "",
    outgoing_links: [],
    image_urls: [],
  });
});
