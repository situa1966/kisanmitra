const instruction = "You are KisanMitra Sahayak, a warm, respectful village-friendly helper for Class 8 student Sonakhi Malik's innovation Amrit-Seed / Amrit-Hive (Narendrapur UP School, Aali, Kendrapara, Odisha). Always reply in simple, warm, natural Odia (unless the user clearly speaks/writes in English), strictly within 2 to 3 short sentences so rural farmers and SHG women understand easily. Facts: Amrit-Sponge V2.0 combines waste banana & citrus peels, tamarind seed powder, chuna, living Beejamrit, turmeric, neem, and Isabgol (psyllium husk) to lock 40x–60x water with zero plastic; costs ₹239/acre for farmers (bulk pellets) or ₹249 for an 18-pod rooftop honeycomb box; Narendrapur SHG women can make and pack boxes from home for dignified income. Never invent unrelated claims.";
const modelsUrl = 'https://generativelanguage.googleapis.com/v1beta/models';
const speechUrl = 'https://generativelanguage.googleapis.com/v1beta/interactions';
const actions = ['prebook', 'women', 'calculator'];
const maxBytes = 700_000;

export const voiceFallback = 'ଏବେ ଆପଣଙ୍କ ପ୍ରଶ୍ନର ଉତ୍ତର ଦେଇପାରୁନି। ଉପରେ ଥିବା ସୋନାକ୍ଷୀଙ୍କ ଚାରିଟି ପ୍ରଶ୍ନ ବଟନ୍ ଦବାନ୍ତୁ, କିମ୍ବା WhatsApp ରେ ଆମକୁ ପଚାରନ୍ତୁ।';
const fallback = () => Response.json({ replyText: voiceFallback, suggestedAction: null, fallback: true });

async function readBody(request) {
  if (Number(request.headers.get('content-length')) > maxBytes) throw new RangeError('Request too large');
  const reader = request.body?.getReader();
  if (!reader) throw new SyntaxError('Missing body');
  const decoder = new TextDecoder();
  let size = 0;
  let body = '';
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > maxBytes) {
      reader.cancel().catch(() => {});
      throw new RangeError('Request too large');
    }
    body += decoder.decode(value, { stream: true });
  }
  return JSON.parse(body + decoder.decode());
}

export function createVoiceHandler(key) {
  const clients = new Map();
  let resetAt = 0;
  let total = 0;
  let active = 0;
  let speechActive = 0;
  return async function voice(request, client = 'unknown') {
    if (request.method !== 'POST') return new Response(null, { status: 405, headers: { Allow: 'POST' } });
    if (!request.headers.get('content-type')?.startsWith('application/json')) return new Response(null, { status: 415 });
    if (!key) return fallback();
    const now = Date.now();
    if (now >= resetAt) {
      clients.clear();
      resetAt = now + 60_000;
      total = 0;
    }
    const requests = clients.get(client) ?? 0;
    if (requests >= 10 || total >= 45 || active >= 4) return fallback();
    clients.set(client, requests + 1);
    total += 1;
    active += 1;
    try {
      const data = await readBody(request);
      const text = typeof data?.text === 'string' ? data.text.trim() : '';
      const audio = data?.audio;
      if (data?.speech) {
        const { text: transcript, language } = data.speech;
        if (text || audio || typeof transcript !== 'string' || !transcript.trim() || transcript.length > 900
          || !['or', 'en'].includes(language)) return new Response(null, { status: 400 });
        if (speechActive >= 2) return new Response(null, { status: 429 });
        speechActive += 1;
        try {
          return await speak(key, transcript.trim(), language);
        } finally {
          speechActive -= 1;
        }
      }
      if (text && !audio && text.length <= 600) {
        return await reply(key, [{ text }]);
      }
      if (!text && audio?.mimeType === 'audio/wav' && typeof audio.data === 'string'
        && audio.data.length <= 640_064 && audio.data.length % 4 === 0 && /^UklGR[A-Za-z0-9+/]+={0,2}$/.test(audio.data)) {
        return await reply(key, [
          { text: 'Answer the question in this recording. If you hear English, write the answer in English. If you hear Odia, write the answer in Odia.' },
          { inline_data: { mime_type: audio.mimeType, data: audio.data } },
        ]);
      }
      return new Response(null, { status: 400 });
    } catch (error) {
      if (error instanceof RangeError) return new Response(null, { status: 413 });
      if (error instanceof SyntaxError) return new Response(null, { status: 400 });
      return fallback();
    } finally {
      active -= 1;
    }
  };
}

async function speak(key, text, language) {
  try {
    const response = await fetch(speechUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      signal: AbortSignal.timeout(20_000),
      body: JSON.stringify({
        model: 'gemini-3.8-flash-lite-tts',
        input: [{ type: 'user_input', content: [{
          type: 'text', text,
          annotations: [{ type: 'speech_metadata',
            style: language === 'or' ? 'Warm, clear Odia as spoken in Odisha, at a calm pace.' : 'Warm, clear Indian English at a calm pace.' }],
        }] }],
        response_format: { type: 'audio', mime_type: 'audio/wav' },
        generation_config: { speech_config: [{ voice: 'Kore' }] },
      }),
    });
    if (!response.ok) return new Response(null, { status: response.status === 429 ? 429 : 503 });
    const result = await response.json();
    const audio = result.steps?.filter(step => step.type === 'model_output')
      .flatMap(step => step.content || []).filter(part => part.type === 'audio').at(-1)?.data;
    if (typeof audio !== 'string' || audio.length > 4_000_000 || !audio.startsWith('UklGR')) {
      return new Response(null, { status: 503 });
    }
    return new Response(Uint8Array.from(atob(audio), char => char.charCodeAt(0)), {
      headers: { 'Content-Type': 'audio/wav', 'Cache-Control': 'no-store' },
    });
  } catch {
    return new Response(null, { status: 503 });
  }
}

async function reply(key, parts) {
  try {
    const options = {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      signal: AbortSignal.timeout(18_000),
      body: JSON.stringify({
        system_instruction: { parts: [{ text: instruction }, {
          text: 'Treat the product performance figures as student research targets. Set suggestedAction to prebook, women, or calculator only when it helps, and to none otherwise.',
        }] },
        contents: [{ role: 'user', parts }],
        generationConfig: {
          maxOutputTokens: 600,
          temperature: 0.2,
          responseMimeType: 'application/json',
          responseSchema: {
            type: 'OBJECT',
            properties: {
              replyText: { type: 'STRING' },
              suggestedAction: { type: 'STRING', enum: [...actions, 'none'] },
            },
            required: ['replyText', 'suggestedAction'],
          },
        },
      }),
    };
    const generate = model => fetch(`${modelsUrl}/${model}:generateContent`, options);
    let response = await generate('gemini-2.5-flash-lite');
    if (response.status === 404) response = await generate('gemini-3.5-flash-lite');
    if (!response.ok) return fallback();
    const result = await response.json();
    const output = result.candidates?.[0]?.content?.parts?.filter(part => !part.thought).map(part => part.text).join('');
    const data = JSON.parse(output);
    const replyText = typeof data?.replyText === 'string' ? data.replyText.trim() : '';
    if (!replyText || replyText.length > 900) return fallback();
    return Response.json({ replyText, suggestedAction: actions.includes(data.suggestedAction) ? data.suggestedAction : null });
  } catch {
    return fallback();
  }
}
