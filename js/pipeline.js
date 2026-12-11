(() => {
    const pipelineInstances = [];
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let pipelineObserver = null;

    function textFor(value, language) {
        return value?.[language] || value?.en || '';
    }

    function escapeHtml(value) {
        return String(value)
            .replaceAll('&', '&amp;')
            .replaceAll('<', '&lt;')
            .replaceAll('>', '&gt;')
            .replaceAll('"', '&quot;')
            .replaceAll("'", '&#039;');
    }

    function nodeMarkup(node, language) {
        const title = textFor(node.title, language);
        const description = textFor(node.description, language);
        return `
            <article class="pipeline-node pipeline-node-${node.id} pipeline-tone-${node.tone}" data-node-id="${node.id}" tabindex="0" aria-label="${escapeHtml(`${title}: ${description}`)}">
                <span class="pipeline-node-label">${escapeHtml(textFor(node.label, language))}</span>
                <h3>${escapeHtml(title)}</h3>
                <p class="pipeline-node-description" title="${escapeHtml(description)}">${escapeHtml(description)}</p>
                <span class="pipeline-tooltip" role="tooltip">${escapeHtml(description)}</span>
            </article>
        `;
    }

    function renderShell(shell, language) {
        const sectionSize = shell.dataset.pipelineSize || 'compact';
        const flow = shell.dataset.pipelineFlow || 'network';
        const data = window.pipelineData?.[shell.dataset.pipeline] || window.pipelineData?.home || window.pipelineData;
        const nodeText = data.nodes.map((node) => `${textFor(node.label, language)}: ${textFor(node.title, language)} — ${textFor(node.description, language)}`).join('. ');
        shell.innerHTML = `
            <div class="pipeline-layout pipeline-layout-${sectionSize} pipeline-flow-${flow}">
                <div class="pipeline-graph" role="img" aria-label="${escapeHtml(nodeText)}">
                    <svg class="pipeline-links" aria-hidden="true" preserveAspectRatio="none"></svg>
                    <div class="pipeline-nodes">${data.nodes.map((node) => nodeMarkup(node, language)).join('')}</div>
                </div>
                <ul class="pipeline-alt visually-hidden">
                    ${data.nodes.map((node) => `<li>${escapeHtml(textFor(node.label, language))}: ${escapeHtml(textFor(node.title, language))}. ${escapeHtml(textFor(node.description, language))}</li>`).join('')}
                </ul>
                <div class="delivery-pipeline" aria-label="${escapeHtml(textFor({ en: 'Delivery pipeline', sq: 'Pipeline i dorëzimit', zh: '交付流程' }, language))}">
                    <div class="delivery-line" aria-hidden="true"></div>
                    <div class="delivery-dot" aria-hidden="true"></div>
                    ${data.delivery.map((stage) => `<div class="delivery-stage" data-stage-id="${stage.id}"><span class="delivery-stage-index">${String(data.delivery.indexOf(stage) + 1).padStart(2, '0')}</span><span>${escapeHtml(textFor(stage.label, language))}</span></div>`).join('')}
                </div>
                <div class="pipeline-stats" aria-label="${escapeHtml(textFor({ en: 'Selected metrics', sq: 'Metrika të zgjedhura', zh: '精选指标' }, language))}">
                    ${data.stats.map((stat) => `<div class="pipeline-stat"><span class="stat-number" data-stat-id="${stat.id}" data-stat-value="${stat.value}" data-stat-suffix="${escapeHtml(stat.suffix)}">0${escapeHtml(stat.suffix)}</span><span class="stat-label">${escapeHtml(textFor(stat.label, language))}</span>${stat.todo ? '<span class="stat-todo">TODO: replace placeholder</span>' : ''}</div>`).join('')}
                </div>
            </div>
        `;

        const graph = shell.querySelector('.pipeline-graph');
        const links = shell.querySelector('.pipeline-links');
        const isResponsiveFlow = flow === 'responsive';
        const verticalConnections = data.nodes.slice(0, -1).map((node, index) => ({
            id: `flow-${node.id}-${data.nodes[index + 1].id}`,
            from: node.id,
            to: data.nodes[index + 1].id,
            kind: 'vertical',
            speed: 0.00009
        }));
        const instance = {
            shell,
            graph,
            links,
            visible: false,
            running: false,
            raf: 0,
            timer: 0,
            lastFrame: 0,
            deliveryElapsed: 0,
            counterElapsed: 0,
            particles: [],
            resizeObserver: null,
            onResize: null
        };

        function getNode(id) {
            return graph.querySelector(`[data-node-id="${id}"]`);
        }

        function pointAtEdge(fromRect, toRect, graphRect, from) {
            const fromCenterX = fromRect.left - graphRect.left + fromRect.width / 2;
            const fromCenterY = fromRect.top - graphRect.top + fromRect.height / 2;
            const toCenterX = toRect.left - graphRect.left + toRect.width / 2;
            const toCenterY = toRect.top - graphRect.top + toRect.height / 2;
            const dx = toCenterX - fromCenterX;
            const dy = toCenterY - fromCenterY;
            const width = from ? fromRect.width : toRect.width;
            const height = from ? fromRect.height : toRect.height;
            const scale = 1 / Math.max(Math.abs(dx) / Math.max(1, width / 2), Math.abs(dy) / Math.max(1, height / 2));
            const centerX = from ? fromCenterX : toCenterX;
            const centerY = from ? fromCenterY : toCenterY;
            return { x: centerX + (from ? dx : -dx) * scale, y: centerY + (from ? dy : -dy) * scale };
        }

        function buildPath(connection, start, end) {
            if (connection.kind === 'horizontal') {
                const midX = (start.x + end.x) / 2;
                return `M ${start.x} ${start.y} C ${midX} ${start.y}, ${midX} ${end.y}, ${end.x} ${end.y}`;
            }
            if (connection.kind === 'vertical') {
                const midY = (start.y + end.y) / 2;
                return `M ${start.x} ${start.y} C ${start.x} ${midY}, ${end.x} ${midY}, ${end.x} ${end.y}`;
            }
            const bend = Math.max(50, Math.abs(end.x - start.x) * 0.32);
            return `M ${start.x} ${start.y} C ${start.x + bend} ${start.y}, ${end.x - bend} ${end.y}, ${end.x} ${end.y}`;
        }

        function getMobileRoute(connection, fromRect, toRect, graphRect) {
            const graphWidth = Math.max(1, graphRect.width);
            const centerX = graphWidth / 2;
            const laneOffset = {
                'backend-infra': 0,
                'backend-realtime': 12,
                'backend-frontend': -12,
                'infra-realtime': 6
            }[connection.id] || 0;
            return {
                laneX: centerX + laneOffset,
                start: {
                    x: fromRect.left - graphRect.left + fromRect.width / 2,
                    y: fromRect.bottom - graphRect.top
                },
                end: {
                    x: toRect.left - graphRect.left + toRect.width / 2,
                    y: toRect.top - graphRect.top
                }
            };
        }

        function buildMobilePath(connection, fromRect, toRect, graphRect) {
            const { laneX, start, end } = getMobileRoute(connection, fromRect, toRect, graphRect);
            return `M ${start.x} ${start.y} H ${laneX} V ${end.y} H ${end.x}`;
        }

        function drawConnections() {
            const graphRect = graph.getBoundingClientRect();
            const width = Math.max(1, graphRect.width);
            const height = Math.max(1, graphRect.height);
            const isMobile = isResponsiveFlow && width < 768;
            const activeConnections = isMobile ? verticalConnections : data.connections;
            const markerMarkup = isMobile
                ? `<marker id="pipeline-arrow-${flow}" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto" markerUnits="userSpaceOnUse"><path d="M 0 0 L 7 3.5 L 0 7 Z" fill="#70817d"></path></marker>`
                : `<marker id="pipeline-arrow-${flow}" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto" markerUnits="userSpaceOnUse"><path d="M 0 0 L 8 4 L 0 8 Z" fill="#70817d"></path></marker>`;
            links.setAttribute('viewBox', `0 0 ${width} ${height}`);
            links.setAttribute('width', width);
            links.setAttribute('height', height);
            links.innerHTML = `<defs>${markerMarkup}</defs>`;
            instance.particles.length = 0;

            for (let index = 0; index < activeConnections.length; index += 1) {
                const connection = activeConnections[index];
                const fromNode = getNode(connection.from);
                const toNode = getNode(connection.to);
                if (!fromNode || !toNode) continue;
                const fromRect = fromNode.getBoundingClientRect();
                const toRect = toNode.getBoundingClientRect();
                const useNetworkMobileRoute = width < 768 && !isMobile;
                const mobileRoute = useNetworkMobileRoute ? getMobileRoute(connection, fromRect, toRect, graphRect) : null;
                const start = mobileRoute?.start || pointAtEdge(fromRect, toRect, graphRect, true);
                const end = mobileRoute?.end || pointAtEdge(fromRect, toRect, graphRect, false);
                const pathData = useNetworkMobileRoute
                    ? buildMobilePath(connection, fromRect, toRect, graphRect)
                    : buildPath(connection, start, end);
                const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
                path.setAttribute('class', 'pipeline-link');
                path.setAttribute('id', `pipeline-path-${connection.id}`);
                path.setAttribute('d', pathData);
                path.setAttribute('marker-end', `url(#pipeline-arrow-${flow})`);
                if (connection.bidirectional) path.setAttribute('marker-start', `url(#pipeline-arrow-${flow})`);
                links.appendChild(path);
                const length = path.getTotalLength();
                path.style.strokeDasharray = `${length}`;
                path.style.strokeDashoffset = shell.classList.contains('is-visible') ? '0' : `${length}`;

                const particleCount = connection.bidirectional ? 2 : 1;
                for (let particleIndex = 0; particleIndex < particleCount; particleIndex += 1) {
                    const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
                    circle.setAttribute('class', 'pipeline-particle');
                    circle.setAttribute('r', '3.5');
                    circle.setAttribute('cx', start.x);
                    circle.setAttribute('cy', start.y);
                    links.appendChild(circle);
                    instance.particles.push({
                        circle,
                        path,
                        length,
                        progress: (index * 0.19 + particleIndex * 0.5) % 1,
                        speed: connection.speed,
                        direction: particleIndex === 0 ? 1 : -1,
                        from: connection.from,
                        to: connection.to,
                        previousProgress: 0
                    });
                }
            }
        }

        function pulseNode(id) {
            const node = getNode(id);
            if (!node) return;
            node.classList.remove('pipeline-node-pulse');
            void node.offsetWidth;
            node.classList.add('pipeline-node-pulse');
            window.setTimeout(() => node.classList.remove('pipeline-node-pulse'), 520);
        }

        function updateDelivery() {
            const delivery = shell.querySelector('.delivery-pipeline');
            const dot = shell.querySelector('.delivery-dot');
            if (!delivery || !dot) return;
            const progress = (instance.deliveryElapsed % 3600) / 3600;
            dot.style.left = `${progress * 100}%`;
            const stageIndex = Math.min(data.delivery.length - 1, Math.floor(progress * data.delivery.length));
            const stages = delivery.querySelectorAll('.delivery-stage');
            for (let index = 0; index < stages.length; index += 1) {
                stages[index].classList.toggle('is-active', index === stageIndex);
            }
        }

        function updateCounters() {
            const progress = Math.min(1, instance.counterElapsed / 950);
            const eased = 1 - Math.pow(1 - progress, 3);
            const counters = shell.querySelectorAll('.stat-number');
            for (let index = 0; index < counters.length; index += 1) {
                const counter = counters[index];
                const value = Number(counter.dataset.statValue || 0);
                counter.textContent = `${Math.round(value * eased)}${counter.dataset.statSuffix || ''}`;
            }
        }

        function tick(timestamp) {
            if (!instance.running || !instance.visible) return;
            if (!instance.lastFrame) instance.lastFrame = timestamp;
            const delta = Math.min(48, timestamp - instance.lastFrame);
            instance.lastFrame = timestamp;
            instance.deliveryElapsed += delta;
            instance.counterElapsed += delta;
            updateDelivery();
            updateCounters();

            if (!reducedMotion.matches) {
                for (let index = 0; index < instance.particles.length; index += 1) {
                    const particle = instance.particles[index];
                    const before = particle.progress;
                    particle.progress += particle.speed * delta;
                    if (particle.progress >= 1) particle.progress -= 1;
                    const wrapped = particle.direction === 1 ? particle.progress < before : particle.progress > before;
                    const distance = particle.direction === 1 ? particle.length * particle.progress : particle.length * (1 - particle.progress);
                    const point = particle.path.getPointAtLength(distance);
                    particle.circle.setAttribute('cx', point.x);
                    particle.circle.setAttribute('cy', point.y);
                    if (wrapped) pulseNode(particle.direction === 1 ? particle.to : particle.from);
                }
            }
            instance.raf = requestAnimationFrame(tick);
        }

        function setVisible(visible) {
            instance.visible = visible;
            shell.classList.toggle('is-visible', visible);
            if (!visible) {
                instance.running = false;
                shell.classList.remove('is-animated');
                window.clearTimeout(instance.timer);
                cancelAnimationFrame(instance.raf);
                instance.lastFrame = 0;
                return;
            }
            const linePaths = links.querySelectorAll('.pipeline-link');
            for (let index = 0; index < linePaths.length; index += 1) {
                linePaths[index].style.strokeDashoffset = '0';
            }
            window.clearTimeout(instance.timer);
            instance.timer = window.setTimeout(() => {
                if (!instance.visible) return;
                instance.running = true;
                shell.classList.add('is-animated');
                instance.lastFrame = 0;
                instance.raf = requestAnimationFrame(tick);
            }, 650);
        }

        drawConnections();
        if (window.ResizeObserver) {
            instance.resizeObserver = new ResizeObserver(drawConnections);
            instance.resizeObserver.observe(graph);
        } else {
            instance.onResize = drawConnections;
            window.addEventListener('resize', instance.onResize, { passive: true });
        }
        instance.setVisible = setVisible;
        instance.destroy = () => {
            instance.running = false;
            cancelAnimationFrame(instance.raf);
            window.clearTimeout(instance.timer);
            instance.resizeObserver?.disconnect();
            if (instance.onResize) window.removeEventListener('resize', instance.onResize);
        };
        return instance;
    }

    function renderPipelines(language) {
        for (let index = 0; index < pipelineInstances.length; index += 1) pipelineInstances[index].destroy();
        pipelineInstances.length = 0;
        pipelineObserver?.disconnect();
        document.querySelectorAll('[data-pipeline]').forEach((shell) => {
            pipelineInstances.push(renderShell(shell, language));
        });

        pipelineObserver = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                const instance = pipelineInstances.find((candidate) => candidate.shell.closest('.pipeline-section') === entry.target);
                instance?.setVisible(entry.isIntersecting);
            });
        }, { threshold: 0.18 });
        document.querySelectorAll('.pipeline-section').forEach((section) => pipelineObserver.observe(section));
        if (reducedMotion.matches) {
            pipelineInstances.forEach((instance) => {
                instance.shell.classList.add('is-visible', 'is-animated');
                instance.counterElapsed = 1000;
                instance.shell.querySelectorAll('.stat-number').forEach((counter) => {
                    counter.textContent = `${counter.dataset.statValue || '0'}${counter.dataset.statSuffix || ''}`;
                });
            });
        }
    }

    window.renderPipelineSections = renderPipelines;
})();
