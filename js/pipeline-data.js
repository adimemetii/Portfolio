/* Data-only configuration for the reusable architecture and delivery sections. */
window.pipelineData = {
    nodes: [
        {
            id: 'backend',
            tone: 'green',
            label: { en: 'BACKEND', sq: 'BACKEND', zh: '\u540e\u7aef' },
            title: { en: 'Backend', sq: 'Backend', zh: '\u540e\u7aef' },
            description: {
                en: 'Node and TypeScript connected to PostgreSQL',
                sq: 'Node dhe TypeScript i lidhur me PostgreSQL',
                zh: 'Node \u548c TypeScript \u8fde\u63a5 PostgreSQL'
            }
        },
        {
            id: 'frontend',
            tone: 'orange',
            label: { en: 'FRONTEND', sq: 'FRONTEND', zh: '\u524d\u7aef' },
            title: { en: 'Frontend', sq: 'Frontend', zh: '\u524d\u7aef' },
            description: {
                en: 'React and React Flow for mind map creation',
                sq: 'React dhe React Flow p\u00ebr krijimin e hartave mendore',
                zh: '\u4f7f\u7528 React \u548c React Flow \u521b\u5efa\u601d\u7ef4\u5bfc\u56fe'
            }
        },
        {
            id: 'infra',
            tone: 'purple',
            label: { en: 'INFRA', sq: 'INFRA', zh: '\u57fa\u7840\u8bbe\u65bd' },
            title: { en: 'Azure & Google & Vercel', sq: 'Azure & Google & Vercel', zh: 'Azure & Google & Vercel' },
            description: {
                en: 'Authentication, Neon database, deployment and hosting',
                sq: 'Autentifikim, databaza Neon, vendosje dhe hostim',
                zh: '\u8eab\u4efd\u9a8c\u8bc1\u3001Neon \u6570\u636e\u5e93\u3001\u90e8\u7f72\u4e0e\u6258\u7ba1'
            }
        },
        {
            id: 'realtime',
            tone: 'deep-green',
            label: { en: 'REAL-TIME', sq: 'REAL-TIME', zh: '\u5b9e\u65f6' },
            title: { en: 'Mind mapping', sq: 'Hartat mendore', zh: '\u601d\u7ef4\u5bfc\u56fe' },
            description: {
                en: 'Requests are parsed by Claude Sonnet in real time into a structured mind map',
                sq: 'K\u00ebrkesat analizohen nga Claude Sonnet n\u00eb koh\u00eb reale n\u00eb nj\u00eb hart\u00eb mendore t\u00eb strukturuar',
                zh: '\u8bf7\u6c42\u7531 Claude Sonnet \u5b9e\u65f6\u89e3\u6790\u4e3a\u7ed3\u6784\u5316\u601d\u7ef4\u5bfc\u56fe'
            }
        }
    ],
    connections: [
        { id: 'backend-infra', from: 'backend', to: 'infra', kind: 'horizontal', speed: 0.000065 },
        { id: 'backend-realtime', from: 'backend', to: 'realtime', kind: 'curve', speed: 0.000052 },
        { id: 'backend-frontend', from: 'backend', to: 'frontend', kind: 'vertical', bidirectional: true, speed: 0.000047 },
        { id: 'infra-realtime', from: 'infra', to: 'realtime', kind: 'vertical', speed: 0.000058 }
    ],
    delivery: [
        { id: 'commit', label: { en: 'Commit', sq: 'Commit', zh: '\u63d0\u4ea4' } },
        { id: 'build', label: { en: 'Build', sq: 'Build', zh: '\u6784\u5efa' } },
        { id: 'test', label: { en: 'Test', sq: 'Test', zh: '\u6d4b\u8bd5' } },
        { id: 'deploy', label: { en: 'Deploy', sq: 'Deploy', zh: '\u90e8\u7f72' } },
        { id: 'live', label: { en: 'Live', sq: 'Live', zh: '\u4e0a\u7ebf' } }
    ],
    stats: [
        { id: 'projects', value: 8, suffix: '+', todo: true, label: { en: 'Projects shipped', sq: 'Projekte t\u00eb dor\u00ebzuara', zh: '\u5df2\u4ea4\u4ed8\u9879\u76ee' } },
        { id: 'technologies', value: 12, suffix: '+', todo: true, label: { en: 'Core technologies', sq: 'Teknologji kryesore', zh: '\u6838\u5fc3\u6280\u672f' } },
        { id: 'uptime', value: 99, suffix: '%', todo: true, label: { en: 'Target uptime', sq: 'Uptime i synuar', zh: '\u76ee\u6807\u6b63\u5e38\u8fd0\u884c\u7387' } }
    ]
};
