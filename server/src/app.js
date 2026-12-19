import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import apiRouter from './routes/index.js';
import { notFound } from './middleware/notFound.js';
import { errorHandler } from './middleware/errorHandler.js';

/**
 * Builds and configures the Express application without starting an HTTP listener.
 */
export function createApp({ clientOrigin = '*', enableLogging = true } = {}) {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: clientOrigin === '*' ? true : clientOrigin.split(',').map((s) => s.trim()),
      credentials: true,
    })
  );
  app.use(express.json({ limit: '1mb' }));

  if (enableLogging) {
    app.use(morgan('dev'));
  }

  app.use('/api', apiRouter);
  app.use(notFound);
  app.use(errorHandler);

  return app;
}
