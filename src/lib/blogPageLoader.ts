let page: Promise<typeof import('../pages/Blog')> | undefined;

export function loadBlogPage() {
  page ??= import('../pages/Blog').catch((error: unknown) => {
    page = undefined;
    throw error;
  });
  return page;
}