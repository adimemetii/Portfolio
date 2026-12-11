/* Data-only configuration for the reusable architecture and delivery sections. */
const sharedConnections = [
    { id: 'backend-infra', from: 'backend', to: 'infra', kind: 'horizontal', speed: 0.000065 },
    { id: 'backend-realtime', from: 'backend', to: 'realtime', kind: 'curve', speed: 0.000052 },
    { id: 'backend-frontend', from: 'backend', to: 'frontend', kind: 'vertical', bidirectional: true, speed: 0.000047 },
    { id: 'infra-realtime', from: 'infra', to: 'realtime', kind: 'vertical', speed: 0.000058 }
];

const sharedDelivery = [
    { id: 'commit', label: { en: 'Commit', sq: 'Commit', zh: '\u63d0\u4ea4' } },
    { id: 'build', label: { en: 'Build', sq: 'Build', zh: '\u6784\u5efa' } },
    { id: 'test', label: { en: 'Test', sq: 'Test', zh: '\u6d4b\u8bd5' } },
    { id: 'deploy', label: { en: 'Deploy', sq: 'Deploy', zh: '\u90e8\u7f72' } },
    { id: 'live', label: { en: 'Live', sq: 'Live', zh: '\u4e0a\u7ebf' } }
];

const sharedStats = [
    { id: 'projects', value: 8, suffix: '+', todo: true, label: { en: 'Projects shipped', sq: 'Projekte të dorëzuara', zh: '\u5df2\u4ea4\u4ed8\u9879\u76ee' } },
    { id: 'technologies', value: 12, suffix: '+', todo: true, label: { en: 'Core technologies', sq: 'Teknologji kryesore', zh: '\u6838\u5fc3\u6280\u672f' } },
    { id: 'uptime', value: 99, suffix: '%', todo: true, label: { en: 'Target uptime', sq: 'Uptime i synuar', zh: '\u76ee\u6807\u6b63\u5e38\u8fd0\u884c\u7387' } }
];

