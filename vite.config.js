import { Readable } from 'node:stream';
import { defineConfig, loadEnv } from 'vite';
import { createVoiceHandler } from './supabase/functions/kisan-voice/brain.mjs';

export default defineConfig(({ mode }) => {
  const { GEMINI_API_KEY } = loadEnv(mode, process.cwd(), 'GEMINI_');
  const voice = createVoiceHandler(GEMINI_API_KEY);
  return {
    plugins: [{
      name: 'kisanmitra-local-voice',
      configureServer(server) {
        server.middlewares.use('/api/kisan-voice', async (req, res) => {
          if (req.headers.origin && !/^https?:\/\/(?:localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/.test(req.headers.origin)) {
            res.writeHead(403).end();
            return;
          }
          const request = new Request('http://localhost/api/kisan-voice', {
            method: req.method,
            headers: req.headers,
            ...(req.method === 'POST' ? { body: Readable.toWeb(req), duplex: 'half' } : {}),
          });
          const reply = await voice(request, req.socket.remoteAddress);
          res.writeHead(reply.status, Object.fromEntries(reply.headers));
          res.end(Buffer.from(await reply.arrayBuffer()));
        });
      },
    }],
  };
});
