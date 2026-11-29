import { createRoot } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import App from './App.tsx';
import './index.css';
import { loadBlogPage } from './lib/blogPageLoader';
import { loadBlogList } from './lib/blogListClient';

// Create a client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000, // 1 minute
      retry: 2,
    },
  },
});

function renderApp() {
  const root = document.getElementById('root');
  if (!root) return;
  createRoot(root).render(
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  );
}

if (window.location.pathname.replace(/\/+$/, '') === '/blog') {
  // Keep the server list visible while the route chunk loads; fetch in parallel.
  void loadBlogList();
  void loadBlogPage().then(renderApp, renderApp);
} else {
  renderApp();
}