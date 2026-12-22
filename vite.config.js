import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: '/ReactFac/',
  plugins: [
    react(),
    {
      name: 'block-disallowed-methods',
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          const disallowed = ['TRACE', 'TRACK', 'DEBUG'];
          if (disallowed.includes(req.method?.toUpperCase())) {
            res.statusCode = 405;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ success: false, message: 'Method Not Allowed' }));
            return;
          }
          next();
        });
      }
    }
  ],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return;
          if (id.includes('xlsx')) return 'vendor-xlsx';
          if (id.includes('jspdf') || id.includes('html2canvas')) return 'vendor-pdf';
          if (id.includes('recharts')) return 'vendor-charts';
          if (id.includes('react-router') || id.includes('@reduxjs') || id.includes('react-redux')) return 'vendor-router-state';
          if (id.includes('react-dom') || id.includes('/react/')) return 'vendor-react';
        },
      },
    },
  },
  server: {
    proxy: {
      '/api': {
        //target: 'http://localhost:3001',
        target: 'https://dpdmis.in/FacNodeAPI',
        changeOrigin: true,
        secure: false,
      },
    },
  },
})