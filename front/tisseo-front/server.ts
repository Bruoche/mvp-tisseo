import { APP_BASE_HREF } from '@angular/common';
import { CommonEngine } from '@angular/ssr';
import express from 'express';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve } from 'node:path';
import bootstrap from './src/main.server';
import { hostname } from 'node:os'
import { BACKEND_URL } from './src/app/backend';

// Set by Ansible from the private Route 53 record of the internal load
// balancer. The default only covers a backend running on the same machine,
// which is the local-development case.
const BACKEND = (process.env['TISSEO_FRONT_BACK_URL'] ?? 'http://127.0.0.1:8080').replace(/\/+$/, '');

// The Express app is exported so that it can be used by serverless Functions.
export function app(): express.Express {
  const server = express();
  const serverDistFolder = dirname(fileURLToPath(import.meta.url));
  const browserDistFolder = resolve(serverDistFolder, '../browser');
  const indexHtml = join(serverDistFolder, 'index.server.html');

  const commonEngine = new CommonEngine();

  server.get('/server.name.json', (req, res) => {
    res.set('Cache-Control', 'no-store');
    res.json({ name: process.env['TISSEO_FRONT_SERVER_NAME'] || hostname() })
  })

  server.set('view engine', 'html');
  server.set('views', browserDistFolder);

  // Liveness probe for the load balancer. Deliberately does not touch the
  // backend: an unreachable API must not take the frontend out of service.
  server.get('/healthz', (_req, res) => {
    res.type('text/plain').send('ok');
  });

  server.get('/api/stops', async (_req, res) => {
      const r = await fetch(`${BACKEND}/stops`);
      res.status(r.status).json(await r.json());
  });
  server.get('/api/stop/:id', async (req, res) => {
    const r = await fetch(`${BACKEND}/stop/${encodeURIComponent(req.params.id)}`);
    res.status(r.status).json(await r.json());
  });
  
  // Example Express Rest API endpoints
  // server.get('/api/**', (req, res) => { });
  // Serve static files from /browser
  server.get('*.*', express.static(browserDistFolder, {
    maxAge: '1y'
  }));
  // All regular routes use the Angular engine
  server.get('*', (req, res, next) => {
    const { protocol, originalUrl, baseUrl, headers } = req;
    commonEngine
      .render({
        bootstrap,
        documentFilePath: indexHtml,
        url: `${protocol}://${headers.host}${originalUrl}`,
        publicPath: browserDistFolder,
        providers: [
          { provide: APP_BASE_HREF, useValue: baseUrl },
          { provide: BACKEND_URL, useValue: BACKEND },
        ],
      })
      .then((html) => res.send(html))
      .catch((err) => next(err));
  });

  return server;
}

function run(): void {
  const port = process.env['TISSEO_FRONT_PORT'] || process.env['PORT'] || 4000;

  // Start up the Node server
  const server = app();
  server.listen(port, () => {
    console.log(`Node Express server listening on http://localhost:${port}`);
  });
}

run();
