import express, { type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import app from './api/index.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  // Serve formatted assignment PDF explicitly (inline preview or ?download=1 attachment)
  const pdfFilename = '202515015_BayuEkaPutra_PortofolioSpringBoot.pdf';
  app.get(`/${pdfFilename}`, (req: Request, res: Response) => {
    const publicPdf = path.resolve(__dirname, 'public', pdfFilename);
    const distPdf = path.resolve(__dirname, 'dist', pdfFilename);
    const targetPdf = fs.existsSync(publicPdf) ? publicPdf : distPdf;
    if (!fs.existsSync(targetPdf)) {
      res.status(404).send('Berkas PDF tidak ditemukan.');
      return;
    }
    const isDownload = req.query.download === '1';
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `${isDownload ? 'attachment' : 'inline'}; filename="${pdfFilename}"`
    );
    res.setHeader('Cache-Control', 'no-cache');
    res.sendFile(targetPdf);
  });

  // Mount Vite middleware in dev, or static dist in production
  const isProduction = process.env.NODE_ENV === 'production';
  const distDir = path.resolve(__dirname, 'dist');
  let viteMounted = false;

  if (!isProduction) {
    try {
      const { createServer: createViteServer } = await import('vite');
      const vite = await createViteServer({
        server: { middlewareMode: true },
        appType: 'spa',
      });
      app.use(vite.middlewares);
      viteMounted = true;
    } catch (err) {
      if (!fs.existsSync(distDir)) {
        throw err;
      }
      console.warn('Vite tidak tersedia, menyajikan berkas produksi dari dist/.');
    }
  }

  if (!viteMounted && fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const PORT = Number.parseInt(process.env.PORT ?? '3000', 10) || 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server portofolio berjalan pada http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Gagal menjalankan server:', err);
  process.exit(1);
});

