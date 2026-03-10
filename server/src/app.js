import cors from 'cors';
import express from 'express';
import { env } from './config/env.js';
import { assignmentRouter } from './routes/assignmentRoutes.js';

export const app = express();

app.use(
  cors({
    origin: env.clientOrigin
  })
);
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/assignments', assignmentRouter);

app.use((error, _req, res, _next) => {
  const status = error.status || 500;
  res.status(status).json({
    message: error.message || 'Internal server error.'
  });
});
