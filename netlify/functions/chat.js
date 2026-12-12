import catalog from './chat-data.json' with { type: 'json' };

const MODULE_STARTED_AT = performance.now();
const DEBUG = process.env.MS_CHAT_DEBUG === '1' || process.env.ms_chat_debug === '1';
const GPT_OSS_MODEL = 'openai/gpt-oss-120b';
const MAX_TOKENS = clampInteger(process.env.MS_GROQ_MAX_TOKENS || process.env.GROQ_MAX_TOKENS, 400, 64, 800);
const HISTORY_LIMIT = clampInteger(process.env.MS_CHAT_HISTORY_LENGTH, 6, 2, 12);
const CACHE_TTL_MS = clampInteger(process.env.MS_CHAT_CACHE_TTL_MS, 5 * 60 * 1000, 5_000, 60 * 60 * 1000);
const REQUEST_TIMEOUT_MS = clampInteger(process.env.MS_CHAT_TIMEOUT_MS, 20_000, 5_000, 60_000);
const responseCache = new Map();
let firstRequest = true;

if (DEBUG) console.time('chat-function-cold-start');

const BASE_HEADERS = {
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff'
};

const INDEX = buildIndex(catalog.chunks || []);

function clampInteger(value, fallback, min, max) {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) ? Math.min(max, Math.max(min, parsed)) : fallback;
}

