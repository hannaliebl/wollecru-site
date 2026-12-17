// Posts from the farm's Substack, fetched when the site builds. A scheduled
// GitHub Action rebuilds the site daily so new posts show up on their own
// (.github/workflows/rebuild.yml).
import Fetch from "@11ty/eleventy-fetch";
import { XMLParser } from "fast-xml-parser";
import meta from "./meta.js";

const EXCERPT_LENGTH = 280;
const IMAGE_WIDTH = 800;

// Substack text is HTML, so &#8217; etc. survive XML parsing.
const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
function decode(text) {
  return text.replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (match, code) => {
    if (code[0] !== "#") return ENTITIES[code.toLowerCase()] ?? match;
    const n = code[1].toLowerCase() === "x" ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
    return String.fromCodePoint(n);
  });
}

function htmlToText(html) {
  return decode(String(html ?? "").replace(/<[^>]*>/g, " ")).replace(/\s+/g, " ").trim();
}

// Cut at a word boundary so excerpts don't end mid-word.
function excerpt(text) {
  if (text.length <= EXCERPT_LENGTH) return text;
  return text.slice(0, text.lastIndexOf(" ", EXCERPT_LENGTH)).replace(/[\s.,;:–—-]+$/, "") + "…";
}

// Substack's image CDN resizes on the fly: ask for a smaller copy than the
// 1456px (or full-size) original.
function resize(url) {
  if (!url?.includes("substackcdn.com/image/fetch/")) return url;
  if (/,w_\d+/.test(url)) return url.replace(/,w_\d+/, `,w_${IMAGE_WIDTH}`);
  return url.replace(/(\/image\/fetch\/(?:\$s_![^,]+!,)?)/, `$1w_${IMAGE_WIDTH},c_limit,`);
}

// The cover image if the post has one, otherwise its first photo.
function image(item) {
  const html = String(item["content:encoded"] ?? "");
  const src = item.enclosure?.["@_url"] ?? html.match(/<img[^>]*\ssrc="([^"]+)"/)?.[1];
  return src ? resize(decode(src)) : null;
}

export default async function () {
  const url = new URL("/feed", meta.substack).href;
  try {
    // Cached for an hour locally so `npm start` doesn't refetch on every save.
    // Netlify starts with an empty cache, so each deploy gets the latest posts.
    const xml = await Fetch(url, { duration: "1h", type: "text" });
    const feed = new XMLParser({ ignoreAttributes: false }).parse(xml);
    const items = [feed.rss.channel.item ?? []].flat();
    return {
      posts: items.map((item) => {
        const description = htmlToText(item.description);
        return {
          title: htmlToText(item.title),
          url: item.link,
          date: new Date(item.pubDate),
          // Some descriptions are just "Hello!", so fall back to the post itself.
          excerpt: excerpt(description.length >= 80 ? description : htmlToText(item["content:encoded"])),
          image: image(item),
        };
      }),
    };
  } catch (error) {
    // Don't block the deploy (e.g. a CMS edit) because Substack is down; the
    // page shows a link to Substack instead.
    console.warn(`[newsletter] Couldn't load ${url}: ${error.message}`);
    return { posts: [] };
  }
}
