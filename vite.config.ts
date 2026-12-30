import { defineConfig, loadEnv, Plugin } from 'vite';
import react from '@vitejs/plugin-react';

function seoPlugin(rawSiteUrl?: string): Plugin {
  const siteUrl = rawSiteUrl?.trim().replace(/\/+$/, '');

  return {
    name: 'yuga-seo-plugin',
    transformIndexHtml(html) {
      if (!siteUrl) return html;

      const canonicalTag = `    <link rel="canonical" href="${siteUrl}/" />\n    <meta property="og:url" content="${siteUrl}/" />`;

      return html
        .replace(
          '    <!-- Open Graph / Social Share Thumbnail -->',
          `${canonicalTag}\n\n    <!-- Open Graph / Social Share Thumbnail -->`
        )
        .replaceAll('"/og-thumbnail.jpg"', `"${siteUrl}/og-thumbnail.jpg"`);
    },
    generateBundle() {
      if (!siteUrl) return;

      const lastmod = new Date().toISOString().slice(0, 10);

      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${siteUrl}/</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
</urlset>
`,
      });

      this.emitFile({
        type: 'asset',
        fileName: 'robots.txt',
        source: `User-agent: *
Allow: /
Disallow: /admin

Sitemap: ${siteUrl}/sitemap.xml
`,
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  return {
    base: '/',
    plugins: [react(), seoPlugin(env.VITE_SITE_URL)],
    build: {
      target: 'es2020',
      cssCodeSplit: true,
      rollupOptions: {
        output: {
          manualChunks: {
            'vendor-react': ['react', 'react-dom'],
            'vendor-motion': ['framer-motion'],
            'vendor-icons': ['lucide-react'],
          },
        },
      },
    },
    server: {
      host: true,
      port: 3000,
      open: true,
    },
  };
});
