document.addEventListener('DOMContentLoaded', () => {
    document.body.classList.add('js-enabled');
    const langSelect = document.getElementById('language-select');
    const mobileMenuToggle = document.querySelector('.mobile-menu-toggle');
    const navLinks = document.querySelector('.nav-links');

    let currentLang = 'en';
    let translations = {};

    const certificates = [
        {
            title: { en: 'Intro to Machine Learning', sq: 'Hyrje në Machine Learning', zh: '机器学习入门' },
            issuer: { en: 'Kaggle', sq: 'Kaggle', zh: 'Kaggle' },
            link: 'https://www.kaggle.com/learn/certification/adimemeti/intro-to-machine-learning',
            img: 'assets/images/intorml.jpg',
            verify: true
        },
        {
            title: { en: 'Python & Data Science', sq: 'Python & Data Science', zh: 'Python 与数据科学' },
            issuer: { en: 'Tectigon Academy', sq: 'Tectigon Academy', zh: 'Tectigon Academy' },
            link: '',
            img: 'assets/images/p&ds.jpg',
            verify: false
        },
        {
            title: { en: 'Intermediate Machine Learning', sq: 'Machine Learning i Ndërmjetëm', zh: '中级机器学习' },
            issuer: { en: 'Kaggle', sq: 'Kaggle', zh: 'Kaggle' },
            link: 'https://www.kaggle.com/learn/certification/adimemeti/intermediate-machine-learning',
            img: 'assets/images/intermediateml.jpg',
            verify: true
        },
        {
            title: { en: 'Programming Fundamentals', sq: 'Bazat e Programimit', zh: '编程基础' },
            issuer: { en: 'Për Programera', sq: 'Për Programera', zh: 'Për Programera' },
            link: '',
            img: 'assets/images/pp.jpg',
            verify: false
        }
    ];

    const badges = [
        {
            name: { en: 'Linux Unhatched', sq: 'Linux Unhatched', zh: 'Linux Unhatched' },
            issuer: { en: 'Cisco', sq: 'Cisco', zh: 'Cisco' },
            link: 'https://www.netacad.com/certificates/?issuanceId=703f2196-e6c1-4166-b3ec-2308c3247cfd',
            img: 'assets/images/badgelinux.png'
        },
        {
            name: { en: 'Python Essentials 1', sq: 'Python Essentials 1', zh: 'Python 基础 1' },
            issuer: { en: 'Cisco', sq: 'Cisco', zh: 'Cisco' },
            link: 'https://www.netacad.com/certificates/?issuanceId=ac453b94-15f4-44b9-ad51-d9aaffa4013e',
            img: 'assets/images/badgepythonessentials1.png'
        },
        {
            name: { en: 'Python Essentials 2', sq: 'Python Essentials 2', zh: 'Python 基础 2' },
            issuer: { en: 'Cisco', sq: 'Cisco', zh: 'Cisco' },
            link: 'https://www.netacad.com/certificates/?issuanceId=ac453b94-15f4-44b9-ad51-d9aaffa4013e',
            img: 'assets/images/badgepythonessentials2.png'
        },
        {
            name: { en: 'Generative AI Fundamentals', sq: 'Bazat e AI Gjenerative', zh: '生成式人工智能基础' },
            issuer: { en: 'Databricks', sq: 'Databricks', zh: 'Databricks' },
            link: 'https://credentials.databricks.com/33447a19-1008-467a-a568-5404fb36cdb1',
            img: 'assets/images/badgegenai.png.png'
        },
        {
            name: { en: 'Analytics Fundamentals', sq: 'Analytics Fundamentals', zh: 'Analytics Fundamentals' },
            issuer: { en: 'Databricks', sq: 'Databricks', zh: 'Databricks' },
            link: 'assets/docs/analyticsfundamentals.pdf',
            img: 'assets/images/analytics-transparent.png'
        },
        {
            name: { en: 'Introduction to Data Science', sq: 'Hyrje në Shkencën e të Dhënave', zh: '数据科学入门' },
            issuer: { en: 'Cisco', sq: 'Cisco', zh: 'Cisco' },
            link: 'https://www.netacad.com/certificates/?issuanceId=a6c82f09-308e-476f-87bd-6563e1d8bb95',
            img: 'assets/images/badgeds.png'
        }
    ];

    const projects = [
        {
            title: { en: 'FinSightAI', sq: 'FinSightAI', zh: 'FinSightAI' },
            desc: {
                en: 'An AI-powered financial analysis platform designed to provide deep insights into market trends and financial data using advanced machine learning models.',
                sq: 'Një platformë analitike financiare e fuqizuar nga AI, e dizajnuar për të ofruar njohuri të thella mbi trendet e tregut dhe të dhënat financiare duke përdorur modele të avancuara të machine learning.',
                zh: '一个由 AI 驱动的财务分析平台，旨在利用先进的机器学习模型提供对市场趋势和财务数据的深入洞察。'
            },
            tags: ['AI', 'Machine Learning', 'Python', 'Finance'],
            github: 'https://github.com/adimemetii/finsightai',
            demo: 'https://finsightai-3ea6.onrender.com/',
            icon: 'fa-brain'
        },
        {
            title: { en: 'MS Doors and Windows', sq: 'MS Doors and Windows', zh: 'MS Doors and Windows' },
            desc: {
                en: 'A professional corporate website for MS Doors and Windows, focusing on high-performance UI/UX and responsive design to showcase architectural products.',
                sq: 'Një faqe web korporative profesionale për MS Doors and Windows, me fokus në UI/UX performuese dhe dizajn responsiv për të shfaqur produktet arkitekturore.',
                zh: '为 MS Doors and Windows 构建的专业企业网站，专注于高性能 UI/UX 和响应式设计，以展示建筑产品。'
            },
            tags: ['Responsive Design', 'Frontend', 'UI/UX'],
            github: 'https://github.com/adimemetii/MS-DOORS-WINDOWS',
            demo: 'https://msdoorsandwindows.netlify.app',
            icon: 'fa-code'
        },
        {
            title: { en: 'BioPackKos', sq: 'BioPackKos', zh: 'BioPackKos' },
            desc: {
                en: 'A comprehensive corporate digital ecosystem for BioPackKos, featuring a professional corporate website and an integrated e-commerce catalog. The platform focuses on high-performance UI/UX to promote eco-friendly packaging solutions and sustainable industrial materials, bridging the gap between sustainable manufacturing and digital accessibility.',
                sq: 'Një ekosistem digjital korporativ gjithëpërfshirës për BioPackKos, i cili përfshin një faqe web profesionale dhe një katalog e-commerce të integruar. Platforma fokusohet në UI/UX performuese për të promovuar zgjidhjet e paketimit ekologjik dhe materiale industriale të qëndrueshme, duke lidhur prodhimin e qëndrueshëm me aksesueshmërinë digjitale.',
                zh: '为 BioPackKos 构建的全面企业数字化生态系统，包括专业企业网站和集成的电子商务目录。该平台专注于高性能 UI/UX，旨在推广环保包装解决方案和可持续工业材料，在可持续制造与数字化可访问性之间架起桥梁。'
            },
            tags: ['Corporate Web', 'E-commerce', 'Eco-friendly', 'Frontend'],
            github: 'https://github.com/adimemetii/BioPackKos',
            demo: 'https://biopackkos.com',
            icon: 'fa-recycle'
        },
        {
            title: { en: 'CryptoVision', sq: 'CryptoVision', zh: 'CryptoVision' },
            desc: {
                en: 'An advanced cryptocurrency forecasting and analytics platform that leverages machine learning to analyze market trends and predict price movements. The project implements data pipelines for real-time financial data and provides visual analytics to assist in informed trading decisions.',
                sq: 'Një platformë e avancuar për parashikimin dhe analitikën e kriptomonedhave që shfrytëzon machine learning për të analizuar trendet e tregut dhe për të parashikuar lëvizjet e çmimeve. Projekti implementon pipeline-e të dhënash për të dhëna financiare në kohë reale dhe ofron analitikë vizuale për të ndihmuar në vendimin e informuar të tregtimit.',
                zh: '一个先进的加密货币预测和分析平台，利用机器学习分析市场趋势并预测价格走势。该项目实现了实时财务数据的数据管道，并提供可视化分析以辅助做出明智的交易决策。'
            },
            tags: ['ML', 'Financial Forecasting', 'Python', 'Data Analytics'],
            github: 'https://github.com/adimemetii/cryptovision',
            demo: 'https://cryptovision-235t.onrender.com',
            icon: 'fa-eye',
        },
        {
            title: {
                en: 'TEB-Banking-Financial-Analytics',
                sq: 'TEB-Banking-Financial-Analytics',
                zh: 'TEB 银行业务财务分析'
            },
            desc: {
                en: 'Interactive Streamlit dashboard for analyzing the financial performance of TEB Bank. Built on open data from the University of Prishtina Datasphere (https://datasphere.uni-pr.edu/per-kosove/), it covers data cleaning, KPIs and visual analytics to explore trends in banking indicators.',
                sq: 'Dashboard interaktiv në Streamlit për analizën financiare të TEB Bank, ndërtuar me të dhëna të hapura nga Datasphere i Universitetit të Prishtinës (https://datasphere.uni-pr.edu/per-kosove/): pastrim të dhënash, KPI dhe vizualizime për trendet e treguesve bankarë.',
                zh: '用于分析 TEB 银行财务表现的交互式 Streamlit 仪表板，基于普里什蒂纳大学 Datasphere 的开放数据，涵盖数据清洗、KPI 和可视化分析，以探索银行指标趋势。'
            },
            tags: ['Python', 'Streamlit', 'Pandas', 'Plotly', 'Data Analytics', 'Open Data'],
            github: 'https://github.com/adimemetii/TEB-Banking-Financial-Analytics-Dashboard',
            demo: 'https://tebbanking.streamlit.app/',
            source: 'https://datasphere.uni-pr.edu/per-kosove/',
            sourceLabel: {
                en: 'Data: UP Datasphere',
                sq: 'Të dhënat: UP Datasphere',
                zh: '数据：UP Datasphere'
            },
            icon: 'fa-building-columns'
        },
        {
            title: { en: 'ChurnAI', sq: 'ChurnAI', zh: 'ChurnAI' },
            desc: {
                en: 'Customer churn prediction using XGBoost, Python, and machine learning. Includes data analysis, visualization, model evaluation, and interactive customer predictions.',
                sq: 'Customer churn prediction using XGBoost, Python, and machine learning. Includes data analysis, visualization, model evaluation, and interactive customer predictions.',
                zh: 'Customer churn prediction using XGBoost, Python, and machine learning. Includes data analysis, visualization, model evaluation, and interactive customer predictions.'
            },
            tags: ['XGBoost', 'Python', 'Machine Learning', 'Data Analysis', 'Visualization'],
            github: 'https://github.com/adimemetii/ChurnAI',
            icon: 'fa-user-slash'
        },
        {
            title: {
                en: 'SafeCity-Analytics-Los-Angeles-Crime-Forecasting',
                sq: 'SafeCity-Analytics-Los-Angeles-Crime-Forecasting',
                zh: 'SafeCity-Analytics-Los-Angeles-Crime-Forecasting'
            },
            desc: {
                en: 'CrimeVision AI analyzes Los Angeles crime trends using Python and XGBoost, visualizes patterns, and forecasts monthly crime incidents for the next 12 months.',
                sq: 'CrimeVision AI analyzes Los Angeles crime trends using Python and XGBoost, visualizes patterns, and forecasts monthly crime incidents for the next 12 months.',
                zh: 'CrimeVision AI analyzes Los Angeles crime trends using Python and XGBoost, visualizes patterns, and forecasts monthly crime incidents for the next 12 months.'
            },
            tags: ['XGBoost', 'Python', 'Crime Analytics', 'Data Visualization', 'Forecasting'],
            github: 'https://github.com/adimemetii/SafeCity-Analytics-Los-Angeles-Crime-Forecasting',
            icon: 'fa-shield-halved'
        },
        {
            title: { en: 'VitaConnect', sq: 'VitaConnect', zh: 'VitaConnect' },
            desc: {
                en: 'A digital civic platform connecting citizens with the Municipality of Vitia. Citizens can report local issues with photos and locations, track progress, and communicate with administrators, while officials manage reports, update statuses, analyze data, and improve public services.',
                sq: 'Një platformë civic tech për analizimin, gjurmimin dhe raportimin e problemeve të raportuara nga qytetarët për Komunën e Vitisë, duke ndihmuar në transparencë dhe përcjelljen e çështjeve lokale.',
                zh: '一个公民科技平台，用于分析、跟踪和报告维蒂市居民提交的问题，帮助提高透明度并跟进当地事务。'
            },
            tags: ['Civic Tech', 'Citizen Reporting', 'Issue Tracking', 'Municipal Services', 'Data Analytics'],
            github: 'https://github.com/adimemetii/vitiaconnect',
            demo: 'https://vitiaconnect.onrender.com',
            icon: 'fa-city'
        }
    ];

    async function loadTranslations(lang) {
        try {
            const response = await fetch(`locales/${lang}.json`);
            translations = await response.json();
            updateUI();
        } catch (error) {
            console.error('Error loading translations:', error);
        }
    }

    function updateUI() {
        document.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.getAttribute('data-i18n');
            const keys = key.split('.');
            let value = translations;
            keys.forEach(k => { value = value?.[k]; });
            if (typeof value === 'string') el.textContent = value;
        });

        document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
            el.placeholder = translations.assistant.placeholder;
        });
        document.querySelectorAll('[data-i18n-aria-label]').forEach(el => {
            const key = el.getAttribute('data-i18n-aria-label').split('.');
            const value = key.reduce((result, part) => result?.[part], translations);
            if (typeof value === 'string') el.setAttribute('aria-label', value);
        });

        renderSkills();
        renderProjects();
        renderCerts();
        renderBadges();
        window.renderPipelineSections?.(currentLang);
        updateChatbotLanguage();
        applyReveal();
    }

    const chatMessages = document.getElementById('chat-messages');
    const chatSuggestions = document.getElementById('chat-suggestions');
    const chatForm = document.getElementById('chat-form');
    const chatInput = document.getElementById('chat-input');
    const clearChatButton = document.getElementById('clear-chat');
    const chatSendBtn = document.getElementById('chat-send-btn');
    const aiToggle = document.getElementById('ai-assistant-toggle');
    const aiClose = document.getElementById('ai-assistant-close');
    const aiWindow = document.getElementById('ai-assistant-window');

    let conversationHistory = [];
    let chatRequestInProgress = false;

    // FAB Toggle functionality
    aiToggle?.addEventListener('click', () => {
        aiWindow?.classList.remove('hidden');
        // Show welcome message if chat is empty
        if (chatMessages && chatMessages.innerHTML === '') {
            updateChatbotLanguage();
        }
    });

    aiClose?.addEventListener('click', () => {
        aiWindow?.classList.add('hidden');
    });

    // Send button state
    chatInput?.addEventListener('input', () => {
        if (chatSendBtn) {
            chatSendBtn.disabled = !chatInput.value.trim();
        }
    });

    const chatbotSuggestions = {
        en: [
            ['Who is Adi Memeti?', 'About Adi'],
            ['What is Adi currently studying?', 'Current education'],
            ['What backend frameworks does Adi use?', 'Flask & FastAPI'],
            ['Which projects has Adi built?', 'Projects'],
            ['What certifications does Adi have?', 'Certifications'],
            ['How can I contact Adi?', 'Contact']
        ],
        sq: [
            ['Me çfarë mund të më ndihmosh?', 'Aftësitë'],
            ['Kush është Adi Memeti?', 'Rreth Adit'],
            ['Cilat framework-e backend përdor Adi?', 'Flask dhe FastAPI'],
            ['Shpjego machine learning thjesht.', 'Machine learning'],
            ['Cilat janë trendet e fundit në AI?', 'Trendet e AI'],
            ['Si mund ta kontaktoj Adin?', 'Kontakti']
        ],
        zh: [
            ['你可以帮助我什么？', '功能'],
            ['Adi Memeti 是谁？', '关于 Adi'],
            ['Adi 使用哪些后端框架？', 'Flask 和 FastAPI'],
            ['请简单解释机器学习。', '机器学习'],
            ['AI 的最新趋势是什么？', 'AI 趋势'],
            ['如何联系 Adi？', '联系方式']
        ]
    };

    chatbotSuggestions.sq = [
        ['Kush është Adi Memeti?', 'Rreth Adit'],
        ['Çfarë po studion aktualisht Adi?', 'Arsimi aktual'],
        ['Cilat framework-e backend përdor Adi?', 'Flask dhe FastAPI'],
        ['Cilat projekte ka ndërtuar Adi?', 'Projektet'],
        ['Cilat certifikime ka Adi?', 'Certifikimet'],
        ['Si mund ta kontaktoj Adin?', 'Kontakti']
    ];
    chatbotSuggestions.zh = [
        ['Adi Memeti 是谁？', '关于 Adi'],
        ['Adi 目前学习什么？', '当前教育'],
        ['Adi 使用哪些后端框架？', 'Flask 和 FastAPI'],
        ['Adi 完成了哪些项目？', '项目'],
        ['Adi 有哪些证书？', '证书'],
        ['如何联系 Adi？', '联系方式']
    ];

    const navigationTerms = {
        '#home': ['home', 'kreu', 'ballina', '首页', '主页'],
        '#about': ['about', 'rreth', 'who is adi', 'about adi', 'adi memeti', '关于', '介绍'],
        '#skills': ['skills', 'aftësi', 'aftësitë', 'kompetenca', 'njohuri', '技能'],
        '#projects': ['projects', 'projekt', 'projektet', '作品', '项目'],
            '#certifications': ['certification', 'certifications', 'certifikat', 'certifkat', 'certif', 'dëshmi', '证书', '认证'],
        '#badges': ['badges', 'badge', 'distinktiv', '徽章'],
        '#cv': ['cv', 'curriculum vitae', 'rezume', '简历'],
        '#contact': ['contact', 'kontak', '联系', '联系方式']
    };

    function findNavigationTarget(text) {
        const normalized = text
            .toLocaleLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '');
        // Prefer the section the visitor is asking about. For example,
        // "Which projects has Adi built?" contains both "projects" and
        // "Adi", but it must navigate to Projects rather than About.
        const navigationPriority = [
            '#projects',
            '#skills',
            '#certifications',
            '#badges',
            '#cv',
            '#contact',
            '#about',
            '#home'
        ];
        const match = navigationPriority
            .map(section => [section, navigationTerms[section]])
            .find(([, terms]) => terms.some(term => normalized.includes(term)));
        return match?.[0] || null;
    }

    function isProjectQuestion(text) {
        const normalized = text
            .toLocaleLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '');
        return /\b(project\w*|projekt\w*)\b/.test(normalized) || normalized.includes('项目') || normalized.includes('作品');
    }

    function navigateToSection(sectionId) {
        const targetSection = document.querySelector(sectionId);
        if (!targetSection) return;
        window.history.replaceState(null, '', sectionId);
        targetSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    function addChatMessage(role, text) {
        const message = document.createElement('div');
        message.className = `message ${role}`;
        if (role === 'typing') {
            message.classList.add('assistant');
            message.setAttribute('aria-label', 'Assistant is generating a response');
            message.innerHTML = '<span></span><span></span><span></span>';
        } else {
            message.textContent = text;
        }
        chatMessages.appendChild(message);
        chatMessages.scrollTop = chatMessages.scrollHeight;
        return message;
    }

    function updateChatbotLanguage() {
        if (!chatMessages || !chatSuggestions) return;
        chatSuggestions.innerHTML = '';
        chatSuggestions.classList.remove('hidden');
        const suggestions = chatbotSuggestions[currentLang] || chatbotSuggestions.en;
        suggestions.forEach(([question, label]) => {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'suggestion-btn';
            button.textContent = label;
            button.addEventListener('click', () => sendChatMessage(question));
            chatSuggestions.appendChild(button);
        });
        chatMessages.innerHTML = '';
        conversationHistory = [];
        addChatMessage('assistant', translations.assistant?.greeting || 'Hello! Ask me anything.');
        if (chatInput) chatInput.placeholder = translations.assistant?.placeholder || 'Ask a question...';
    }

    clearChatButton?.addEventListener('click', updateChatbotLanguage);

    async function sendChatMessage(text) {
        const normalizedText = text.trim().slice(0, 1600);
        if (!normalizedText || chatRequestInProgress) return;
        const requestedSection = findNavigationTarget(normalizedText);
        if (requestedSection) navigateToSection(requestedSection);
        chatRequestInProgress = true;
        chatMessages?.setAttribute('aria-busy', 'true');
        if (chatSendBtn) chatSendBtn.disabled = true;

        // Hide suggestions after first message
        if (chatSuggestions) chatSuggestions.classList.add('hidden');

        addChatMessage('user', normalizedText);
        conversationHistory.push({ role: 'user', content: normalizedText });
        if (chatInput) chatInput.value = '';
        const typingMessage = addChatMessage('typing', '');

        try {
            // Keep requests small so the assistant stays responsive and focused.
            const slicedHistory = conversationHistory.slice(-6);

            const response = await fetch('/.netlify/functions/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ messages: slicedHistory, lang: currentLang })
            });
            const responseText = await response.text();
            let data = {};
            try { data = JSON.parse(responseText); } catch { /* Keep the raw response below. */ }
            typingMessage?.remove();
            if (!response.ok) throw new Error(data.error || responseText || `AI service returned ${response.status}`);
            if (!data.reply) throw new Error('The AI returned an empty response.');

            let replyText = data.reply;
            // Handle Navigation tags: [NAV: #section]
            const navMatch = replyText.match(/\[NAV: (#[\w-]+)\]/);
            if (navMatch && navMatch[1]) {
                navigateToSection(requestedSection || navMatch[1]);
                // Clean the tag from the visible text
                replyText = replyText.replace(/\[NAV: #\w+\]\s*/, '');
            }
            if (requestedSection) replyText = replyText.replace(/\[NAV: #[\w-]+\]\s*/, '');

            // Keep the key project visible even if the model summarizes the
            // list too aggressively. ChurnAI is a featured project and should
            // always be discoverable from a project question.
            if (isProjectQuestion(normalizedText) && !/\bChurnAI\b/i.test(replyText)) {
                const churnAiNote = currentLang === 'sq'
                    ? ' Gjithashtu, një nga projektet e Adi është ChurnAI, një projekt për parashikimin e largimit të klientëve me XGBoost dhe Python.'
                    : currentLang === 'zh'
                        ? ' 另外，Adi 的项目还包括 ChurnAI，这是一个使用 XGBoost 和 Python 进行客户流失预测的机器学习项目。'
                        : ' ChurnAI is also one of Adi\'s projects: a customer-churn prediction project built with XGBoost, Python, and machine learning.';
                replyText = `${replyText.trim()}\n\n${churnAiNote}`;
            }

            addChatMessage('assistant', replyText);
            conversationHistory.push({ role: 'assistant', content: data.reply });
        } catch (error) {
            typingMessage?.remove();
            addChatMessage('assistant', 'I’m unable to answer right now. Please try again in a moment.');
            console.error('AI Error:', error);
        } finally {
            chatRequestInProgress = false;
            chatMessages?.setAttribute('aria-busy', 'false');
            if (chatSendBtn) chatSendBtn.disabled = !(chatInput?.value.trim());
        }
    }

    chatForm?.addEventListener('submit', event => {
        event.preventDefault();
        sendChatMessage(chatInput.value);
    });

    function renderSkills() {
        const container = document.getElementById('skills-container');
        container.innerHTML = '';
        const skillData = translations.skills.categories;

        let index = 0;
        for (const key in skillData) {
            const cat = skillData[key];
            const card = document.createElement('div');
            // Make the first card 'featured' for the Bento grid effect
            const isFeatured = index === 0;
            card.className = `skill-card reveal ${isFeatured ? 'featured' : ''}`;
            card.innerHTML = `
                <div class="skill-card-header">
                    <h3 class="skill-category-title">${cat.title}</h3>
                    <div class="skill-category-icon"><i class="fas fa-layer-group"></i></div>
                </div>
                <div class="skill-list">
                    ${cat.items.map(item => `<span class="skill-item">${item}</span>`).join('')}
                </div>
            `;
            container.appendChild(card);
            index++;
        }
    }

    function renderProjects() {
        const container = document.getElementById('projects-container');
        container.innerHTML = '';

        projects.forEach((proj, index) => {
            const gradients = [
                'linear-gradient(135deg, rgba(56, 189, 248, 0.1), rgba(129, 140, 248, 0.1))',
                'linear-gradient(135deg, rgba(192, 132, 252, 0.1), rgba(56, 189, 248, 0.1))',
                'linear-gradient(135deg, rgba(129, 140, 248, 0.1), rgba(192, 132, 252, 0.1))'
            ];
            const gradient = gradients[index % gradients.length];

            const card = document.createElement('div');
            const description = proj.desc[currentLang];
            card.className = 'project-card reveal';
            card.style.setProperty('--project-gradient', gradient);
            card.innerHTML = `
                <div class="project-visual">
                    <div class="project-glow"></div>
                    <i class="fas ${proj.icon || 'fa-rocket'} project-main-icon" aria-hidden="true"></i>
                </div>
                <div class="project-info">
                    <div class="project-header">
                        <h3>${proj.title[currentLang]}</h3>
                        <div class="project-status ${proj.title[currentLang].includes('Progress') ? 'status-progress' : 'status-completed'}">${proj.title[currentLang].includes('Progress') ? translations.projects.in_progress : translations.projects.completed}</div>
                    </div>
                    <p class="project-description" title="${description.replace(/"/g, '&quot;')}">${description}</p>
                    ${proj.source ? `<a class="project-source" href="${proj.source}" target="_blank" rel="noopener noreferrer"><i class="fas fa-database" aria-hidden="true"></i> ${proj.sourceLabel[currentLang]}</a>` : ''}
                    <div class="project-tags">
                        ${proj.tags.map(tag => `<span class="project-tag">${tag}</span>`).join('')}
                    </div>
                    <div class="project-links${proj.demo ? '' : ' project-links-single'}">
                        <a href="${proj.github}" target="_blank" rel="noopener noreferrer" class="btn btn-small btn-secondary"><i class="fab fa-github" aria-hidden="true"></i> ${translations.projects.view_github}</a>
                        ${proj.demo ? `<a href="${proj.demo}" target="_blank" rel="noopener noreferrer" class="btn btn-small btn-primary"><i class="fas fa-external-link-alt" aria-hidden="true"></i> ${translations.projects.live_demo}</a>` : ''}
                    </div>
                </div>
            `;
            container.appendChild(card);
        });
    }

    function renderCerts() {
        const container = document.getElementById('certs-container');
        container.innerHTML = '';

        certificates.forEach((cert, index) => {
            const isLast = index === certificates.length - 1;
            const card = document.createElement('div');
            card.className = `cert-card reveal ${isLast ? 'cert-last' : ''}`;
            card.innerHTML = `
                <img src="${cert.img}" alt="${cert.title[currentLang]}" class="cert-img">
                <h3>${cert.title[currentLang]}</h3>
                <p>${cert.issuer[currentLang]}</p>
                ${cert.verify ? `<a href="${cert.link}" target="_blank" rel="noopener noreferrer" class="btn btn-small btn-primary">${translations.certifications.verify}</a>` : ''}
            `;
            container.appendChild(card);
        });
    }

    function renderBadges() {
        const container = document.getElementById('badges-container');
        container.innerHTML = '';

        badges.forEach(badge => {
            const card = document.createElement('div');
            card.className = 'badge-card reveal';
            const imageClass = badge.issuer.en === 'Databricks' ? 'badge-img badge-img-transparent' : 'badge-img badge-img-framed';
            card.innerHTML = `
                <img src="${badge.img}" alt="${badge.name[currentLang]}" class="${imageClass}">
                <h3>${badge.name[currentLang]}</h3>
                <p>${badge.issuer[currentLang]}</p>
                <a href="${badge.link}" target="_blank" rel="noopener noreferrer" class="btn btn-small btn-secondary">${translations.badges.verify}</a>
            `;
            container.appendChild(card);
        });
    }

    // --- Rest of functionality ---
    mobileMenuToggle.addEventListener('click', () => {
        navLinks.classList.toggle('active');
        mobileMenuToggle.querySelector('i').classList.toggle('fa-bars');
        mobileMenuToggle.querySelector('i').classList.toggle('fa-times');
    });

    document.querySelectorAll('.nav-links a').forEach(link => {
        link.addEventListener('click', () => {
            navLinks.classList.remove('active');
            mobileMenuToggle.querySelector('i').classList.add('fa-bars');
            mobileMenuToggle.querySelector('i').classList.remove('fa-times');
        });
    });

    langSelect.addEventListener('change', (e) => {
        currentLang = e.target.value;
        loadTranslations(currentLang);
    });

    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
            }
        });
    }, { threshold: 0.1 });

    function applyReveal() {
        document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));
    }

    loadTranslations('en').then(() => {
        applyReveal();
    });
});
