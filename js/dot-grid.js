(() => {
    const DOT_GRID_CONFIG = {
        spacing: 32,
        mobileSpacing: 40,
        dotSize: 2.4,
        baseOpacity: 0.17,
        pointerRadius: 150,
        pointerScale: 2.5,
        pointerEase: 0.14,
        touchFadeMs: 600,
        scrollEase: 0.9,
        scrollWaveSpeed: 0.0012,
        rippleDuration: 1150,
        rippleSpeed: 0.42,
        shimmerSpeed: 0.0006,
        colors: {
            dot: '#8b97a3',
            accent: '#22c58b'
        }
    };

    const canvas = document.getElementById('dot-grid');
    if (!canvas) return;

    const context = canvas.getContext('2d', { alpha: true });
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const pointer = { x: -1000, y: -1000, strength: 0, targetStrength: 0 };
    const scroll = { lastY: window.scrollY, lastTime: performance.now(), velocity: 0 };
    const ripples = new Array(6);
    for (let index = 0; index < ripples.length; index += 1) {
        ripples[index] = { x: 0, y: 0, started: -Infinity };
    }

    let width = 0;
    let height = 0;
    let pixelRatio = 1;
    let spacing = DOT_GRID_CONFIG.spacing;
    let columns = 0;
    let rows = 0;
    let dotCount = 0;
    let dotX = new Float32Array(0);
    let dotY = new Float32Array(0);
    let frameId = 0;
    let lastFrame = 0;
    let isHidden = document.hidden;

    const dotColor = hexToRgb(DOT_GRID_CONFIG.colors.dot);
    const accentColor = hexToRgb(DOT_GRID_CONFIG.colors.accent);

    function hexToRgb(hex) {
        const value = hex.replace('#', '');
        return {
            r: parseInt(value.slice(0, 2), 16),
            g: parseInt(value.slice(2, 4), 16),
            b: parseInt(value.slice(4, 6), 16)
        };
    }

    function resize() {
        spacing = window.innerWidth < 600 ? DOT_GRID_CONFIG.mobileSpacing : DOT_GRID_CONFIG.spacing;
        pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = Math.floor(width * pixelRatio);
        canvas.height = Math.floor(height * pixelRatio);
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;
        columns = Math.ceil(width / spacing) + 1;
        rows = Math.ceil(height / spacing) + 1;
        dotCount = columns * rows;
        dotX = new Float32Array(dotCount);
        dotY = new Float32Array(dotCount);

        let index = 0;
        for (let row = 0; row < rows; row += 1) {
            for (let column = 0; column < columns; column += 1) {
                dotX[index] = column * spacing;
                dotY[index] = row * spacing;
                index += 1;
            }
        }
        draw(performance.now());
    }

    function setPointer(x, y) {
        pointer.x = x;
        pointer.y = y;
        pointer.targetStrength = 1;
    }

    function releasePointer() {
        pointer.targetStrength = 0;
    }

    function addRipple(x, y) {
        let ripple = ripples[0];
        for (let index = 1; index < ripples.length; index += 1) {
            if (ripples[index].started < ripple.started) ripple = ripples[index];
        }
        ripple.x = x;
        ripple.y = y;
        ripple.started = performance.now();
    }

    function draw(timestamp) {
        if (isHidden) return;
        if (!lastFrame) lastFrame = timestamp;
        const elapsed = Math.min(timestamp - lastFrame, 50);
        lastFrame = timestamp;
        const deltaSeconds = elapsed / 1000;
        pointer.strength += (pointer.targetStrength - pointer.strength) * DOT_GRID_CONFIG.pointerEase;
        scroll.velocity *= Math.pow(DOT_GRID_CONFIG.scrollEase, deltaSeconds * 60);

        context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
        context.clearRect(0, 0, width, height);

        const radius = DOT_GRID_CONFIG.pointerRadius;
        const radiusSquared = radius * radius;
        const minColumn = Math.max(0, Math.floor((pointer.x - radius) / spacing));
        const maxColumn = Math.min(columns - 1, Math.ceil((pointer.x + radius) / spacing));
        const minRow = Math.max(0, Math.floor((pointer.y - radius) / spacing));
        const maxRow = Math.min(rows - 1, Math.ceil((pointer.y + radius) / spacing));
        const rippleNow = timestamp;

        context.fillStyle = `rgb(${dotColor.r}, ${dotColor.g}, ${dotColor.b})`;
        for (let row = 0; row < rows; row += 1) {
            const rowInPointerRange = row >= minRow && row <= maxRow;
            for (let column = 0; column < columns; column += 1) {
                const index = row * columns + column;
                const x = dotX[index];
                const y = dotY[index];
                let scale = 1;
                let opacity = DOT_GRID_CONFIG.baseOpacity;

                if (!reducedMotion.matches) {
                    const wave = Math.sin((x + y) * 0.012 + timestamp * DOT_GRID_CONFIG.scrollWaveSpeed) * Math.min(scroll.velocity * 0.018, 0.11);
                    opacity += wave;

                    if (pointer.strength > 0 && rowInPointerRange && column >= minColumn && column <= maxColumn) {
                        const dx = x - pointer.x;
                        const dy = y - pointer.y;
                        const distanceSquared = dx * dx + dy * dy;
                        if (distanceSquared < radiusSquared) {
                            const falloff = 1 - Math.sqrt(distanceSquared) / radius;
                            const influence = falloff * falloff * pointer.strength;
                            scale += influence * (DOT_GRID_CONFIG.pointerScale - 1);
                            opacity += influence * 0.55;
                            const red = Math.round(dotColor.r + (accentColor.r - dotColor.r) * influence);
                            const green = Math.round(dotColor.g + (accentColor.g - dotColor.g) * influence);
                            const blue = Math.round(dotColor.b + (accentColor.b - dotColor.b) * influence);
                            context.fillStyle = `rgb(${red}, ${green}, ${blue})`;
                        }
                    }

                    for (let rippleIndex = 0; rippleIndex < ripples.length; rippleIndex += 1) {
                        const ripple = ripples[rippleIndex];
                        const rippleAge = rippleNow - ripple.started;
                        if (rippleAge < 0 || rippleAge > DOT_GRID_CONFIG.rippleDuration) continue;
                        const rippleRadius = rippleAge * DOT_GRID_CONFIG.rippleSpeed;
                        const distance = Math.hypot(x - ripple.x, y - ripple.y);
                        const difference = Math.abs(distance - rippleRadius);
                        if (difference < 30) {
                            const rippleInfluence = (1 - difference / 30) * (1 - rippleAge / DOT_GRID_CONFIG.rippleDuration);
                            scale += rippleInfluence * 1.4;
                            opacity += rippleInfluence * 0.55;
                            context.fillStyle = `rgb(${accentColor.r}, ${accentColor.g}, ${accentColor.b})`;
                        }
                    }
                }

                const shimmer = reducedMotion.matches ? 0 : Math.sin((index * 0.31) + timestamp * DOT_GRID_CONFIG.shimmerSpeed) * 0.018;
                const size = DOT_GRID_CONFIG.dotSize * scale;
                const alpha = Math.max(0.04, Math.min(0.95, opacity + shimmer));
                context.globalAlpha = alpha;
                context.fillRect(x - size / 2, y - size / 2, size, size);
                context.fillStyle = `rgb(${dotColor.r}, ${dotColor.g}, ${dotColor.b})`;
            }
        }
        context.globalAlpha = 1;
    }

    function schedule() {
        if (!isHidden && !reducedMotion.matches) {
            frameId = requestAnimationFrame((timestamp) => {
                draw(timestamp);
                schedule();
            });
        }
    }

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', (event) => setPointer(event.clientX, event.clientY), { passive: true });
    window.addEventListener('pointerleave', releasePointer, { passive: true });
    window.addEventListener('pointerdown', (event) => addRipple(event.clientX, event.clientY), { passive: true });
    window.addEventListener('touchstart', (event) => {
        const touch = event.touches[0];
        if (touch) setPointer(touch.clientX, touch.clientY);
    }, { passive: true });
    window.addEventListener('touchmove', (event) => {
        const touch = event.touches[0];
        if (touch) setPointer(touch.clientX, touch.clientY);
    }, { passive: true });
    window.addEventListener('touchend', releasePointer, { passive: true });
    window.addEventListener('scroll', () => {
        const now = performance.now();
        const delta = Math.abs(window.scrollY - scroll.lastY);
        scroll.velocity = Math.min(1, delta / Math.max(1, now - scroll.lastTime));
        scroll.lastY = window.scrollY;
        scroll.lastTime = now;
    }, { passive: true });
    document.addEventListener('visibilitychange', () => {
        isHidden = document.hidden;
        if (isHidden) cancelAnimationFrame(frameId);
        else {
            lastFrame = performance.now();
            draw(lastFrame);
            schedule();
        }
    });
    reducedMotion.addEventListener?.('change', () => {
        cancelAnimationFrame(frameId);
        draw(performance.now());
        if (!reducedMotion.matches) schedule();
    });

    resize();
    if (!reducedMotion.matches) schedule();
})();
