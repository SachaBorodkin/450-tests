import express from 'express';
import morgan from 'morgan';
import cors from 'cors';
import tasksRouter from './routes/tasks.js';
import dotenv from 'dotenv';
dotenv.config();
const app = express();
app.use(cors());
app.use(express.json({ limit: '100kb' }));
app.use(morgan('dev'));
app.use('/api/tasks', tasksRouter);
app.use((req, res) => {
  return res.status(404).json({ error: 'Route inconnue' });
});
app.use((err, req, res, next) => {
  const status = err?.status || err?.statusCode || 500;
  console.error('[ERREUR]', status, err?.message);
  if (err?.type === 'entity.too.large') {
    return res.status(413).json({ error: 'Corps de requête trop volumineux' });
  }
  const message = status >= 500 ? 'Erreur interne du serveur' : 'Requête invalide';
  return res.status(status).json({ error: message });
});
export default app;
