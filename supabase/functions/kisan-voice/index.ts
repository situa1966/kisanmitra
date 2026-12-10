import { createVoiceHandler } from './brain.mjs';

const origins = new Set(
  (Deno.env.get('KISAN_VOICE_ORIGINS') ?? 'https://kisanmitra.store,https://www.kisanmitra.store')
    .split(',').map((origin) => origin.trim()),
);
const voice = createVoiceHandler(Deno.env.get('GEMINI_API_KEY'));

Deno.serve(async (request: Request) => {
  const origin = request.headers.get('origin');
  if (!origin || !origins.has(origin)) return new Response(null, { status: 403 });

  const cors = {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'content-type',
    'Vary': 'Origin',
  };
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });

  const ip = request.headers.get('x-real-ip') ?? request.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  const response = await voice(request, ip);
  for (const [name, value] of Object.entries(cors)) response.headers.set(name, value);
  return response;
});
