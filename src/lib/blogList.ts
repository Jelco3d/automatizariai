/** Public listing fields only; shared by middleware and the browser. */
export const BLOG_LIST_FIELDS = 'slug,title,excerpt,subtitle,author_name,published_at,cover_image,views';
export const BLOG_LIST_DATA_ID = 'blog-list-data';

export type BlogCard = {
  slug: string;
  title: string;
  excerpt: string | null;
  subtitle: string | null;
  author_name: string | null;
  published_at: string;
  cover_image: string | null;
  views: number | null;
};

export function parseBlogCards(value: unknown): BlogCard[] | null {
  if (!Array.isArray(value)) return null;
  const cards: BlogCard[] = [];
  for (const row of value) {
    if (!row || typeof row !== 'object' || typeof row.slug !== 'string' ||
      typeof row.title !== 'string' || typeof row.published_at !== 'string') return null;
    cards.push({
      slug: row.slug, title: row.title, published_at: row.published_at,
      excerpt: typeof row.excerpt === 'string' ? row.excerpt : null,
      subtitle: typeof row.subtitle === 'string' ? row.subtitle : null,
      author_name: typeof row.author_name === 'string' ? row.author_name : null,
      cover_image: typeof row.cover_image === 'string' ? row.cover_image : null,
      views: typeof row.views === 'number' ? row.views : null,
    });
  }
  return cards;
}

/** Keep JSON out of #root so createRoot cannot remove it before a lazy page loads. */
export function serializeBlogCards(posts: BlogCard[]): string {
  return JSON.stringify(posts).replace(/</g, '\\u003c').replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
}

const LOCAL_COVERS = new Set(['automatizari-ai', 'agent-ai-pentru-firme', 'agent-ai-vs-chatbot']);

export function blogThumbnail(cover: string): { src: string; srcSet?: string } {
  try {
    const url = new URL(cover, 'https://aiautomatizari.ro');
    const name = url.pathname.match(/^\/blog\/([^/]+)\.png$/)?.[1];
    if (['aiautomatizari.ro', 'www.aiautomatizari.ro'].includes(url.hostname) && name && LOCAL_COVERS.has(name)) {
      return { src: `/blog/${name}-320.webp`, srcSet: `/blog/${name}-160.webp 160w, /blog/${name}-320.webp 320w` };
    }
  } catch { /* Preserve private signed links and unrecognized covers unchanged. */ }
  return { src: cover };
}