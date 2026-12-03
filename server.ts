import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
// Sprout coach logic is shared with the Vercel serverless functions in api/coach/.
import { analyzeWriting, checkFix, type CoachResponse } from './api/_lib/coach.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

const app = express();
app.use(express.json({ limit: '64kb' }));

function send(res: express.Response, result: CoachResponse) {
  res.setHeader('X-Coach-Source', result.source);
  if (result.error) res.setHeader('X-Coach-Error', result.error);
  if (result.model) res.setHeader('X-Coach-Model', result.model);
  res.status(result.status).json(result.body);
}

app.post('/api/coach/analyze', async (req, res) => {
  send(res, await analyzeWriting(req.body));
});

app.post('/api/coach/check-fix', async (req, res) => {
  send(res, await checkFix(req.body));
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Grow My Words server listening on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
