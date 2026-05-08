(function (global) {
    const { Body, Vector, G, calculateOrbitalElements } = global.KeplerPhysics;
    const { Renderer } = global.KeplerRenderer;

    let renderer;
    let graphCtx;
    let animationId;
    let sun;
    let planets = [];
    let lastTime = 0;

    // UI
    const inputRadius = document.getElementById('input-radius');
    const btnAddCustom = document.getElementById('add-custom');
    const btnAddSolar = document.getElementById('add-solar-system');
    const btnReset = document.getElementById('reset3');
    const checkLog = document.getElementById('check-log');
    const tableBody = document.querySelector('#data3 tbody');

    let isLogGraph = false;

    function start() {
        if (!renderer) {
            renderer = new Renderer('canvas3');
            setupEvents();
        }
        renderer.resize();

        // Setup Graph Canvas
        const graphCanvas = document.getElementById('graph3');
        const graphContainer = graphCanvas.parentElement;
        graphCanvas.width = graphContainer.offsetWidth * window.devicePixelRatio;
        graphCanvas.height = graphContainer.offsetHeight * window.devicePixelRatio;
        graphCtx = graphCanvas.getContext('2d');
        graphCtx.scale(window.devicePixelRatio, window.devicePixelRatio);

        initSimulation();
        lastTime = performance.now();
        loop();
    }

    function setupEvents() {
        if (btnAddCustom) btnAddCustom.onclick = () => {
            const r = parseFloat(inputRadius.value);
            if (r >= 50 && r <= 400) addPlanet(r, '#ffffff', 'Custom');
            else alert("거리는 50에서 400 사이로 입력해주세요.");
        };

        if (btnAddSolar) btnAddSolar.onclick = loadSolarSystem;
        if (btnReset) btnReset.onclick = initSimulation;

        if (checkLog) checkLog.onchange = (e) => {
            isLogGraph = e.target.checked;
        };
    }

    function stop() {
        cancelAnimationFrame(animationId);
    }

    function initSimulation() {
        sun = new Body(1000, 0, 0, 0, 0, '#fbbf24', true);
        planets = [];
        addPlanet(150, '#f472b6', 'Planet 1');
    }

    function loadSolarSystem() {
        planets = [];
        const solarData = [
            { name: "수성", a: 0.39, color: "#a1a1aa" },
            { name: "금성", a: 0.72, color: "#fcd34d" },
            { name: "지구", a: 1.00, color: "#38bdf8" },
            { name: "화성", a: 1.52, color: "#f87171" },
            { name: "목성", a: 2.20, color: "#eab308" }
        ];

        // Scale so Earth is at 150px
        const scale = 150;

        solarData.forEach(p => {
            addPlanet(p.a * scale, p.color, p.name);
        });
    }

    function addPlanet(radius, colorCode = null, name = "Planet") {
        const vCirc = Math.sqrt(G * sun.mass / radius);

        if (!colorCode) {
            const colors = ['#f472b6', '#38bdf8', '#a78bfa', '#34d399', '#f87171'];
            colorCode = colors[planets.length % colors.length];
        }

        const p = new Body(1, radius, 0, 0, vCirc, colorCode);
        p.name = name;
        planets.push(p);
    }

    function loop(timestamp = 0) {
        if (!lastTime) lastTime = timestamp;
        const dt = 1.0;
        updatePhysics(dt);
        draw();
        drawGraph();
        updateTable();

        animationId = requestAnimationFrame(loop);
    }

    function updatePhysics(dt) {
        for (let p of planets) {
            const dir = sun.pos.sub(p.pos);
            const dist = dir.mag();
            const forceMag = (G * sun.mass * p.mass) / (dist * dist);
            const force = dir.normalize().mult(forceMag);
            p.applyForce(force);
            p.update(dt);
        }
    }

    function draw() {
        renderer.clear();
        renderer.drawStar(sun.pos.x, sun.pos.y, sun.radius, sun.color);
        for (let p of planets) {
            renderer.drawBody(p);
        }
    }

    function drawGraph() {
        const w = graphCtx.canvas.width / window.devicePixelRatio;
        const h = graphCtx.canvas.height / window.devicePixelRatio;

        // Background - Change color slightly if Log mode to give feedback
        graphCtx.fillStyle = isLogGraph ? '#1e293b' : '#0f121d';
        graphCtx.fillRect(0, 0, w, h);

        // Axes Draw
        graphCtx.strokeStyle = '#475569';
        graphCtx.lineWidth = 2;
        graphCtx.beginPath();
        graphCtx.moveTo(40, h - 30);
        graphCtx.lineTo(w - 20, h - 30); // X
        graphCtx.moveTo(40, h - 30);
        graphCtx.lineTo(40, 20); // Y
        graphCtx.stroke();

        graphCtx.font = '14px "Outfit", sans-serif';
        graphCtx.fillStyle = '#cbd5e1';

        if (!isLogGraph) {
            // Normal T^2 vs a^3
            graphCtx.fillText("a³ (장반경³)", w - 80, h - 10);
            graphCtx.fillText("T² (주기²)", 10, 15);

            graphCtx.fillStyle = '#64748b';
            graphCtx.font = '12px sans-serif';
            graphCtx.fillText("일반 그래프", w - 70, 20);

            const maxA3 = Math.pow(400, 3);
            const maxT2 = (4 * Math.PI * Math.PI * maxA3) / (G * sun.mass);

            for (let p of planets) {
                const stats = calculateOrbitalElements(p.pos, p.vel, sun.mass);
                const a3 = Math.pow(stats.a, 3);
                const t2 = Math.pow(stats.period, 2);

                const x = 40 + (a3 / maxA3) * (w - 60);
                const y = (h - 30) - (t2 / maxT2) * (h - 50);

                drawPoint(x, y, p.color);
            }
        } else {
            // Log-Log Graph
            graphCtx.fillStyle = '#38bdf8'; // Accent color for text
            graphCtx.fillText("Log(a) [거리]", w - 100, h - 10);
            graphCtx.fillText("Log(T) [주기]", 10, 15);

            graphCtx.fillStyle = '#94a3b8';
            graphCtx.font = '12px sans-serif';
            graphCtx.fillText("로그 그래프 (Log-Log Plot)", w - 150, 20);

            // Draw visual slope guide
            // Slope = 1.5. Rise 3, Run 2.
            // Let's take two arbitrary points on the line.
            const x1 = w / 2;
            const y1 = h / 2;
            const run = 40;
            const rise = run * 1.5;

            graphCtx.strokeStyle = 'rgba(255,255,255,0.2)';
            graphCtx.setLineDash([4, 4]);
            graphCtx.beginPath();
            graphCtx.moveTo(40, h - 30);
            graphCtx.lineTo(w - 20, 20); // Approx diagonal
            graphCtx.stroke();
            graphCtx.setLineDash([]);

            // Draw Triangle
            graphCtx.strokeStyle = '#38bdf8';
            graphCtx.beginPath();
            graphCtx.moveTo(x1, y1);
            graphCtx.lineTo(x1 + run, y1); // Run
            graphCtx.lineTo(x1 + run, y1 - rise); // Rise (Y is up, canvas is down, so minus)
            graphCtx.lineTo(x1, y1); // Close
            graphCtx.stroke();

            graphCtx.fillStyle = '#38bdf8';
            graphCtx.fillText("1.5", x1 + run + 5, y1 - rise / 2);
            graphCtx.fillText("1", x1 + run / 2 - 5, y1 + 15);

            // Domain: a from 50 to 500
            const minLogA = Math.log10(50);
            const maxLogA = Math.log10(500);

            const minLogT = Math.log10(Math.sqrt(4 * Math.PI * Math.PI * Math.pow(50, 3) / (G * sun.mass)));
            const maxLogT = Math.log10(Math.sqrt(4 * Math.PI * Math.PI * Math.pow(500, 3) / (G * sun.mass)));

            for (let p of planets) {
                const stats = calculateOrbitalElements(p.pos, p.vel, sun.mass);
                const logA = Math.log10(stats.a);
                const logT = Math.log10(stats.period);

                const x = 40 + ((logA - minLogA) / (maxLogA - minLogA)) * (w - 60);
                const y = (h - 30) - ((logT - minLogT) / (maxLogT - minLogT)) * (h - 50);

                drawPoint(x, y, p.color);
            }
        }
    }

    function drawPoint(x, y, color) {
        graphCtx.beginPath();
        graphCtx.fillStyle = color;
        graphCtx.arc(x, y, 6, 0, Math.PI * 2);
        graphCtx.fill();
        graphCtx.strokeStyle = '#fff';
        graphCtx.lineWidth = 2;
        graphCtx.stroke();
    }

    function updateTable() {
        tableBody.innerHTML = '';
        planets.forEach((p, index) => {
            const stats = calculateOrbitalElements(p.pos, p.vel, sun.mass);
            const a = stats.a;
            const T = stats.period;
            const ratio = (T * T) / (a * a * a);

            const row = document.createElement('tr');
            row.innerHTML = `
                <td><span class="dot" style="background-color:${p.color}"></span> ${p.name || 'Planet'}</td>
                <td>${T.toFixed(1)}</td>
                <td>${a.toFixed(1)}</td>
                <td>${(ratio * 1000000).toFixed(2)} e-6</td>
             `;
            tableBody.appendChild(row);
        });
    }

    global.KeplerLaw3 = { start, stop };

})(window);
