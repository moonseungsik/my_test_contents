// Crater Lab Logic (Matter.js)
(function () {
    const Engine = Matter.Engine,
        Render = Matter.Render,
        Runner = Matter.Runner,
        Bodies = Matter.Bodies,
        Composite = Matter.Composite,
        Events = Matter.Events,
        Mouse = Matter.Mouse,
        MouseConstraint = Matter.MouseConstraint,
        Vector = Matter.Vector;

    let engine, render, runner;
    let isInitialized = false;
    let gravityMode = 'moon'; // 'earth' or 'moon'

    // Persistent Graphics
    let craters = []; // [{x, y, radius, opacity}]

    // settings
    let meteorSize = 30;
    let meteorDensity = 0.001;

    // Minimap
    let minimapCanvas, minimapCtx;
    let minimapLargeCanvas, minimapLargeCtx; // Zoom view

    const CraterGame = {
        init: function () {
            if (isInitialized) return;

            const container = document.getElementById('crater-game-container');
            const canvas = document.getElementById('crater-canvas');

            // Small Minimap
            minimapCanvas = document.getElementById('crater-minimap');
            minimapCtx = minimapCanvas.getContext('2d');
            minimapCtx.fillStyle = '#444';
            minimapCtx.fillRect(0, 0, minimapCanvas.width, minimapCanvas.height);

            // Large Minimap (Zoom)
            minimapLargeCanvas = document.getElementById('crater-minimap-large');
            if (minimapLargeCanvas) {
                minimapLargeCtx = minimapLargeCanvas.getContext('2d');
                minimapLargeCtx.fillStyle = '#444';
                minimapLargeCtx.fillRect(0, 0, minimapLargeCanvas.width, minimapLargeCanvas.height);
            }

            // Create Engine
            engine = Engine.create();
            engine.gravity.y = 0.16; // Moon gravity

            // Create Renderer
            // Start with window size fallback to prevent 0x0 errors
            const width = container.clientWidth || window.innerWidth;
            const height = container.clientHeight || window.innerHeight;

            // Canvas & Engine Setup
            canvas.width = width;
            canvas.height = height;

            // DEBUG: Show canvas bounds
            canvas.style.border = '1px solid #444';

            render = Render.create({
                element: container,
                canvas: canvas,
                engine: engine,
                options: {
                    width: width,
                    height: height,
                    wireframes: false,
                    background: '#0f0f1a', // Solid color to verify paint
                    pixelRatio: 1
                }
            });

            // Create Walls & Ground
            // Make walls thicker to prevent tunnelling
            const ground = Bodies.rectangle(0, 0, 100, 60, {
                isStatic: true,
                render: { fillStyle: '#6d4c41' }, // Brownish Lunar Soil
                label: 'Ground'
            });
            const leftWall = Bodies.rectangle(0, 0, 200, 1000, { isStatic: true, render: { visible: false } });
            const rightWall = Bodies.rectangle(0, 0, 200, 1000, { isStatic: true, render: { visible: false } });

            Composite.add(engine.world, [ground, leftWall, rightWall]);

            // Interact (Dragging)
            const mouse = Mouse.create(render.canvas);
            const mouseConstraint = MouseConstraint.create(engine, {
                mouse: mouse,
                constraint: {
                    stiffness: 0.2,
                    render: { visible: true }
                }
            });
            Composite.add(engine.world, mouseConstraint);
            render.mouse = mouse;

            // Spawn on click (ROBUST CONTAINER EVENT)
            container.addEventListener('mousedown', function (e) {
                // UI Protection
                const target = e.target;
                if (target.closest('.control-panel-right') ||
                    target.closest('.gravity-info-panel') ||
                    target.closest('.minimap-container') ||
                    target.closest('.modal') ||
                    target.tagName === 'BUTTON' ||
                    target.tagName === 'INPUT') {
                    return;
                }

                const rect = canvas.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;

                // Don't spawn if dragging existing
                const bodies = Composite.allBodies(engine.world);
                const query = Matter.Query.point(bodies, { x: x, y: y });
                const clickedMovable = query.find(b => b.label === 'Meteor');

                if (!clickedMovable) {
                    spawnMeteor(x, y);
                }
            });

            // Resize Handler
            const handleResize = () => {
                if (!container || !canvas || !render) return;

                const newWidth = container.clientWidth || window.innerWidth;
                const newHeight = container.clientHeight || window.innerHeight;

                // Update Canvas
                canvas.width = newWidth;
                canvas.height = newHeight;
                render.canvas.width = newWidth;
                render.canvas.height = newHeight;

                // Update Render Options
                render.options.width = newWidth;
                render.options.height = newHeight;
                render.bounds.max.x = newWidth;
                render.bounds.max.y = newHeight;

                // Reposition World Bounds
                // Ground: Center X, Bottom Y
                Matter.Body.setPosition(ground, { x: newWidth / 2, y: newHeight - 30 }); // -30 for half height (60)
                Matter.Body.setVertices(ground, Matter.Bodies.rectangle(newWidth / 2, newHeight - 30, newWidth, 60).vertices);

                // Walls: Center Y, Side X (Thick walls hidden offscreen)
                // Left Wall: x = -100 (half width 200)
                Matter.Body.setPosition(leftWall, { x: -100, y: newHeight / 2 });
                Matter.Body.setVertices(leftWall, Matter.Bodies.rectangle(-100, newHeight / 2, 200, newHeight * 2).vertices);

                // Right Wall: x = width + 100
                Matter.Body.setPosition(rightWall, { x: newWidth + 100, y: newHeight / 2 });
                Matter.Body.setVertices(rightWall, Matter.Bodies.rectangle(newWidth + 100, newHeight / 2, 200, newHeight * 2).vertices);
            };

            window.addEventListener('resize', handleResize);

            // Initial Sizing
            handleResize();

            // Wire up Debug Button
            const btnSpawn = document.getElementById('btn-spawn-debug');
            if (btnSpawn) {
                btnSpawn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    // Safe Zone Spawn
                    const safeX = Math.max(50, Math.min(canvas.width - 50, canvas.width * 0.5));
                    spawnMeteor(safeX, 50);
                });
            }

            // Expose resize for main.js tab switching
            CraterGame.handleResize = handleResize;

            // Collision
            Events.on(engine, 'collisionStart', function (event) {
                const pairs = event.pairs;
                pairs.forEach(pair => {
                    const bodyA = pair.bodyA;
                    const bodyB = pair.bodyB;

                    if ((bodyA.label === 'Meteor' && bodyB.label === 'Ground') ||
                        (bodyB.label === 'Meteor' && bodyA.label === 'Ground')) {

                        const meteor = bodyA.label === 'Meteor' ? bodyA : bodyB;
                        // Approximate contact point
                        const contactPoint = pair.collision.supports[0] || { x: meteor.position.x, y: meteor.position.y + meteor.circleRadius };

                        if (contactPoint && !meteor.hasCratered) {
                            meteor.hasCratered = true;
                            calculateAndCreateCrater(meteor, contactPoint.x, contactPoint.y);
                        }
                    }
                });
            });

            // Custom Render (Craters + HUD)
            Events.on(render, 'afterRender', function () {
                const ctx = render.context;

                // 1. Draw Craters (Background Layer)
                craters.forEach(c => {
                    ctx.save();
                    ctx.translate(c.x, c.y);

                    // Crater Lip
                    ctx.beginPath();
                    ctx.ellipse(0, 0, c.radius, c.radius * 0.25, 0, 0, 2 * Math.PI);
                    ctx.fillStyle = '#1a1a1a';
                    ctx.fill();
                    ctx.strokeStyle = '#4e342e';
                    ctx.lineWidth = 3;
                    ctx.stroke();

                    // Crater Depth
                    ctx.beginPath();
                    ctx.ellipse(0, 0, c.radius * 0.8, c.radius * 0.2, 0, 0, 2 * Math.PI);
                    ctx.fillStyle = '#000';
                    ctx.fill();

                    ctx.restore();
                });

                // 2. Debug HUD (Draw active meteor count)
                const bodies = Composite.allBodies(engine.world);
                const meteorCount = bodies.filter(b => b.label === 'Meteor').length;

                ctx.font = '16px monospace';
                ctx.fillStyle = '#fff';
                ctx.fillText(`Active Meteors: ${meteorCount}`, 20, 30);

                if (meteorCount > 0) {
                    ctx.fillStyle = '#0f0';
                    ctx.fillText('SIMULATION ACTIVE', 20, 50);
                }
            });

            Render.run(render);
            runner = Runner.create();
            Runner.run(runner, engine);

            isInitialized = true;
            setupUI();
        },

        resume: function () { if (runner) runner.enabled = true; },
        pause: function () { if (runner) runner.enabled = false; }
    };

    function spawnMeteor(x, y) {
        // Clamp spawn position
        const safeX = Math.max(50, Math.min(x, (render.canvas.width || 800) - 50));
        const safeY = Math.max(50, Math.min(y, (render.canvas.height || 600) - 150)); // Higher clamp

        console.log("Spawning Meteor at", safeX, safeY, "Size:", meteorSize);

        const radius = meteorSize;
        const density = meteorDensity;

        // Native Render
        const meteor = Bodies.circle(safeX, safeY, radius, {
            label: 'Meteor',
            restitution: 0.2,
            friction: 0.05,
            density: density,
            render: {
                fillStyle: '#ff9800', // Bright Orange
                strokeStyle: '#ffffff',
                lineWidth: 2,
                opacity: 1
            }
        });

        Composite.add(engine.world, meteor);
    }

    function calculateAndCreateCrater(meteor, x, y) {
        const speedSq = meteor.speed * meteor.speed;
        const mass = meteor.mass;
        const energy = 0.5 * mass * speedSq;

        const k = 4;
        let craterRadius = k * Math.pow(energy, 0.4);
        craterRadius = Math.max(10, Math.min(craterRadius, 150));

        craters.push({
            x: x,
            y: y,
            radius: craterRadius,
            energy: energy
        });

        performImpactEffects(x, y, craterRadius);
        drawMinimap(x, craterRadius);

        setTimeout(() => {
            Composite.remove(engine.world, meteor);
        }, 100);
    }

    function drawMinimap(gameX, radius) {
        // Draw to Small Minimap
        if (minimapCtx) {
            drawToContext(minimapCtx, minimapCanvas, gameX, radius);
        }
        // Draw to Large Minimap
        if (minimapLargeCtx) {
            drawToContext(minimapLargeCtx, minimapLargeCanvas, gameX, radius);
        }
    }

    function drawToContext(ctx, canvas, gameX, radius) {
        const mapW = canvas.width;
        const mapH = canvas.height;
        const gameW = render.canvas.width;

        const mapX = (gameX / gameW) * mapW;
        // Random Y for visuals
        // If we want consistency between small and large, we need to store the Y or seed it?
        // Since it's rapid fire, random is okay for now, but better to be consistent.
        // Let's use a hashed Y based on X or something if we care, but random is fine for "impacts".
        // Actually, if we want them to look identical, large minimap should probably be a clone of small one?
        // But large has more resolution presumably.
        // Let's just randomize. It's a "simulation readout".
        const mapY = Math.random() * mapH;

        const mapRadius = (radius / gameW) * mapW * 2;

        ctx.save();
        ctx.translate(mapX, mapY);

        // 1. Ejecta Rays (The "Splash" - indicates freshness)
        // This opaque layer covers older craters -> Law of Superposition
        const rayCount = 12 + Math.random() * 8;
        ctx.beginPath();
        for (let i = 0; i < rayCount; i++) {
            const angle = (Math.PI * 2 / rayCount) * i;
            const rayLen = mapRadius * (1.5 + Math.random() * 2.0); // Rays extend far

            ctx.moveTo(0, 0);
            const cp1x = Math.cos(angle - 0.1) * (mapRadius * 0.8);
            const cp1y = Math.sin(angle - 0.1) * (mapRadius * 0.8);
            const endX = Math.cos(angle) * rayLen;
            const endY = Math.sin(angle) * rayLen;

            // Draw a jagged ray
            ctx.quadraticCurveTo(cp1x, cp1y, endX, endY);
            ctx.quadraticCurveTo(Math.cos(angle + 0.1) * (mapRadius * 0.8), Math.sin(angle + 0.1) * (mapRadius * 0.8), 0, 0);
        }

        // Ejecta color: Lighter than background (fresh regolith is bright)
        // Fading out at edges
        const grad = ctx.createRadialGradient(0, 0, mapRadius, 0, 0, mapRadius * 3);
        grad.addColorStop(0, 'rgba(200, 200, 200, 0.7)');
        grad.addColorStop(1, 'rgba(200, 200, 200, 0)');
        ctx.fillStyle = grad;
        ctx.fill();

        // 2. Crater Bowl (The Impact Hole)
        // Opaque to cover anything below it
        ctx.beginPath();
        ctx.arc(0, 0, mapRadius * 0.6, 0, Math.PI * 2); // Inner bowl
        ctx.fillStyle = '#111'; // Shadow/Darkness
        ctx.fill();

        // Rim highlight
        ctx.beginPath();
        ctx.arc(0, 0, mapRadius * 0.6, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.restore();
    }

    function performImpactEffects(x, y, size) {
        const particleCount = Math.floor(size / 2);
        confetti({
            particleCount: particleCount,
            spread: 90,
            origin: {
                x: x / render.canvas.width,
                y: y / render.canvas.height
            },
            colors: ['#ffffff', '#aaaaaa', '#555555'],
            gravity: 1,
            scalar: size / 30,
            shapes: ['circle'],
            startVelocity: size / 2
        });

        const GameContainer = document.getElementById('crater-game-container');
        if (size > 50) {
            GameContainer.animate([
                { transform: 'translate(0,0)' },
                { transform: 'translate(-5px, 5px)' },
                { transform: 'translate(5px, -5px)' },
                { transform: 'translate(0,0)' }
            ], { duration: 200 });
        }
    }

    function setupUI() {
        // Gravity Controls
        const btnGravity = document.getElementById('btn-gravity-switch');
        const titleGravity = document.getElementById('gravity-title');
        const descGravity = document.getElementById('gravity-desc');
        const panelGravity = document.querySelector('.gravity-info-panel');

        btnGravity.addEventListener('click', () => {
            if (gravityMode === 'moon') {
                engine.gravity.y = 1;
                gravityMode = 'earth';

                titleGravity.textContent = '🌍 지구 (Earth)';
                descGravity.textContent = '중력가속도: 9.8 m/s² (달의 6배!)';
                panelGravity.style.background = 'rgba(76, 175, 80, 0.8)';

                btnGravity.textContent = '🌑 달로 이동';
                btnGravity.style.background = '#3f51b5';
            } else {
                engine.gravity.y = 0.16;
                gravityMode = 'moon';

                titleGravity.textContent = '🌑 달 (Moon)';
                descGravity.textContent = '중력가속도: 1.6 m/s² (지구의 1/6)';
                panelGravity.style.background = 'rgba(57, 73, 171, 0.8)';

                btnGravity.textContent = '🌍 지구로 이동';
                btnGravity.style.background = '#ff5722';
            }
        });

        const btnReset = document.getElementById('btn-reset-crater');
        btnReset.addEventListener('click', () => {
            craters = [];
            minimapCtx.fillStyle = '#444';
            minimapCtx.fillRect(0, 0, minimapCanvas.width, minimapCanvas.height);
            // Clear large too
            if (minimapLargeCtx) {
                minimapLargeCtx.fillStyle = '#444';
                minimapLargeCtx.fillRect(0, 0, minimapLargeCanvas.width, minimapLargeCanvas.height);
            }

            const bodies = Composite.allBodies(engine.world);
            bodies.forEach(body => {
                if (!body.isStatic && body.label !== 'Ground') {
                    Composite.remove(engine.world, body);
                }
            });
        });

        // Sliders
        const inputSize = document.getElementById('input-size');
        const valSize = document.getElementById('val-size');
        inputSize.addEventListener('input', (e) => {
            const v = parseInt(e.target.value);
            meteorSize = v;
            if (v < 20) valSize.textContent = "작음";
            else if (v < 40) valSize.textContent = "중간";
            else valSize.textContent = "아주 큼!";
        });

        const inputDensity = document.getElementById('input-density');
        const valDensity = document.getElementById('val-density');
        inputDensity.addEventListener('input', (e) => {
            const v = parseInt(e.target.value);
            meteorDensity = 0.001 * v;
            if (v < 4) valDensity.textContent = "가벼움 (돌)";
            else if (v < 7) valDensity.textContent = "보통 (철)";
            else valDensity.textContent = "무거움 (금)";
        });

        // Minimap Modal Logic
        const minimapContainer = document.querySelector('.minimap-container');
        const modal = document.getElementById('minimap-modal');
        const closeBtn = document.getElementById('btn-close-minimap');

        if (minimapContainer && modal && closeBtn) {
            minimapContainer.addEventListener('click', (e) => {
                e.stopPropagation(); // Don't spawn meteor when clicking minimap to open
                modal.classList.remove('hidden');
                // Sync content? It's drawn live, but background might need refresh?
                // Just relying on live updates is fine.
            });

            closeBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                modal.classList.add('hidden');
            });

            // Close when clicking outside content
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    modal.classList.add('hidden');
                }
            });
        }
    }

    window.MoonGame.Crater = CraterGame;

})();
