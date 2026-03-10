import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import cors from 'cors';
import express from 'express';
import { env } from './config/env.js';
import { apiRouter } from './routes/index.js';
import { errorHandler } from './middleware/error-handler.js';

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const clientDistCandidates = [
  path.resolve(process.cwd(), 'client/dist'),
  path.resolve(currentDir, '../../../../client/dist'),
  path.resolve(currentDir, '../../../client/dist')
];

const clientDistPath = clientDistCandidates.find((candidate) => fs.existsSync(candidate));

export const createApp = () => {
  const app = express();

  app.use(
    cors({
      origin: env.CLIENT_ORIGIN
    })
  );
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_request, response) => {
    response.json({ ok: true });
  });

  app.use('/api', apiRouter);

  if (clientDistPath) {
    app.use(express.static(clientDistPath));

    app.use((request, response, next) => {
      if (request.path.startsWith('/api')) {
        next();
        return;
      }

      response.sendFile(path.join(clientDistPath, 'index.html'));
    });
  }

  app.use(errorHandler);

  return app;
};
