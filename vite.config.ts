import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';
import type { Plugin } from 'vite';
import pkg from './package.json' with { type: 'json' };
import { APP_NAME } from './src/config.ts';

// On GitHub the path follows the repository name.
const repo = process.env.GITHUB_REPOSITORY?.split('/')[1] ?? pkg.name;
const base = `/${repo}/`;

/** The browser itself guarantees that nothing leaves the device: the page may not talk to any other server. */
function contentSecurityPolicy(): Plugin {
  const csp = [
    "default-src 'self'", "script-src 'self'", "connect-src 'self'", "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:", "font-src 'self'", "object-src 'none'", "base-uri 'none'", "form-action 'none'",
  ].join('; ');
  return {
    name: 'csp',
    apply: 'build',
    transformIndexHtml: () => [{ tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: csp }, injectTo: 'head-prepend' }],
  };
}

const icon = (src: string, sizes: string, purpose?: 'maskable') => ({ src, sizes, type: 'image/png', ...(purpose ? { purpose } : {}) });

export default defineConfig({
  base,
  define: { __APP_VERSION__: JSON.stringify(pkg.version) },
  plugins: [
    react(),
    tailwindcss(),
    contentSecurityPolicy(),
    { name: 'app-name', transformIndexHtml: (html) => html.replaceAll('%APP_NAME%', APP_NAME) },
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg', 'apple-touch-icon.png'],
      manifest: {
        id: base,
        name: APP_NAME,
        short_name: APP_NAME,
        description: 'Eine Sicherung für alle eigenen Apps.',
        lang: 'de',
        start_url: base,
        scope: base,
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#1a262e',
        theme_color: '#1a262e',
        icons: [icon('icon-192.png', '192x192'), icon('icon-512.png', '512x512'), icon('icon-maskable-512.png', '512x512', 'maskable')],
      },
      workbox: { globPatterns: ['**/*.{js,css,html,svg,png,woff2}'], navigateFallback: `${base}index.html` },
    }),
  ],
  test: { include: ['src/**/__tests__/**/*.test.ts'], environment: 'node', css: { include: [/index\.css/] } },
});
