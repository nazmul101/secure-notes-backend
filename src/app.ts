import express from 'express';
import cors from 'cors';
import config from './config';
import { errorHandler, notFound } from './middleware';
import usersRoutes from './module/users/routes';
import notesRoutes from './module/notes/routes';
import postsRoutes from './module/posts/routes';
import adminRoutes from './module/admin/routes';

const app = express();

app.use(cors({ origin: config.clientUrl }));
app.use(express.json());

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

app.use('/api', usersRoutes);
app.use('/api/notes', notesRoutes);
app.use('/api/posts', postsRoutes);
app.use('/api/admin', adminRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
