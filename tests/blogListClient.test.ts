import { expect, mock, test } from 'bun:test';

const initial = [{ slug: 'first', title: 'First', published_at: '2026-11-17T12:00:00Z' }];
let complete: (value: { data: unknown; error: unknown }) => void = () => {};
let requests = 0;
const filters: unknown[][] = [];
const query = {
  select: (fields: string) => { filters.push(['select', fields]); return query; },
  eq: (field: string, value: string) => { filters.push(['eq', field, value]); return query; },
  lte: (field: string, value: string) => { filters.push(['lte', field, value]); return query; },
  order: () => { requests++; return new Promise<{ data: unknown; error: unknown }>((resolve) => { complete = resolve; }); },
};
mock.module('@/integrations/supabase/client', () => ({ supabase: { from: () => query } }));
Object.defineProperty(globalThis, 'window', { configurable: true, value: { location: { pathname: '/blog' } } });
Object.defineProperty(globalThis, 'document', { configurable: true, value: {
  getElementById: () => ({ textContent: JSON.stringify(initial) }),
} });

test('server list is available immediately; early and mounted loading share one request; errors retain it', async () => {
  const { initialBlogList, loadBlogList } = await import('../src/lib/blogListClient');
  expect(initialBlogList()?.[0].slug).toBe('first');
  const early = loadBlogList();
  const mounted = loadBlogList();
  expect(early).toBe(mounted);
  expect(requests).toBe(1);
  expect(filters).toContainEqual(['eq', 'status', 'published']);
  const dateFilter = filters.find((filter) => filter[0] === 'lte');
  expect(dateFilter?.[1]).toBe('published_at');
  expect(Number.isNaN(Date.parse(String(dateFilter?.[2])))).toBe(false);
  complete({ data: null, error: { message: 'unavailable' } });
  expect((await early)?.[0].slug).toBe('first');
  expect(initialBlogList()?.[0].slug).toBe('first');
  const refresh = loadBlogList();
  complete({ data: [{ ...initial[0], slug: 'newer' }], error: null });
  expect((await refresh)?.[0].slug).toBe('newer');
  expect((await loadBlogList())?.[0].slug).toBe('newer');
  expect(requests).toBe(2);
});