import { supabase } from '@/integrations/supabase/client';
import { BLOG_LIST_DATA_ID, BLOG_LIST_FIELDS, parseBlogCards, type BlogCard } from './blogList';

function readInitialList(): BlogCard[] | null {
  if (typeof document === 'undefined' || window.location.pathname.replace(/\/+$/, '') !== '/blog') return null;
  try {
    const data = document.getElementById(BLOG_LIST_DATA_ID)?.textContent;
    return data ? parseBlogCards(JSON.parse(data)) : null;
  } catch { return null; }
}

let cached = readInitialList();
let fetchedAt = 0;
let pending: Promise<BlogCard[] | null> | undefined;

export function initialBlogList(): BlogCard[] | null {
  return cached;
}

/** One request shared by early page loading and the mounted list. */
export function loadBlogList(): Promise<BlogCard[] | null> {
  if (pending) return pending;
  if (cached && Date.now() - fetchedAt < 60_000) return Promise.resolve(cached);
  pending = (async () => {
    try {
      const { data, error } = await supabase.from('blog_posts').select(BLOG_LIST_FIELDS)
        .eq('status', 'published').lte('published_at', new Date().toISOString())
        .order('published_at', { ascending: false });
      if (error) return cached;
      const posts = parseBlogCards(data);
      if (posts) { cached = posts; fetchedAt = Date.now(); }
      return cached;
    } catch { return cached; }
    finally { pending = undefined; }
  })();
  return pending;
}