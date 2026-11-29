import { describe, expect, test } from 'bun:test';
import { blogThumbnail, parseBlogCards, serializeBlogCards } from '../src/lib/blogList';

const row = {
  slug: 'automatizari-ai', title: 'Automatizări AI', published_at: '2026-11-17T12:00:00Z',
  excerpt: null, subtitle: null, author_name: null, cover_image: '/blog/automatizari-ai.png', views: 10,
};

describe('Public blog listing', () => {
  test('retains listing fields but does not transfer article bodies or private fields', () => {
    const result = parseBlogCards([{ ...row, content: 'Long article body', internal_notes: 'private' }]);
    expect(result).toEqual([row]);
  });
  test('rejects malformed responses instead of treating them as an empty blog', () => {
    expect(parseBlogCards({ error: 'unavailable' })).toBeNull();
    expect(parseBlogCards([{ slug: 'missing-fields' }])).toBeNull();
    expect(parseBlogCards([])).toEqual([]);
  });
  test('embedded data cannot terminate its JSON script and round trips unchanged', () => {
    const posts = [{ ...row, title: '</script><script>alert(1)</script>&\u2028' }];
    const json = serializeBlogCards(posts);
    expect(json.includes('<')).toBe(false);
    expect(JSON.parse(json)).toEqual(posts);
  });
  test('known local PNGs use responsive derivatives and retain originals', () => {
    expect(blogThumbnail('/blog/automatizari-ai.png')).toEqual({
      src: '/blog/automatizari-ai-320.webp',
      srcSet: '/blog/automatizari-ai-160.webp 160w, /blog/automatizari-ai-320.webp 320w',
    });
    expect(blogThumbnail('https://aiautomatizari.ro/blog/agent-ai-vs-chatbot.png').src)
      .toBe('/blog/agent-ai-vs-chatbot-320.webp');
  });
  test('preserves signed storage URLs and third-party images byte-for-byte', () => {
    for (const cover of [
      'https://storage.example.com/storage/v1/object/sign/blog-images/cover.png?token=signed',
      'https://other.example.com/blog/automatizari-ai.png',
      '/blog/new-cover.png',
    ]) expect(blogThumbnail(cover)).toEqual({ src: cover });
  });
});