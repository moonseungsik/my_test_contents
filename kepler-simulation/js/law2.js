(function (global) {
    const { Body, Vector, G, calculateOrbitalElements } = global.KeplerPhysics;
    const { Renderer } = global.KeplerRenderer;

    let renderer;
    let animationId;
    let sun;
    let planets = [];
    let lastTime = 0;

    // Law 2 Specifics
    let selectedPlanetIndex = 0; // Default select first

    let isSweeping = false;
    let sweepDuration = 2.0;
    let sweepTimer = 0;

    // Trace Mode
    let isTracing = false;
    let traceTimer = 0;
    const traceInterval = 0.5;

    // Interaction
    let dragging = null;
    let isPaused = false; // Manual pause state

    const uiEccentricity = document.getElementById('eccentricity2');
    const checkTrace = document.getElementById('check-trace');
    const btnSweep = document.getElementById('btn-sweep');
    const btnReset = document.getElementById('reset2');
    const btnAdd = document.getElementById('add-planet2');
    const planetList = document.getElementById('planet-list');

    // Check for buttons in case they exist (they should now)
    const btnPause = document.getElementById('btn-pause2');
    const btnPlay = document.getElementById('btn-play2');

    function start() {
        if (!renderer) {
            renderer = new Renderer('canvas2');
            setupEvents();
            setupInteraction();
        }
        renderer.resize();
        initSimulation();
        lastTime = performance.now();
        loop();
    }

    function setupEvents() {
        if (uiEccentricity) uiEccentricity.oninput = (e) => {
            initSimulation();
        };
        if (btnReset) btnReset.onclick = initSimulation;
        if (btnSweep) btnSweep.onclick = startSweep;
        if (btnAdd) btnAdd.onclick = () => addPlanet(null);
        if (checkTrace) checkTrace.onchange = (e) => {
            isTracing = e.target.checked;
            if (!isTracing) {
                planets.forEach(p => p.tracePoints = []);
            }
        };

        if (btnPause) btnPause.onclick = () => isPaused = true;
        if (btnPlay) btnPlay.onclick = () => isPaused = false;
    }

    function setupInteraction() {
        const canvas = renderer.canvas;

        canvas.addEventListener('mousemove', (e) => {
            const rect = canvas.getBoundingClientRect();
            const mx = e.clientX - rect.left;
            const my = e.clientY - rect.top;

            // Hover check
            let hover = false;
            for (let p of planets) {
                const s = renderer.toScreen(p.pos.x, p.pos.y);
                const dist = Math.hypot(mx - s.x, my - s.y);
                if (dist < p.radius * 2 + 10) {
                    hover = true;
                    break;
                }
            }
            canvas.style.cursor = hover ? 'grab' : 'default';
            if (dragging) canvas.style.cursor = 'grabbing';

            if (!dragging) return;

            if (dragging.type === 'planet') {
                const worldPos = renderer.fromScreen(mx, my);
                dragging.body.pos.x = worldPos.x;
                dragging.body.pos.y = worldPos.y;

                // Clear history/data on move
                dragging.body.path = [];
                dragging.body.sweeps = [];
                dragging.body.currentSweep = [];
                dragging.body.tracePoints = [];
            }
        });

        canvas.addEventListener('mousedown', (e) => {
            const rect = canvas.getBoundingClientRect();
            const mx = e.clientX - rect.left;
            const my = e.clientY - rect.top;

            // Prioritize Top (last drawn)
            for (let i = planets.length - 1; i >= 0; i--) {
                const p = planets[i];
                const pScreen = renderer.toScreen(p.pos.x, p.pos.y);
                const dist = Math.hypot(mx - pScreen.x, my - pScreen.y);

                if (dist < p.radius * 2 + 10) {
                    dragging = { body: p, type: 'planet' };
                    selectedPlanetIndex = i;
                    renderPlanetList();
                    return;
                }
            }
        });

        window.addEventListener('mouseup', () => {
            dragging = null;
        });
    }

    function stop() {
        cancelAnimationFrame(animationId);
    }

    function initSimulation() {
        sun = new Body(1000, 0, 0, 0, 0, '#fbbf24', true);
        planets = [];
        selectedPlanetIndex = 0;
        isPaused = false; // Reset pause on init

        const e = parseFloat(uiEccentricity ? uiEccentricity.value : 0.5);
        const a = 200;
        addPlanet(a, e);

        if (checkTrace) isTracing = checkTrace.checked;
    }

    function addPlanet(a, e = 0.0) {
        if (!a) a = 150 + Math.random() * 100;
        const theta = Math.random() * Math.PI * 2;

        const r_p = a * (1 - e);
        const v_p = Math.sqrt((G * sun.mass / a) * ((1 + e) / (1 - e))) || Math.sqrt(G * sun.mass / a);

        const colors = ['#f472b6', '#38bdf8', '#a78bfa', '#34d399', '#fcd34d', '#f87171'];
        const color = colors[planets.length % colors.length];

        const p = new Body(1, r_p, 0, 0, v_p, color);

        const rot = planets.length * (Math.PI / 4);
        const px = p.pos.x * Math.cos(rot) - p.pos.y * Math.sin(rot);
        const py = p.pos.x * Math.sin(rot) + p.pos.y * Math.cos(rot);
        const vx = p.vel.x * Math.cos(rot) - p.vel.y * Math.sin(rot);
        const vy = p.vel.x * Math.sin(rot) + p.vel.y * Math.cos(rot);

        p.pos.x = px; p.pos.y = py;
        p.vel.x = vx; p.vel.y = vy;

        p.sweeps = [];
        p.currentSweep = [];
        p.tracePoints = [];

        planets.push(p);
        selectedPlanetIndex = planets.length - 1;
    }

    function startSweep() {
        if (isSweeping) return;

        // Only sweep Selected Planet
        const p = planets[selectedPlanetIndex];
        if (!p) return;

        isSweeping = true;
        sweepTimer = 0;

        p.currentSweep = [];
        p.currentSweep.push({ x: p.pos.x, y: p.pos.y });
        p.sweeps.push({ points: p.currentSweep, area: 0, finalized: false, id: p.sweeps.length + 1 });
    }

    function loop(timestamp = 0) {
        if (!lastTime) lastTime = timestamp;
        let dt = 1.0;
        if (isPaused || dragging) dt = 0; // Pause logic 

        lastTime = timestamp;
        updatePhysics(dt);
        draw();
        renderPlanetList();

        animationId = requestAnimationFrame(loop);
    }

    function updatePhysics(dt) {
        if (dt <= 0) return;

        // Trace
        if (isTracing) {
            traceTimer += dt / 60.0;
            if (traceTimer >= traceInterval) {
                traceTimer = 0;
                planets.forEach(p => {
                    p.tracePoints.push({ x: p.pos.x, y: p.pos.y });
                    if (p.tracePoints.length > 50) p.tracePoints.shift();
                });
            }
        }

        // Sweep
        if (isSweeping) {
            sweepTimer += dt / 60.0;
            if (sweepTimer >= sweepDuration) {
                isSweeping = false;
                const p = planets[selectedPlanetIndex];
                if (p && p.sweeps.length > 0) {
                    let area = 0;
                    const sweepPts = p.sweeps[p.sweeps.length - 1].points;
                    for (let i = 0; i < sweepPts.length - 1; i++) {
                        const p1 = sweepPts[i];
                        const p2 = sweepPts[i + 1];
                        const cross = Math.abs(p1.x * p2.y - p1.y * p2.x);
                        area += 0.5 * cross;
                    }
                    p.sweeps[p.sweeps.length - 1].area = area;
                    p.sweeps[p.sweeps.length - 1].finalized = true;
                }
            }
        }

        planets.forEach((p, idx) => {
            const dir = sun.pos.sub(p.pos);
            const dist = dir.mag();
            const forceMag = (G * sun.mass * p.mass) / (dist * dist);
            const force = dir.normalize().mult(forceMag);
            p.applyForce(force);
            p.update(dt);

            if (isSweeping && idx === selectedPlanetIndex) {
                const current = p.sweeps[p.sweeps.length - 1];
                if (current && !current.finalized) {
                    current.points.push({ x: p.pos.x, y: p.pos.y });
                }
            }
        });
    }

    function renderPlanetList() {
        if (!planetList) return;
        planetList.innerHTML = '';

        planets.forEach((p, idx) => {
            const speed = p.vel.mag().toFixed(1);
            const isSelected = (idx === selectedPlanetIndex);

            const div = document.createElement('div');
            div.className = `planet-item ${isSelected ? 'selected' : ''}`;
            div.onclick = () => {
                selectedPlanetIndex = idx;
            };

            let historyHTML = '';
            if (p.sweeps.length > 0) {
                historyHTML = '<div class="sweep-history">';
                p.sweeps.forEach((sw) => {
                    if (sw.finalized) {
                        historyHTML += `
                           <div class="sweep-row">
                               <span>#${sw.id}</span>
                               <span class="val">${sw.area.toFixed(0)}</span>
                           </div>
                        `;
                    }
                });
                historyHTML += '</div>';
            }

            div.innerHTML = `
                <div class="planet-header">
                    <span class="dot" style="background-color: ${p.color};"></span>
                    <span>행성 ${idx + 1}</span>
                    <span style="margin-left:auto; color: #94a3b8; font-size:0.8rem;">
                       Speed: <b style="color:#fff">${speed}</b>
                    </span>
                </div>
                ${historyHTML}
            `;

            planetList.appendChild(div);
        });
    }

    function draw() {
        renderer.clear();
        renderer.drawStar(sun.pos.x, sun.pos.y, sun.radius, sun.color);

        planets.forEach((p, idx) => {
            // Selected Halo
            if (idx === selectedPlanetIndex) {
                const s = renderer.toScreen(p.pos.x, p.pos.y);
                renderer.ctx.save();
                renderer.ctx.beginPath();
                renderer.ctx.arc(s.x, s.y, p.radius + 8, 0, Math.PI * 2);
                renderer.ctx.strokeStyle = '#fff';
                renderer.ctx.lineWidth = 1;
                renderer.ctx.setLineDash([2, 4]);
                renderer.ctx.stroke();
                renderer.ctx.restore();
            }

            // Sweeps
            if (p.sweeps) {
                p.sweeps.forEach(sweep => {
                    const alpha = sweep.finalized ? 0.3 : 0.5;
                    drawSector(sweep.points, p.color, alpha);
                });
            }

            // Trace
            if (p.tracePoints) {
                const ctx = renderer.ctx;
                ctx.fillStyle = p.color;
                ctx.globalAlpha = 0.5;
                for (let pt of p.tracePoints) {
                    const s = renderer.toScreen(pt.x, pt.y);
                    ctx.beginPath();
                    ctx.arc(s.x, s.y, 2, 0, Math.PI * 2);
                    ctx.fill();
                }
                ctx.globalAlpha = 1.0;
            }

            renderer.drawBody(p);
        });
    }

    function drawSector(points, colorHex, alpha) {
        if (!points || points.length < 2) return;
        const ctx = renderer.ctx;
        const s0 = renderer.toScreen(0, 0);

        ctx.beginPath();
        ctx.moveTo(s0.x, s0.y);
        for (let pt of points) {
            const s = renderer.toScreen(pt.x, pt.y);
            ctx.lineTo(s.x, s.y);
        }
        ctx.lineTo(s0.x, s0.y);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = colorHex;
        ctx.fill();
        ctx.globalAlpha = 1.0;
        ctx.strokeStyle = 'rgba(255,255,255,0.2)';
        ctx.stroke();
    }

    global.KeplerLaw2 = { start, stop };

})(window);
