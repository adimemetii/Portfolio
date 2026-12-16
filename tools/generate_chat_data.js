const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const mainSource = fs.readFileSync(path.join(root, 'js', 'main.js'), 'utf8');
const locales = {
    en: JSON.parse(fs.readFileSync(path.join(root, 'locales', 'en.json'), 'utf8')),
    sq: JSON.parse(fs.readFileSync(path.join(root, 'locales', 'sq.json'), 'utf8')),
    zh: JSON.parse(fs.readFileSync(path.join(root, 'locales', 'zh.json'), 'utf8'))
};

function extractArray(source, declaration) {
    const declarationIndex = source.indexOf(declaration);
    if (declarationIndex < 0) throw new Error(`Missing ${declaration}`);
    const start = source.indexOf('[', declarationIndex);
    if (start < 0) throw new Error(`Missing array for ${declaration}`);
    let depth = 0;
    let quote = '';
    let escaped = false;
    for (let index = start; index < source.length; index += 1) {
        const char = source[index];
        if (quote) {
            if (escaped) escaped = false;
            else if (char === '\\') escaped = true;
            else if (char === quote) quote = '';
            continue;
        }
        if (char === "'" || char === '"' || char === '`') {
            quote = char;
            continue;
        }
        if (char === '[') depth += 1;
        if (char === ']') {
            depth -= 1;
            if (depth === 0) {
                const expression = source.slice(start, index + 1);
                return Function(`"use strict"; return (${expression});`)();
            }
        }
    }
    throw new Error(`Unclosed array for ${declaration}`);
}

function repairMojibake(value) {
    if (typeof value !== 'string' || !/[ÃÂâð�]/.test(value)) return value;
    let current = value;
    for (let attempt = 0; attempt < 2; attempt += 1) {
        const repaired = Buffer.from(current, 'latin1').toString('utf8');
        if (repaired === current || repaired.includes('�')) break;
        current = repaired;
    }
    return current;
}

function clean(value) {
    if (typeof value === 'string') return repairMojibake(value);
    if (Array.isArray(value)) return value.map(clean);
    if (value && typeof value === 'object') {
        return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, clean(item)]));
    }
    return value;
}