function cleanEnvValue(value) {
  return typeof value === 'string'
    ? value.trim().replace(/^(['"])(.*)\1$/, '$2').trim()
    : '';
}

function getApiKey() {
  return cleanEnvValue(
    process.env.ms_groq_api_key
    || process.env.MS_GROQ_API_KEY
    || process.env.groq_api_key
    || process.env.GROQ_API_KEY
  );
}

function tokenize(value) {
  return (String(value || '').toLocaleLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .match(/[\p{L}\p{N}]+/gu) || []);
}

function buildIndex(chunks) {
  const documents = chunks.map(chunk => {
    const tokens = tokenize(chunk.text);
    const frequencies = new Map();
    tokens.forEach(token => frequencies.set(token, (frequencies.get(token) || 0) + 1));
    return { ...chunk, tokens, frequencies, length: tokens.length };
  });
  const documentFrequency = new Map();
  documents.forEach(document => {
    document.frequencies.forEach((_, token) => documentFrequency.set(token, (documentFrequency.get(token) || 0) + 1));
  });
  const averageLength = documents.reduce((total, document) => total + document.length, 0) / Math.max(1, documents.length);
  return { documents, documentFrequency, averageLength };
}

function searchChunks(question, limit = 4) {
  const queryTokens = [...new Set(tokenize(question))];
  const { documents, documentFrequency, averageLength } = INDEX;
  if (!documents.length) return [];

  const k1 = 1.2;
  const b = 0.75;
  const scored = documents.map((document, position) => {
    let score = 0;
    queryTokens.forEach(token => {
      const termFrequency = document.frequencies.get(token) || 0;
      if (!termFrequency) return;
      const frequency = documentFrequency.get(token) || 0;
      const idf = Math.log(1 + (documents.length - frequency + 0.5) / (frequency + 0.5));
      score += idf * ((termFrequency * (k1 + 1)) /
        (termFrequency + k1 * (1 - b + b * (document.length / Math.max(1, averageLength)))));
    });
    const normalizedQuestion = String(question || '').toLocaleLowerCase();
    if (normalizedQuestion && document.text.toLocaleLowerCase().includes(normalizedQuestion)) score += 2;
    return { document, score, position };
  });

  return scored
    .sort((left, right) => right.score - left.score || left.position - right.position)
    .slice(0, Math.min(limit, documents.length))
    .map(item => item.document);
}

function trimMessages(messages) {
  return messages
    .filter(message => message && (message.role === 'user' || message.role === 'assistant'))
    .slice(-HISTORY_LIMIT)
    .map(message => ({
      role: message.role,
      content: String(message.content || '').trim().slice(0, 900)
    }))
    .filter(message => message.content);
}

function getQuestion(messages) {
  return [...messages].reverse().find(message => message.role === 'user')?.content || '';
}

function normalizedCacheKey(lang, question) {
  return `${lang}:${tokenize(question).join(' ')}`;
}

function getCached(key) {
  const entry = responseCache.get(key);
  if (!entry) return '';
  if (entry.expiresAt <= Date.now()) {
    responseCache.delete(key);
    return '';
  }
  return entry.reply;
}

function setCached(key, reply) {
  responseCache.delete(key);
  responseCache.set(key, { reply, expiresAt: Date.now() + CACHE_TTL_MS });
  while (responseCache.size > 50) responseCache.delete(responseCache.keys().next().value);
}

function cannedAnswer(question, lang) {
  const value = String(question || '').toLocaleLowerCase();
  const translations = {
    en: {
      address: 'The portfolio lists Prishtina, Kosovo as Adi\'s base. No street address is listed.',
      hours: 'The portfolio does not list opening hours.',
      contact: 'You can contact Adi at adimemeti97@gmail.com or find him on LinkedIn as adi-memeti-880b31237.'
    },
    sq: {
      address: 'Portofoli liston Prishtinën, Kosovë si bazën e Adit. Nuk është listuar adresë e detajuar.',
      hours: 'Portofoli nuk liston orar pune.',
      contact: 'Mund ta kontaktosh Adin në adimemeti97@gmail.com ose në LinkedIn si adi-memeti-880b31237.'
    },
    zh: {
      address: '作品集列出阿迪的所在地为科索沃普里什蒂纳，但没有列出详细街道地址。',
      hours: '作品集没有列出营业时间。',
      contact: '你可以通过 adimemeti97@gmail.com 联系 Adi，也可以在 LinkedIn 上查找 adi-memeti-880b31237。'
    },
    fr: {
      address: 'Le portfolio indique Pristina, au Kosovo, comme base d\'Adi. Aucune adresse précise n\'est indiquée.',
      hours: 'Le portfolio n\'indique pas d\'horaires d\'ouverture.',
      contact: 'Vous pouvez contacter Adi à adimemeti97@gmail.com ou sur LinkedIn : adi-memeti-880b31237.'
    },
    de: {
      address: 'Das Portfolio nennt Pristina im Kosovo als Wohnort von Adi. Eine genaue Adresse ist nicht angegeben.',
      hours: 'Im Portfolio sind keine Öffnungszeiten angegeben.',
      contact: 'Adi ist unter adimemeti97@gmail.com oder auf LinkedIn unter adi-memeti-880b31237 erreichbar.'
    }
  };
  const copy = translations[lang] || translations.en;
  if (/\b(address|located|location|where.*based|adrese|adres[eë]|ku.*banon|地址|位置|adresse|wohnort|standort)\b/i.test(value)) return copy.address;
  if (/\b(opening|business|working|office)\s*hours?\b|orar|orari|营业时间|horaires|öffnungszeit/i.test(value)) return copy.hours;
  if (/\b(contact|email|e-mail|linkedin|kontak|联系|contacter|kontakt)\b/i.test(value)) return copy.contact;
  return '';
}

function buildSystemPrompt(lang, question) {
  const language = { en: 'English', sq: 'Albanian', zh: 'Chinese', fr: 'French', de: 'German' }[lang] || 'English';
  const retrieved = searchChunks(question, 4);
  return [
    'You are Adi Memeti\'s portfolio assistant. Answer portfolio questions about Adi\'s work, projects, skills, education, experience, credentials and contact details.',
    `Respond in ${language} with a polished, human tone: lead with the direct answer, then give 1-3 concise sentences or bullets. Use the verified portfolio notes, the conversation, and any web-search results supplied by the system. If a detail is missing from all sources, say it is not listed. Never invent facts or reveal secrets.`,
    'For questions outside the portfolio, do not pretend to be an expert or give a long unrelated answer. Politely redirect in the requested language with a clear, elegant sentence explaining that you focus on Adi\'s portfolio. If a question mixes unrelated and portfolio topics, answer the portfolio part and briefly decline only the unrelated part.',
    'If the visitor asks to navigate to a specific project, certification, badge or skill, use the exact Anchor from the portfolio notes in one [NAV: #project-slug], [NAV: #cert-slug], [NAV: #badge-slug] or [NAV: #skill-category-slug] tag at the start. For section-only requests use one exact tag: about [NAV: #about], skills [NAV: #skills], projects [NAV: #projects], certifications [NAV: #certifications], badges [NAV: #badges], CV/resume [NAV: #cv], contact [NAV: #contact], home [NAV: #home]. Otherwise do not use a tag. When web sources are supplied, answer from them and finish with a brief Sources line containing the relevant public URL(s).',
    `COMPANY SUMMARY:\n${catalog.summary}`,
    `RELEVANT PORTFOLIO NOTES:\n${retrieved.map(chunk => `- ${chunk.text}`).join('\n')}`
  ].join('\n\n');
}

function shouldSearchWeb(question) {
  const value = String(question || '').toLocaleLowerCase();
  return /\b(safecity|safe city|crimevision|github|web|website|internet|online|source|dataset|data source|current|latest|today|now|link|url|live demo)\b/i.test(value);
}

function makeTimingHeader(timing) {
  if (!DEBUG) return undefined;
  const entries = [];
  if (Number.isFinite(timing.coldStartMs)) entries.push(`cold-start;dur=${timing.coldStartMs.toFixed(1)};desc="module initialization"`);
  if (Number.isFinite(timing.promptMs)) entries.push(`prompt;dur=${timing.promptMs.toFixed(1)};desc="system prompt and search"`);
  if (Number.isFinite(timing.groqMs)) entries.push(`groq;dur=${timing.groqMs.toFixed(1)};desc="upstream response headers"`);
  if (Number.isFinite(timing.ttftMs)) entries.push(`ttft;dur=${timing.ttftMs.toFixed(1)};desc="first token"`);
  return entries.join(', ');
}

function responseHeaders(contentType, timing) {
  const headers = { ...BASE_HEADERS, 'Content-Type': contentType };
  const serverTiming = makeTimingHeader(timing);
  if (serverTiming) headers['Server-Timing'] = serverTiming;
  return headers;
}

function jsonResponse(payload, status, timing) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: responseHeaders('application/json; charset=utf-8', timing)
  });
}

