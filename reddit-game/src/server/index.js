import { Hono } from 'hono';
const app = new Hono();
app.get('/api/health', c => c.json({ ok: true }));
app.get('/api/score', c => c.json({ score: 0 }));
export default app;