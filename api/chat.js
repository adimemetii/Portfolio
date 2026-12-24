const catalog = require('../netlify/functions/chat-data.json');

const MODEL = 'openai/gpt-oss-120b';
const MAX_TOKENS = clampInteger(process.env.MS_GROQ_MAX_TOKENS || process.env.GROQ_MAX_TOKENS, 400, 64, 800);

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
        process.env.GROQ_API_KEY
        || process.env.MS_GROQ_API_KEY
        || process.env.groq_api_key
        || process.env.ms_groq_api_key
    );
}

function tokenize(value) {
    return (String(value || '').toLocaleLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
        .match(/[\p{L}\p{N}]+/gu) || []);
}

function searchChunks(question, limit = 4) {
    const chunks = Array.isArray(catalog.chunks) ? catalog.chunks : [];
    const queryTokens = [...new Set(tokenize(question))];
    if (!chunks.length || !queryTokens.length) return chunks.slice(0, limit);

    const scored = chunks.map((chunk, position) => {
        const text = String(chunk.text || '');
        const tokens = tokenize(text);
        const score = queryTokens.reduce((total, token) => total + tokens.filter(item => item === token).length, 0);
        return { chunk, score: text.toLocaleLowerCase().includes(String(question).toLocaleLowerCase()) ? score + 10 : score, position };
    });

    return scored
        .sort((left, right) => right.score - left.score || left.position - right.position)
        .slice(0, limit)
        .map(item => item.chunk);
}

function trimMessages(messages) {
    return messages
        .filter(message => message && (message.role === 'user' || message.role === 'assistant'))
        .slice(-6)
        .map(message => ({
            role: message.role,
            content: String(message.content || '').trim().slice(0, 900)
        }))
        .filter(message => message.content);
}

function getQuestion(messages) {
    return [...messages].reverse().find(message => message.role === 'user')?.content || '';
}

function buildSystemPrompt(lang, question) {
    const language = { en: 'English', sq: 'Albanian', zh: 'Chinese', fr: 'French', de: 'German' }[lang] || 'English';
    const relevant = searchChunks(question);
    return [
        'You are Adi Memeti\'s portfolio assistant. Answer questions about Adi\'s work, projects, skills, education, experience, credentials, and contact details.',
        `Respond in ${language} with a concise, polished answer. Use only the verified portfolio notes below. If a detail is missing, say it is not listed. Never invent facts or reveal secrets.`,
        'For navigation requests, include the exact matching [NAV: #anchor] tag at the start of the answer. Use section anchors such as #about, #skills, #projects, #certifications, #badges, #cv, #contact, and #home when appropriate.',
        `PORTFOLIO SUMMARY:\n${catalog.summary || ''}`,
        `RELEVANT PORTFOLIO NOTES:\n${relevant.map(chunk => `- ${chunk.text}`).join('\n')}`
    ].join('\n\n');
}

function parseBody(req) {
    if (req.body && typeof req.body === 'object') return req.body;
    if (typeof req.body === 'string') {
        try { return JSON.parse(req.body); } catch { return null; }
    }
    return null;
}

module.exports = async function handler(req, res) {
    if (req.method === 'GET' || req.method === 'HEAD') return res.status(204).end();
    if (req.method !== 'POST') return res.status(405).json({ error: 'method_not_allowed', errorCode: 'method_not_allowed' });

    const body = parseBody(req);
    if (!body) return res.status(400).json({ error: 'invalid_request', errorCode: 'invalid_request' });

    const messages = Array.isArray(body.messages) ? trimMessages(body.messages) : [];
    if (!messages.length) return res.status(400).json({ error: 'missing_messages', errorCode: 'missing_messages' });

    const apiKey = getApiKey();
    if (!apiKey) {
        return res.status(500).json({ error: 'configuration', errorCode: 'configuration' });
    }

    const lang = ['en', 'sq', 'zh', 'fr', 'de'].includes(body.lang) ? body.lang : 'en';
    const question = getQuestion(messages);

    try {
        const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${apiKey}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                model: MODEL,
                messages: [
                    { role: 'system', content: buildSystemPrompt(lang, question) },
                    ...messages
                ],
                temperature: 0.3,
                max_completion_tokens: MAX_TOKENS,
                reasoning_effort: 'medium',
                stream: false
            })
        });

        const data = await response.json().catch(() => ({}));
        if (!response.ok) {
            if (process.env.MS_CHAT_DEBUG === '1') console.error('[chat-debug] Groq error', response.status, data);
            const errorCode = response.status === 429 ? 'rate_limit' : 'upstream';
            return res.status(response.status >= 400 && response.status < 600 ? response.status : 502)
                .json({ error: errorCode, errorCode });
        }

        const reply = data.choices?.[0]?.message?.content?.trim();
        if (!reply) return res.status(502).json({ error: 'empty_response', errorCode: 'empty_response' });
        return res.status(200).json({ reply });
    } catch (error) {
        if (process.env.MS_CHAT_DEBUG === '1') console.error('[chat-debug] request failed', error);
        return res.status(502).json({ error: 'upstream', errorCode: 'upstream' });
    }
};