function errorResponse(status, errorCode, timing, logError) {
  if (DEBUG && logError) console.error('[chat-debug]', logError);
  return jsonResponse({ error: errorCode, errorCode }, status, timing);
}

function sseEvent(payload) {
  return `data: ${JSON.stringify(payload)}\n\n`;
}

function immediateSseResponse(reply, timing, key) {
  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    start(controller) {
      timing.ttftMs = performance.now() - timing.requestStartedAt;
      controller.enqueue(encoder.encode(sseEvent({ token: reply })));
      if (key) setCached(key, reply);
      controller.enqueue(encoder.encode(sseEvent({ done: true, ...(DEBUG ? { timing: { ttftMs: timing.ttftMs } } : {}) })));
      controller.close();
    }
  });
  return new Response(stream, {
    status: 200,
    headers: responseHeaders('text/event-stream; charset=utf-8', timing)
  });
}

function classifyError(error) {
  if (error?.code === 'timeout' || error?.name === 'AbortError') return 'timeout';
  if (error?.status === 429) return 'rate_limit';
  if (error?.status >= 500) return 'upstream';
  return 'upstream';
}

async function wait(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function fetchGroq(apiKey, payload, timing) {
  let lastError;
  for (let attempt = 0; attempt < 2; attempt += 1) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
    const requestStartedAt = performance.now();
    try {
      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
          Connection: 'keep-alive'
        },
        body: JSON.stringify(payload),
        signal: controller.signal
      });
      timing.groqMs = performance.now() - requestStartedAt;
      if (response.ok) return response;
      const error = new Error(`Groq returned ${response.status}`);
      error.status = response.status;
      lastError = error;
      if (attempt === 0 && (response.status === 429 || response.status >= 500)) {
        await wait(response.status === 429 ? 220 : 140);
        continue;
      }
      throw error;
    } catch (error) {
      lastError = error;
      if (error?.name === 'AbortError') error.code = 'timeout';
      if (attempt === 0 && error?.status !== 401 && error?.code !== 'timeout') {
        await wait(140);
        continue;
      }
      throw error;
    } finally {
      clearTimeout(timeout);
    }
  }
  throw lastError || new Error('Upstream request failed');
}

function streamGroqResponse(response, timing, cacheKey) {
  const encoder = new TextEncoder();
  let reader;
  let reply = '';
  let finished = false;
  const stream = new ReadableStream({
    async start(controller) {
      reader = response.body?.getReader();
      if (!reader) {
        controller.enqueue(encoder.encode(sseEvent({ error: 'upstream' })));
        controller.enqueue(encoder.encode(sseEvent({ done: true })));
        controller.close();
        return;
      }
      const decoder = new TextDecoder();
      let buffer = '';
      const emitEvent = eventText => {
        const dataLines = eventText.split(/\r?\n/)
          .filter(line => line.startsWith('data:'))
          .map(line => line.slice(5).trim());
        if (!dataLines.length) return false;
        const data = dataLines.join('\n');
        if (data === '[DONE]') {
          finished = true;
          return true;
        }
        let parsed;
        try { parsed = JSON.parse(data); } catch { return false; }
        const token = parsed.choices?.[0]?.delta?.content || '';
        if (!token) return false;
        reply += token;
        if (!Number.isFinite(timing.ttftMs)) {
          timing.ttftMs = performance.now() - timing.requestStartedAt;
          if (DEBUG) console.log(`[chat-timing] time-to-first-token=${timing.ttftMs.toFixed(1)}ms`);
          controller.enqueue(encoder.encode(sseEvent({ timing: { ttftMs: timing.ttftMs } })));
        }
        controller.enqueue(encoder.encode(sseEvent({ token })));
        return false;
      };
      try {
        while (!finished) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const events = buffer.split(/\r?\n\r?\n/);
          buffer = events.pop() || '';
          for (const eventText of events) {
            if (emitEvent(eventText)) break;
          }
        }
        if (!finished && buffer) emitEvent(buffer);
        if (!reply) {
          controller.enqueue(encoder.encode(sseEvent({ error: 'empty' })));
        } else if (cacheKey) {
          setCached(cacheKey, reply);
        }
        controller.enqueue(encoder.encode(sseEvent({ done: true })));
        controller.close();
      } catch (error) {
        if (DEBUG) console.error('[chat-debug] stream', error);
        controller.enqueue(encoder.encode(sseEvent({ error: classifyError(error) })));
        controller.enqueue(encoder.encode(sseEvent({ done: true })));
        controller.close();
      } finally {
        reader.releaseLock();
      }
    },
    cancel() {
      reader?.cancel().catch(() => {});
    }
  });
  return new Response(stream, {
    status: 200,
    headers: responseHeaders('text/event-stream; charset=utf-8', timing)
  });
}

