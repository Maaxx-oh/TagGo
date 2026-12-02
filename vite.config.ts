import { defineConfig } from 'vite';

const pptxMimePlugin = () => ({
  name: 'pptx-mime-headers',
  configureServer(server) {
    server.middlewares.use((req, res, next) => {
      if (req.url && req.url.split('?')[0].endsWith('.pptx')) {
        res.setHeader(
          'Content-Type',
          'application/vnd.openxmlformats-officedocument.presentationml.presentation'
        );
        res.setHeader(
          'Content-Disposition',
          'attachment; filename="TagGo_Business_Canvas_and_Readiness_Deck.pptx"'
        );
      }
      next();
    });
  },
});

export default defineConfig({
  base: './',
  plugins: [pptxMimePlugin()],
  server: {
    port: 3000,
    host: '0.0.0.0',
    hmr: false,
  },
});
