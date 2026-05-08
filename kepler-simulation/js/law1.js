(function (global) {
    const { Body, Vector, G, calculateOrbitalElements } = global.KeplerPhysics;
    const { Renderer } = global.KeplerRenderer;

    let renderer;
    let animationId;
    let sun;
    let planet;
    let lastTime = 0;
    let simulationSpeed = 1;
    let isPaused = false;

    // Interaction State
    let dragging = null; // 'planet' or 'velocity'
    let dragOffset = { x: 0, y: 0 };
    let velocityHandlePos = { x: 0, y: 0 };

    const uiEccentricity = document.getElementById('val-eccentricity');
    const uiSemiMajor = document.getElementById('val-semimajor');
    const speedControl = document.getElementById('speed1');
    const massControl = document.getElementById('mass1');
    const resetButton = document.getElementById('reset1');

    // New Controls
    const btnPause = document.getElementById('btn-pause1');
    const btnPlay = document.getElementById('btn-play1');
    const inputE = document.getElementById('input-e1');
    const inputA = document.getElementById('input-a1');
    const btnSet = document.getElementById('btn-set1');

    function start() {
        if (!renderer) {
            renderer = new Renderer('canvas1');
            setupInteraction();
        }
        renderer.resize();

        initSimulation();

        lastTime = performance.now();
        loop();

        setupEvents();
    }

    function setupEvents() {
        if (speedControl) speedControl.oninput = (e) => simulationSpeed = parseFloat(e.target.value);
        if (massControl) massControl.oninput = (e) => {
            sun.mass = parseFloat(e.target.value);
            // Re-calc orbit to maintain 'a' or just let it collapse?
            // Let's just update physics
        };
        if (resetButton) resetButton.onclick = initSimulation;

        if (btnPause) btnPause.onclick = () => isPaused = true;
        if (btnPlay) btnPlay.onclick = () => isPaused = false;

        if (btnSet) btnSet.onclick = applyOrbitSettings;
    }

    function applyOrbitSettings() {
        const e = parseFloat(inputE.value);
        const a = parseFloat(inputA.value);

        if (isNaN(e) || isNaN(a)) return alert("값을 올바르게 입력해주세요.");
        if (e < 0 || e >= 1) return alert("이심률은 0 이상 1 미만이어야 합니다.");
        if (a < 50 || a > 400) return alert("긴반지름은 50~400 사이가 적당합니다.");

        // Calculate new position and velocity for Perihelion
        // r_p = a(1-e)
        // v_p = sqrt( GM/a * (1+e)/(1-e) )
        const r_p = a * (1 - e);
        const v_p = Math.sqrt((G * sun.mass / a) * ((1 + e) / (1 - e)));

        planet.pos.x = r_p;
        planet.pos.y = 0;
        planet.vel.x = 0;
        planet.vel.y = v_p;
        planet.path = [];

        isPaused = false;
    }

    function stop() {
        cancelAnimationFrame(animationId);
    }

    function setupInteraction() {
        const canvas = renderer.canvas;

        canvas.addEventListener('mousedown', (e) => {
            const rect = canvas.getBoundingClientRect();
            const mx = e.clientX - rect.left;
            const my = e.clientY - rect.top;

            // Checks for Velocity Handle Hit
            const vDist = Math.hypot(mx - velocityHandlePos.headX, my - velocityHandlePos.headY);
            if (vDist < 10) {
                dragging = 'velocity';
                dragOffset = { x: 0, y: 0 };
                isPaused = true;
                return;
            }

            // Check for Planet Hit
            const pScreen = renderer.toScreen(planet.pos.x, planet.pos.y);
            const pDist = Math.hypot(mx - pScreen.x, my - pScreen.y);
            if (pDist < planet.radius * 2 + 10) { // Increased hit area
                dragging = 'planet';
                isPaused = true;
                return;
            }
        });

        window.addEventListener('mousemove', (e) => {
            if (!dragging) return;
            const rect = canvas.getBoundingClientRect();
            const mx = e.clientX - rect.left;
            const my = e.clientY - rect.top;

            if (dragging === 'planet') {
                const worldPos = renderer.fromScreen(mx, my);
                planet.pos.x = worldPos.x;
                planet.pos.y = worldPos.y;
                planet.path = [];
            } else if (dragging === 'velocity') {
                const pScreen = renderer.toScreen(planet.pos.x, planet.pos.y);
                const dx = mx - pScreen.x;
                const dy = my - pScreen.y;
                planet.vel.x = dx / 20;
                planet.vel.y = dy / 20;
                planet.path = [];
            }
        });

        window.addEventListener('mouseup', () => {
            if (dragging) {
                dragging = null;
                // isPaused = false; // Keep paused if user pressed pause? No, auto-resume is usually friendlier for "slingshot" feel
                isPaused = false; // Resume
                planet.path = [];
                lastTime = performance.now();
            }
        });
    }

    function initSimulation() {
        sun = new Body(1000, 0, 0, 0, 0, '#fbbf24', true);

        const r = 200;
        const vCirc = Math.sqrt(G * sun.mass / r);
        planet = new Body(1, r, 0, 0, vCirc * 1.25, '#f472b6');
        isPaused = false;

        // Init Inputs
        if (massControl) massControl.value = 1000;
    }

    function loop(timestamp = 0) {
        if (!lastTime) lastTime = timestamp;
        let dt = (timestamp - lastTime) / 16.0 * simulationSpeed;
        lastTime = timestamp;

        if (isPaused) dt = 0;
        if (dragging) dt = 0;

        updatePhysics(dt);
        draw();

        animationId = requestAnimationFrame(loop);
    }

    function updatePhysics(dt) {
        if (dt > 0) {
            const dir = sun.pos.sub(planet.pos);
            const dist = dir.mag();
            if (dist < sun.radius + planet.radius) {
                // Crash
            }
            const forceMag = (G * sun.mass * planet.mass) / (dist * dist);
            const force = dir.normalize().mult(forceMag);

            planet.applyForce(force);
            planet.update(dt);
        }

        const stats = calculateOrbitalElements(planet.pos, planet.vel, sun.mass);
        if (uiEccentricity) uiEccentricity.textContent = stats.e.toFixed(3);
        if (uiSemiMajor) uiSemiMajor.textContent = Math.abs(stats.a).toFixed(0);
    }

    function draw() {
        renderer.clear();

        renderer.drawStar(sun.pos.x, sun.pos.y, sun.radius, sun.color);
        renderer.drawBody(planet);

        const stats = calculateOrbitalElements(planet.pos, planet.vel, sun.mass);

        if (stats.e < 0.99 && stats.e >= 0) {
            const focusDistance = 2 * stats.a * stats.e;
            const eDir = stats.eVec.normalize();
            const emptyFocusPos = eDir.mult(-focusDistance);
            renderer.drawFocus(emptyFocusPos.x, emptyFocusPos.y);
        }

        velocityHandlePos = renderer.drawVector(planet.pos, planet.vel, '#38bdf8', 'Velocity');

        if (dragging === 'planet') {
            const s = renderer.toScreen(planet.pos.x, planet.pos.y);
            renderer.ctx.fillStyle = '#fff';
            renderer.ctx.fillText("Release to Launch", s.x + 15, s.y - 15);
        }
    }

    global.KeplerLaw1 = { start, stop };

})(window);