window.pipelineData = {
    home: {
        nodes: [
            {
                id: 'backend',
                tone: 'green',
                label: { en: 'NOTEBOOKS', sq: 'NOTEBOOKS', zh: '\u7b14\u8bb0\u672c' },
                title: { en: 'Google Colab & Pandas', sq: 'Google Colab dhe Pandas', zh: 'Google Colab \u4e0e Pandas' },
                description: {
                    en: 'Cloud notebooks and Pandas for data cleaning, exploration and experiments',
                    sq: 'Notebook-e cloud dhe Pandas për pastrimin, eksplorimin dhe eksperimentet me të dhëna',
                    zh: '\u4f7f\u7528\u7f51\u7edc\u7b14\u8bb0\u672c\u548c Pandas \u8fdb\u884c\u6570\u636e\u6e05\u6d17\u3001\u63a2\u7d22\u548c\u5b9e\u9a8c'
                }
            },
            {
                id: 'frontend',
                tone: 'orange',
                label: { en: 'ANALYTICS', sq: 'ANALITIKA', zh: '\u5206\u6790' },
                title: { en: 'Power BI', sq: 'Power BI', zh: 'Power BI' },
                description: {
                    en: 'Interactive dashboards and clear data stories for practical decisions',
                    sq: 'Dashboard-e interaktive dhe tregime të qarta të të dhënave për vendime praktike',
                    zh: '\u4ea4\u4e92\u5f0f\u4eea\u8868\u677f\u548c\u6e05\u6670\u7684\u6570\u636e\u6545\u4e8b\u652f\u6301\u5b9e\u9645\u51b3\u7b56'
                }
            },
            {
                id: 'infra',
                tone: 'purple',
                label: { en: 'DATA PLATFORM', sq: 'PLATFORMA E TË DHËNAVE', zh: '\u6570\u636e\u5e73\u53f0' },
                title: { en: 'Databricks', sq: 'Databricks', zh: 'Databricks' },
                description: {
                    en: 'Collaborative data engineering and machine-learning workflows',
                    sq: 'Rrjedha bashkëpunuese për inxhinieri të të dhënave dhe machine learning',
                    zh: '\u534f\u4f5c\u5f0f\u6570\u636e\u5de5\u7a0b\u548c\u673a\u5668\u5b66\u4e60\u5de5\u4f5c\u6d41'
                }
            },
            {
                id: 'realtime',
                tone: 'deep-green',
                label: { en: 'VERSIONING', sq: 'VERSIONIMI', zh: '\u7248\u672c\u7ba1\u7406' },
                title: { en: 'GitHub', sq: 'GitHub', zh: 'GitHub' },
                description: {
                    en: 'Repositories, collaboration and reliable delivery with Git and GitHub',
                    sq: 'Repository, bashkëpunim dhe dorëzim i besueshëm me Git dhe GitHub',
                    zh: '\u901a\u8fc7 Git \u548c GitHub \u8fdb\u884c\u4ed3\u5e93\u7ba1\u7406\u3001\u534f\u4f5c\u548c\u7a33\u5b9a\u4ea4\u4ed8'
                }
            }
        ],
        connections: sharedConnections,
        delivery: sharedDelivery,
        stats: sharedStats
    },
    technology: {
        nodes: [
            {
                id: 'backend',
                tone: 'green',
                label: { en: 'AUTOMATION', sq: 'AUTOMATIZIMI', zh: '\u81ea\u52a8\u5316' },
                title: { en: 'n8n', sq: 'n8n', zh: 'n8n' },
                description: {
                    en: 'Visual workflow automation for integrations, triggers and repeatable tasks',
                    sq: 'Automatizim vizual i rrjedhave për integrime, trigger-a dhe detyra të përsëritshme',
                    zh: '\u7528\u4e8e\u96c6\u6210\u3001\u89e6\u53d1\u5668\u548c\u53ef\u91cd\u590d\u4efb\u52a1\u7684\u53ef\u89c6\u5316\u5de5\u4f5c\u6d41\u81ea\u52a8\u5316'
                }
            },
            {
                id: 'frontend',
                tone: 'orange',
                label: { en: 'VERSION CONTROL', sq: 'KONTROLLI I VERSIONEVE', zh: '\u7248\u672c\u63a7\u5236' },
                title: { en: 'Git & GitHub', sq: 'Git dhe GitHub', zh: 'Git \u4e0e GitHub' },
                description: {
                    en: 'Source control, review and collaboration from idea to release',
                    sq: 'Kontroll burimi, rishikim dhe bashkëpunim nga ideja deri te publikimi',
                    zh: '\u4ece\u60f3\u6cd5\u5230\u53d1\u5e03\u7684\u6e90\u4ee3\u7801\u63a7\u5236\u3001\u5ba1\u67e5\u548c\u534f\u4f5c'
                }
            },
            {
                id: 'infra',
                tone: 'purple',
                label: { en: 'DATA SERVICES', sq: 'SHËRBIMET E TË DHËNAVE', zh: '\u6570\u636e\u670d\u52a1' },
                title: { en: 'Aiven', sq: 'Aiven', zh: 'Aiven' },
                description: {
                    en: 'Managed cloud data services that support reliable applications and analytics',
                    sq: 'Shërbime cloud të menaxhuara për të dhëna, aplikacione dhe analitikë të besueshme',
                    zh: '\u652f\u6301\u53ef\u9760\u5e94\u7528\u548c\u5206\u6790\u7684\u6258\u7ba1\u4e91\u6570\u636e\u670d\u52a1'
                }
            },
            {
                id: 'realtime',
                tone: 'deep-green',
                label: { en: 'PLANNING', sq: 'PLANIFIKIMI', zh: '\u89c4\u5212' },
                title: { en: 'Trello', sq: 'Trello', zh: 'Trello' },
                description: {
                    en: 'Visual planning for priorities, tasks and delivery milestones',
                    sq: 'Planifikim vizual për prioritetet, detyrat dhe hapat e dorëzimit',
                    zh: '\u7528\u4e8e\u4f18\u5148\u7ea7\u3001\u4efb\u52a1\u548c\u4ea4\u4ed8\u91cc\u7a0b\u7891\u7684\u53ef\u89c6\u5316\u89c4\u5212'
                }
            }
        ],
        connections: sharedConnections,
        delivery: sharedDelivery,
        stats: sharedStats
    }
};
