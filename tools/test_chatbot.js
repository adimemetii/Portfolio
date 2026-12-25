const assert = require('assert');
const fs = require('fs');
const path = require('path');

process.env.GROQ_API_KEY = 'test-key-only';

const catalog = require('../netlify/functions/chat-data.json');
const handler = require('../api/chat.js');
const root = path.resolve(__dirname, '..');
const mainSource = fs.readFileSync(path.join(root, 'js', 'main.js'), 'utf8');
const cssSource = fs.readFileSync(path.join(root, 'css', 'style.css'), 'utf8');
const indexSource = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const netlifySource = fs.readFileSync(path.join(root, 'netlify', 'functions', 'chat.js'), 'utf8');
const apiSource = fs.readFileSync(path.join(root, 'api', 'chat.js'), 'utf8');

function responseMock() {
    return {
        statusCode: 200,
        headers: {},
        payload: null,
        status(code) { this.statusCode = code; return this; },
        setHeader(name, value) { this.headers[name] = value; },
        json(payload) { this.payload = payload; return this; },
        write() {},
        end() {}
    };
}

const calls = [];
global.fetch = async (url, options) => {
    const payload = JSON.parse(options.body);
    calls.push({ url, payload });
    if (payload.stream) {
        const encoder = new TextEncoder();
        const chunks = [
            `data: ${JSON.stringify({ choices: [{ delta: { content: 'Streamed reply.' } }] })}\n\n`,
            'data: [DONE]\n\n'
        ];
        return {
            ok: true,
            status: 200,
            body: new ReadableStream({
                start(controller) {
                    chunks.forEach(chunk => controller.enqueue(encoder.encode(chunk)));
                    controller.close();
                }
            })
        };
    }
    return {
        ok: true,
        status: 200,
        json: async () => ({ choices: [{ message: { content: 'Mocked grounded answer.' } }] })
    };
};

async function ask(lang, question) {
    const res = responseMock();
    await handler({
        method: 'POST',
        headers: { 'x-forwarded-for': `${lang}-test-client` },
        body: { lang, stream: false, messages: [{ role: 'user', content: question }] }
    }, res);
    assert.strictEqual(res.statusCode, 200, `${lang} request should succeed`);
    assert.strictEqual(res.payload.reply, 'Mocked grounded answer.');
    return calls.at(-1).payload;
}

(async () => {
    const english = await ask('en', 'Show me your projects');
    const albanian = await ask('sq', 'Si mund ta kontaktoj Adin?');

    assert.strictEqual(english.model, 'qwen/qwen3.8-27b');
    assert.strictEqual(english.temperature, 0.3);
    assert.strictEqual(english.max_completion_tokens, 400);
    assert.strictEqual(english.reasoning_effort, 'medium');
    assert.match(apiSource, /const MODEL = 'qwen\/qwen3\.8-27b'/, 'Vercel must use the selected Groq model');
    assert.match(netlifySource, /const GROQ_MODEL = 'qwen\/qwen3\.8-27b'/, 'Netlify must use the selected Groq model');
    assert(!apiSource.includes('llama'), 'Vercel must not fall back to a Llama model');
    assert(!netlifySource.includes('llama'), 'Netlify must not fall back to a Llama model');
    assert.match(english.messages[0].content, /KNOWLEDGE FILE/);
    assert.match(english.messages[0].content, /not listed/i);
    assert.match(english.messages[0].content, /\[NAV: #contact\]/);
    assert.match(english.messages[0].content, /unrelated topics/i);
    assert.match(albanian.messages[0].content, /Reply in Albanian/);
    assert.match(albanian.messages[0].content, /Tectigon Academy/);

    const streamedRes = responseMock();
    streamedRes.stream = '';
    streamedRes.write = chunk => { streamedRes.stream += chunk; };
    await handler({
        method: 'POST',
        headers: { 'x-forwarded-for': 'stream-test-client' },
        body: { lang: 'en', stream: true, messages: [{ role: 'user', content: 'Tell me about FinSightAI' }] }
    }, streamedRes);
    assert.strictEqual(streamedRes.statusCode, 200, 'streaming request should succeed');
    assert.match(streamedRes.stream, /Streamed reply\./);
    assert.match(streamedRes.stream, /"done":true/);

    let rateLimitedResponse;
    for (let attempt = 0; attempt < 21; attempt += 1) {
        rateLimitedResponse = responseMock();
        await handler({
            method: 'POST',
            headers: { 'x-forwarded-for': 'rate-test-client' },
            body: { lang: 'en', stream: false, messages: [{ role: 'user', content: 'Rate test' }] }
        }, rateLimitedResponse);
    }
    assert.strictEqual(rateLimitedResponse.statusCode, 429, 'rate limit should return 429');

    assert(catalog.knowledge?.projects?.length >= 8, 'knowledge must include projects');
    assert(catalog.knowledge?.skills?.length >= 20, 'knowledge must include skills');
    assert(catalog.knowledge?.education?.institution, 'knowledge must include education');
    assert(catalog.knowledge?.internship?.organization, 'knowledge must include internship');
    assert(catalog.knowledge?.experience?.summary, 'knowledge must include experience');
    assert(catalog.knowledge?.contact?.email?.url, 'knowledge must include contact links');

    assert(mainSource.includes('function isAllowedNavigationTarget'), 'navigation allowlist is missing');
    assert(mainSource.includes('function isAllowedChatLink'), 'link allowlist is missing');
    assert(mainSource.includes('function renderChatMarkdown'), 'Markdown renderer is missing');
    assert(indexSource.includes('id="chat-stop"'), 'stop control is missing');
    assert(!indexSource.includes('chat-nav-actions'), 'quick navigation buttons should be removed');
    assert(!indexSource.includes('chat-suggestions'), 'suggestion buttons should be removed');
    assert(!cssSource.includes('.chat-target-highlight'), 'yellow navigation highlight should be removed');
    assert(!cssSource.includes('.suggestion-btn'), 'suggestion button styles should be removed');
    assert(cssSource.includes('.chat-stop'), 'stop control styles are missing');
    assert(cssSource.includes('@media (max-width: 767px)'), 'mobile chat styles are missing');
    assert(!netlifySource.includes('browser_search'), 'chatbot must remain grounded to the knowledge file');

    console.log('Chatbot behavior, grounding, navigation, security, and mobile CSS checks passed');
})().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
