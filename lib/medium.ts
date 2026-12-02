import { siteConfig, writing } from "@/config/site";

export type Post = {
  title: string;
  url: string;
  date: string; // ISO
  excerpt: string;
  tags: string[];
  minutes: number;
};

const FEED_URL = `https://medium.com/feed/${siteConfig.mediumHandle}`;

/* Medium's feed only ever returns the latest ~10 posts. Re-fetched at most every 6 hours. */
const REVALIDATE_SECONDS = 60 * 60 * 6;

const entities: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  rsquo: "’",
  lsquo: "‘",
  rdquo: "”",
  ldquo: "“",
  mdash: "—",
  ndash: "–",
  hellip: "…",
};

function decode(text: string) {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, code: string) => {
    if (code[0] === "#") {
      const num = code[1].toLowerCase() === "x" ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
      return Number.isNaN(num) ? match : String.fromCodePoint(num);
    }
    return entities[code.toLowerCase()] ?? match;
  });
}

function stripTags(html: string) {
  return decode(html.replace(/<[^>]*>/g, " ")).replace(/\s+/g, " ").trim();
}

function tag(block: string, name: string) {
  const match = block.match(new RegExp(`<${name}>([\\s\\S]*?)</${name}>`));
  if (!match) return "";
  return match[1].replace(/^\s*<!\[CDATA\[([\s\S]*?)\]\]>\s*$/, "$1").trim();
}

function excerptOf(html: string) {
  /* First real paragraph — skips the cover image and one-word lines. */
  for (const [, inner] of html.matchAll(/<p>([\s\S]*?)<\/p>/g)) {
    const text = stripTags(inner);
    if (text.length < 40) continue;
    return text.length > 170 ? `${text.slice(0, 167).replace(/\s+\S*$/, "")}…` : text;
  }
  return "";
}

function parse(xml: string): Post[] {
  return xml
    .split("<item>")
    .slice(1)
    .map((block) => {
      const html = tag(block, "content:encoded");
      const words = stripTags(html).split(" ").length;
      const published = new Date(tag(block, "pubDate"));

      return {
        title: stripTags(tag(block, "title")),
        /* Drop Medium's tracking query string. */
        url: tag(block, "link").split("?")[0],
        date: Number.isNaN(published.getTime()) ? "" : published.toISOString(),
        excerpt: excerptOf(html),
        tags: [...block.matchAll(/<category>([\s\S]*?)<\/category>/g)].map(([, raw]) =>
          raw.replace(/^\s*<!\[CDATA\[([\s\S]*?)\]\]>\s*$/, "$1").trim(),
        ),
        minutes: Math.max(1, Math.round(words / 220)),
      };
    })
    .filter((post) => post.title && post.url && post.date);
}

/** Latest Medium posts, newest first. Returns [] if Medium can't be reached, so the page never breaks. */
export async function getPosts(limit = writing.count): Promise<Post[]> {
  try {
    const res = await fetch(FEED_URL, {
      headers: { "User-Agent": "Mozilla/5.0 (compatible; portfolio-feed)" },
      next: { revalidate: REVALIDATE_SECONDS },
    });
    if (!res.ok) return [];
    const posts = parse(await res.text())
      .filter((post) => !writing.hidden.some((id) => post.url.endsWith(id)))
      .sort((a, b) => b.date.localeCompare(a.date));

    const isPinned = (post: Post) => writing.pinned.some((id) => post.url.endsWith(id));
    const picked = [...posts.filter(isPinned), ...posts.filter((post) => !isPinned(post))].slice(0, limit);

    /* Pinned posts take a slot, but the final list is still shown newest first. */
    return picked.sort((a, b) => b.date.localeCompare(a.date));
  } catch {
    return [];
  }
}