function slugify(value) {
    return repairMojibake(String(value || ''))
        .normalize('NFKD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLocaleLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '') || 'item';
}

function localized(value) {
    const source = value && typeof value === 'object' ? value : {};
    return {
        en: repairMojibake(source.en || ''),
        sq: repairMojibake(source.sq || source.en || ''),
        zh: repairMojibake(source.zh || source.en || '')
    };
}

function makeItem(type, raw, index) {
    const label = raw.title || raw.name || {};
    const names = localized(label);
    const id = `${type}-${slugify(names.en)}`;
    const item = {
        id,
        type,
        category: type === 'project' ? 'Projects' : type === 'cert' ? 'Certifications' : 'Badges',
        date: raw.date || '',
        name: names,
        issuer: localized(raw.issuer),
        description: localized(raw.desc || raw.description),
        link: raw.github || raw.link || '',
        demo: raw.demo || '',
        source: raw.source || '',
        image: raw.img || '',
        tags: clean(raw.tags || []),
        verify: Boolean(raw.verify),
        aliases: []
    };
    if (type === 'project' && /safecity|crime|crimevision/i.test(names.en)) {
        item.aliases = ['SafeCity', 'Safe City', 'SafeCity Analytics', 'CrimeVision AI'];
    }
    return item;
}

const projects = extractArray(mainSource, 'const projects =').map((item, index) => makeItem('project', clean(item), index));
const certifications = extractArray(mainSource, 'const certificates =').map((item, index) => makeItem('cert', clean(item), index));
const badges = extractArray(mainSource, 'const badges =').map((item, index) => makeItem('badge', clean(item), index));

const skills = [];
for (const [categoryKey, englishCategory] of Object.entries(locales.en.skills.categories)) {
    const albanianCategory = locales.sq.skills.categories[categoryKey] || englishCategory;
    const chineseCategory = locales.zh.skills.categories[categoryKey] || englishCategory;
    englishCategory.items.forEach((englishName, index) => {
        const names = {
            en: repairMojibake(englishName),
            sq: repairMojibake(albanianCategory.items[index] || englishName),
            zh: repairMojibake(chineseCategory.items[index] || englishName)
        };
        skills.push({
            id: `skill-${slugify(categoryKey)}-${slugify(englishName)}`,
            type: 'skill',
            date: '',
            name: names,
            category: localized({
                en: englishCategory.title,
                sq: albanianCategory.title,
                zh: chineseCategory.title
            }),
            issuer: { en: '', sq: '', zh: '' },
            description: { en: `${names.en} (${englishCategory.title})`, sq: `${names.sq} (${albanianCategory.title})`, zh: `${names.zh} (${chineseCategory.title})` },
            link: '',
            demo: '',
            source: '',
            image: '',
            tags: [],
            verify: false,
            aliases: []
        });
    });
}

const items = [...projects, ...certifications, ...badges, ...skills];

function itemText(item) {
    const name = `${item.name.en} / ${item.name.sq}`;
    const description = item.description.en || item.description.sq || '';
    const category = item.category?.en ? ` Category: ${item.category.en}.` : '';
    const issuer = item.issuer.en ? ` Issuer: ${item.issuer.en}.` : '';
    const links = [item.link && `Link: ${item.link}`, item.demo && `Live demo: ${item.demo}`, item.source && `Source: ${item.source}`]
        .filter(Boolean)
        .join('. ');
    const aliases = item.aliases.length ? ` Also known as: ${item.aliases.join(', ')}.` : '';
    return `${item.type}: ${name}. Anchor: #${item.id}.${category}${issuer} ${description}${aliases} ${links}`.trim();
}

function catalogText(type, typeItems) {
    return `Complete ${type} list. ${typeItems.map(item => `${item.name.en} / ${item.name.sq} (anchor #${item.id})`).join('; ')}`;
}

const chunks = [
    {
        id: 'summary',
        text: 'Adi Memeti is a Data Science Intern based in Prishtina, Kosovo, focused on Data Science and AI, Machine Learning and Data Analytics. He studies Computer and Software Engineering at the University of Prishtina FIEK; the university does not offer Data Science and AI as a degree program. He works at Tectigon Academy. Portfolio topics include projects, education, experience, certifications, badges and contact links.'
    },
    { id: 'catalog-projects', text: catalogText('project', projects) },
    { id: 'catalog-certifications', text: catalogText('certification', certifications) },
    { id: 'catalog-badges', text: catalogText('badge', badges) },
    { id: 'catalog-skills', text: catalogText('skill', skills) },
    ...items.map(item => ({ id: item.id, text: itemText(item) })),
    {
        id: 'navigation-policy',
        text: 'Every project, certification, badge and skill has an exact navigation anchor. Use the relevant anchor tag in the form [NAV: #project-slug], [NAV: #cert-slug], [NAV: #badge-slug] or [NAV: #skill-category-slug]. Use navigation tags for specific item requests and keep the exact anchor from the portfolio notes.'
    }
];

const portfolio = clean({
    generatedFrom: ['js/main.js', 'locales/en.json', 'locales/sq.json', 'locales/zh.json'],
    projects,
    certifications,
    badges,
    skills,
    items
});

fs.writeFileSync(path.join(root, 'data', 'portfolio.json'), `${JSON.stringify(portfolio, null, 2)}\n`, 'utf8');
fs.writeFileSync(path.join(root, 'netlify', 'functions', 'chat-data.json'), `${JSON.stringify({
    summary: chunks[0].text,
    items: portfolio.items,
    chunks
}, null, 2)}\n`, 'utf8');
console.log(`Generated portfolio knowledge: ${items.length} items, ${chunks.length} chunks`);
