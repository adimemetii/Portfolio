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
                en: 'AI financial insights tool built during my internship to simplify financial information; published online and live for several months.',
                sq: 'Mjet financiar me AI, ndërtuar gjatë praktikës për ta thjeshtuar informacionin financiar; u publikua online dhe funksionoi për disa muaj.',
                zh: '实习期间构建的 AI 金融洞察工具，旨在简化金融信息；已上线并运行数月。'
            },
            tags: ['AI', 'Machine Learning', 'Python', 'Finance'],
            github: 'https://github.com/adimemetii/finsightai',
            demo: 'https://finsightai-3ea6.onrender.com/',
            icon: 'fa-brain'
        },
        {
            title: { en: 'MS Doors and Windows', sq: 'MS Doors and Windows', zh: 'MS Doors and Windows' },
            desc: {
                en: 'Corporate website for MS Doors and Windows with high-performance UI/UX and responsive design for architectural products.',
                sq: 'Faqe web korporative për MS Doors and Windows me UI/UX performuese dhe dizajn responsiv për produktet arkitekturore.',
                zh: '为 MS Doors and Windows 打造的企业网站，采用高性能 UI/UX 和响应式设计展示建筑产品。'
            },
            tags: ['Responsive Design', 'Frontend', 'UI/UX'],
            github: 'https://github.com/adimemetii/MS-DOORS-WINDOWS',
            demo: 'https://msdoorsandwindows.netlify.app',
            icon: 'fa-code'
        },
        {
            title: { en: 'BioPackKos', sq: 'BioPackKos', zh: 'BioPackKos' },
            desc: {
                en: 'BioPackKos corporate site and e-commerce catalog promoting eco-friendly packaging and sustainable industrial materials with accessible, high-performance UI/UX.',
                sq: 'Faqe korporative dhe katalog e-commerce për BioPackKos që promovojnë paketimin ekologjik dhe materialet industriale të qëndrueshme me UI/UX performuese.',
                zh: '为 BioPackKos 打造企业网站和电商目录，以高性能、易访问的 UI/UX 推广环保包装和可持续工业材料。'
            },
            tags: ['Corporate Web', 'E-commerce', 'Eco-friendly', 'Frontend'],
            github: 'https://github.com/adimemetii/BioPackKos',
            demo: 'https://biopackkos.com',
            icon: 'fa-recycle'
        },
        {
            title: { en: 'CryptoVision', sq: 'CryptoVision', zh: 'CryptoVision' },
            desc: {
                en: 'Cryptocurrency app built during my internship to track and analyze market trends. Published online and live for several months.',
                sq: 'Aplikacion kriptomonedhash i ndërtuar gjatë praktikës për analizimin e trendeve të tregut; u publikua online dhe funksionoi për disa muaj.',
                zh: '实习期间构建的加密货币应用，用于跟踪和分析市场趋势；已上线并运行数月。'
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
                en: "Streamlit dashboard analyzing TEB Bank's financial performance from University of Prishtina open data using cleaning, KPIs, and visual analytics.",
                sq: 'Dashboard Streamlit për performancën financiare të TEB Bank, nga të dhënat e hapura të Universitetit të Prishtinës, me pastrim, KPI dhe analiza vizuale.',
                zh: '用于分析 TEB 银行财务表现的 Streamlit 仪表板，基于普里什蒂纳大学开放数据，包含清洗、KPI 和可视化分析。'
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
                en: 'XGBoost-based customer churn prediction with data analysis, visualization, model evaluation, and interactive predictions.',
                sq: 'Parashikim i largimit të klientëve me XGBoost, analizë të dhënash, vizualizim, vlerësim modeli dhe parashikime interaktive.',
                zh: '基于 XGBoost 的客户流失预测，包含数据分析、可视化、模型评估和交互式预测。'
            },
            tags: ['XGBoost', 'Python', 'Machine Learning', 'Data Analysis', 'Visualization'],
            github: 'https://github.com/adimemetii/ChurnAI',
            icon: 'fa-user-slash',
        },
        {
            title: {
                en: 'SafeCity-Analytics-Los-Angeles-Crime-Forecasting',
                sq: 'SafeCity-Analytics-Los-Angeles-Crime-Forecasting',
                zh: 'SafeCity-Analytics-Los-Angeles-Crime-Forecasting'
            },
            desc: {
                en: 'CrimeVision AI uses Python and XGBoost to analyze Los Angeles crime trends, visualize patterns, and forecast monthly incidents for 12 months.',
                sq: 'CrimeVision AI përdor Python dhe XGBoost për trendet e krimit në Los Angeles, vizualizimin e modeleve dhe parashikimin mujor për 12 muaj.',
                zh: 'CrimeVision AI 使用 Python 和 XGBoost 分析洛杉矶犯罪趋势、可视化模式，并预测未来 12 个月的月度事件。'
            },
            tags: ['XGBoost', 'Python', 'Crime Analytics', 'Data Visualization', 'Forecasting'],
            github: 'https://github.com/adimemetii/SafeCity-Analytics-Los-Angeles-Crime-Forecasting',
            icon: 'fa-shield-halved'
        },
        {
            title: { en: 'VitiaConnect', sq: 'VitiaConnect', zh: 'VitiaConnect' },
            desc: {
                en: 'Community platform for reporting local issues, tracking status, commenting, upvoting, and messaging, built during my internship and live online for months.',
                sq: 'Platformë komunitare e ndërtuar gjatë praktikës për raportimin e çështjeve lokale, ndjekjen e statusit, komentet, votat dhe mesazhet; u publikua online për muaj.',
                zh: '实习期间构建的社区平台，支持报告本地问题、跟踪状态、评论、点赞和发消息；已上线并运行数月。'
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
        applyReveal();
    }

    function repairMojibake(value) {
        let current = String(value || '');
        for (let attempt = 0; attempt < 2 && /[ÃÂâð�]/.test(current); attempt += 1) {
            const bytes = new Uint8Array([...current].map(char => char.charCodeAt(0) & 0xff));
            const repaired = new TextDecoder('utf-8').decode(bytes);
            if (repaired === current || repaired.includes('�')) break;
            current = repaired;
        }
        return current;
    }

    function slugify(value) {
        return repairMojibake(value)
            .normalize('NFKD')
            .replace(/[\u0300-\u036f]/g, '')
            .toLocaleLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '') || 'item';
    }

    function itemAnchor(type, value, category = '') {
        return `#${type}-${category ? `${slugify(category)}-` : ''}${slugify(value)}`;
    }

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
                    ${cat.items.map(item => `<span class="skill-item" id="${itemAnchor('skill', item, key).slice(1)}">${item}</span>`).join('')}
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
            card.id = itemAnchor('project', proj.title.en).slice(1);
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
            card.id = itemAnchor('cert', cert.title.en).slice(1);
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
            card.id = itemAnchor('badge', badge.name.en).slice(1);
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
