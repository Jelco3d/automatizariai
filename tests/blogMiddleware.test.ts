import { expect, test } from 'bun:test';
import middleware from '../middleware';
import { BLOG_LIST_DATA_ID } from '../src/lib/blogList';

test('blog initial data, public filters, canonical, 404 and fail-open remain intact', async () => {
  const originalFetch = globalThis.fetch;
  const shell = '<html><head><title>Shell</title></head><body><div id="root"></div></body></html>';
  const post = { slug: 'published', title: 'Published', published_at: '2026-11-17T12:00:00Z', views: 12 };
  const urls: string[] = [];
  try {
    globalThis.fetch = Object.assign(async (input: RequestInfo | URL) => {
      const url = String(input);
      urls.push(url);
      return url.includes('/rest/v1/') ? Response.json([post]) :
        new Response(shell, { headers: { 'content-type': 'text/html' } });
    }, { preconnect: originalFetch.preconnect });
    const response = await middleware(new Request('https://aiautomatizari.ro/blog'));
    expect(response?.status).toBe(200);
    const html = await response?.text() || '';
    expect(urls.some((url) => url.includes('status=eq.published') && url.includes('published_at=lte.'))).toBe(true);
    expect((html.match(/rel="canonical"/g) || []).length).toBe(1);
    const data = html.match(new RegExp(`<script type="application/json" id="${BLOG_LIST_DATA_ID}">([\\s\\S]*?)</script>`))?.[1];
    expect(data).toBeDefined();
    if (!data) throw new Error('Initial list missing');
    expect(JSON.parse(data)[0].slug).toBe(post.slug);
    expect(html.indexOf(`id="${BLOG_LIST_DATA_ID}"`)).toBeLessThan(html.indexOf('</head>'));
    const missing = await middleware(new Request('https://aiautomatizari.ro/nonexistent-perf-check'));
    expect(missing?.status).toBe(404);
    expect(await missing?.text()).toContain('noindex');
    globalThis.fetch = Object.assign(async () => { throw new Error('network unavailable'); }, { preconnect: originalFetch.preconnect });
    expect(await middleware(new Request('https://aiautomatizari.ro/blog'))).toBeUndefined();
  } finally { globalThis.fetch = originalFetch; }
});