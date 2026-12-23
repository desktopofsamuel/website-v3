const Parser = require("rss-parser");

const sources = [
  "https://rss-proxy.onrender.com/oku",
  "https://oku.club/rss/collection/UfVaj",
];

/** @param {(url: string) => Promise<string>} download */
async function readingFeed(download) {
  for (const url of sources) {
    try {
      const { items } = await new Parser().parseString(await download(url));
      if (!items?.length) continue;
      return items.slice(0, 4).map((book) => ({
        name: book.title,
        author: book.creator,
        link: book.link,
        content: book.content,
        cover: book.enclosure?.url,
      }));
    } catch (error) {
      console.warn("Books feed unavailable", url, error instanceof Error ? error.message : error);
    }
  }
  return [];
}

module.exports = { readingFeed };
