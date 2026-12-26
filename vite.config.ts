import { defineConfig, loadEnv, type Connect } from 'vite';
import react from '@vitejs/plugin-react';

function demoApiMiddleware(serverEnv: Record<string, string>): Connect.NextHandleFunction {
  const runCounts = new Map<string, number>();

  return (req, res, next) => {
    const url = req.url ?? '';

    if (req.method === 'POST' && url.startsWith('/v1/summarize')) {
      res.statusCode = 200;
      res.setHeader('Content-Type', 'application/json');
      res.end(
        JSON.stringify({
          ok: true,
          summary:
            'Q4 architecture prioritizes zero-trust boundaries and server-side secret isolation.',
        })
      );
      return;
    }

    if (req.method === 'POST' && url.startsWith('/api/summarize')) {
      const serverKeyPresent = Boolean(serverEnv.GEMINI_API_KEY);
      res.statusCode = 200;
      res.setHeader('Content-Type', 'application/json');
      res.end(
        JSON.stringify({
          ok: true,
          serverKeyUsed: serverKeyPresent,
          summary:
            'Q4 architecture prioritizes zero-trust boundaries and server-side secret isolation.',
        })
      );
      return;
    }

    if (req.method === 'POST' && url.startsWith('/api/ai-summarize')) {
      const isSecured = url.includes('mode=secured');
      const runId = String(req.headers['x-demo-run-id'] ?? 'default');
      const count = (runCounts.get(runId) ?? 0) + 1;
      runCounts.set(runId, count);

      if (isSecured && count > 5) {
        res.statusCode = 429;
        res.setHeader('Content-Type', 'application/json');
        res.setHeader('Retry-After', '60');
        res.end(
          JSON.stringify({
            error: 'Too Many Requests',
            limit: 5,
            windowMs: 60000,
          })
        );
        return;
      }

      res.statusCode = 200;
      res.setHeader('Content-Type', 'application/json');
      res.end(
        JSON.stringify({
          ok: true,
          requestNumber: count,
          summary: 'Summarized payload.',
        })
      );
      return;
    }

    next();
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  return {
    plugins: [
      react(),
      {
        name: 'demo-api-middleware',
        configureServer(server) {
          server.middlewares.use(demoApiMiddleware(env));
        },
        configurePreviewServer(server) {
          server.middlewares.use(demoApiMiddleware(env));
        },
      },
    ],
  };
});