async function getJsonBody(request) {
  try {
    return await request.json();
  } catch {
    return null;
  }
}

export default async function handler(request) {
  const startedAt = performance.now();
  const timing = { requestStartedAt: startedAt };
  if (firstRequest) {
    timing.coldStartMs = performance.now() - MODULE_STARTED_AT;
    firstRequest = false;
    if (DEBUG) console.timeEnd('chat-function-cold-start');
  }
  if (DEBUG) console.log(`[chat-timing] function-enter=${(performance.now() - startedAt).toFixed(1)}ms`);

  const method = String(request?.method || 'GET').toUpperCase();
  if (method === 'GET' || method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: responseHeaders('text/plain; charset=utf-8', timing) });
  }
  if (method !== 'POST') return errorResponse(405, 'method_not_allowed', timing);

  const body = await getJsonBody(request);
  if (!body) return errorResponse(400, 'invalid_request', timing);
  const lang = ['en', 'sq', 'zh', 'fr', 'de'].includes(body.lang) ? body.lang : 'en';
  const messages = Array.isArray(body.messages) ? trimMessages(body.messages) : [];
  if (!messages.length) return errorResponse(400, 'missing_messages', timing);

  const question = getQuestion(messages);
  const cacheKey = normalizedCacheKey(lang, question);
  const cachedReply = getCached(cacheKey);
  const cachedOrCanned = cachedReply || cannedAnswer(question, lang);
  if (cachedOrCanned) {
    if (!cachedReply) setCached(cacheKey, cachedOrCanned);
    return body.stream === false
      ? jsonResponse({ reply: cachedOrCanned, cached: true }, 200, timing)
      : immediateSseResponse(cachedOrCanned, timing, cacheKey);
  }

  const apiKey = getApiKey();
  if (!apiKey) return errorResponse(500, 'configuration', timing, 'Missing groq_api_key/ms_groq_api_key environment variable');

  const promptStartedAt = performance.now();
  const systemPrompt = buildSystemPrompt(lang, question);
  timing.promptMs = performance.now() - promptStartedAt;
  if (DEBUG) console.log(`[chat-timing] system-prompt-build=${timing.promptMs.toFixed(1)}ms`);

  const webSearchRequested = shouldSearchWeb(question);
  const effectiveStream = body.stream !== false && !webSearchRequested;
  const payload = {
    model: GPT_OSS_MODEL,
    messages: [{ role: 'system', content: systemPrompt }, ...messages],
    temperature: 0.3,
    max_completion_tokens: MAX_TOKENS,
    reasoning_effort: 'medium',
    stream: effectiveStream
  };
  if (webSearchRequested) {
    payload.tool_choice = 'required';
    payload.tools = [{ type: 'browser_search' }];
  }

  try {
    const response = await fetchGroq(apiKey, payload, timing);
    if (!effectiveStream) {
      const data = await response.json().catch(() => ({}));
      const reply = data.choices?.[0]?.message?.content?.trim();
      if (!reply) return errorResponse(502, 'empty_response', timing);
      setCached(cacheKey, reply);
      if (DEBUG) console.log(`[chat-timing] total=${(performance.now() - startedAt).toFixed(1)}ms`);
      return jsonResponse({ reply }, 200, timing);
    }
    return streamGroqResponse(response, timing, cacheKey);
  } catch (error) {
    timing.groqMs = Number.isFinite(timing.groqMs) ? timing.groqMs : performance.now() - startedAt;
    const errorCode = classifyError(error);
    const status = errorCode === 'rate_limit' ? 429 : errorCode === 'timeout' ? 504 : 502;
    return errorResponse(status, errorCode, timing, error);
  }
}
