class CanvasManager {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.entities = [];
        this.gridSize = 40;
        this.width = 0;
        this.height = 0;
        this.mode = 'explore'; // explore, addition, scalar, compare, game, advanced

        // State
        this.isDragging = false;
        this.dragStartType = null; // 'body' or 'head'
        this.selectedEntity = null;
        this.hoverEntity = null;
        this.showComponents = true;
        this.showGrid = true;

        // Scenario Data
        this.scalarData = null; // {a, b, result, op}
        this.riverData = null; // {boatSpeed, riverSpeed, direction}
        this.pathPoints = []; // for dist vs disp
        this.gameTarget = null; // Vector
        this.advData = null; // {angle}

        // Event Listeners
        this.canvas.addEventListener('mousedown', (e) => this.handleStart(e));
        this.canvas.addEventListener('mousemove', (e) => this.handleMove(e));
        this.canvas.addEventListener('mouseup', () => this.handleEnd());
        this.canvas.addEventListener('touchstart', (e) => this.handleStart(e.touches[0]));
        this.canvas.addEventListener('touchmove', (e) => this.handleMove(e.touches[0]));
        this.canvas.addEventListener('touchend', () => this.handleEnd());

        window.addEventListener('resize', () => this.resize());
        this.resize();

        this.animate();
    }

    resize() {
        this.canvas.width = this.canvas.parentElement.clientWidth;
        this.canvas.height = this.canvas.parentElement.clientHeight;
        this.width = this.canvas.width;
        this.height = this.canvas.height;
    }

    clear() {
        this.entities = [];
        this.scalarData = null;
        this.riverData = null;
        this.pathPoints = [];
        this.gameTarget = null;
        this.advData = null;
        this.selectedEntity = null;
    }

    // Coordinate Transforms
    screenToGrid(x, y) {
        const cx = this.width / 2;
        const cy = this.height / 2;
        return new Vector((x - cx) / this.gridSize, (cy - y) / this.gridSize);
    }

    gridToScreen(vec) {
        const cx = this.width / 2;
        const cy = this.height / 2;
        return {
            x: cx + vec.x * this.gridSize,
            y: cy - vec.y * this.gridSize
        };
    }

    getMousePos(e) {
        const rect = this.canvas.getBoundingClientRect();
        return {
            x: e.clientX - rect.left,
            y: e.clientY - rect.top
        };
    }

    // Interaction Handlers
    handleStart(e) {
        const pos = this.getMousePos(e);

        if (this.mode === 'compare-dist') {
            this.pathPoints = [pos];
            this.isDrawingPath = true;
            return;
        }

        const gridPos = this.screenToGrid(pos.x, pos.y);

        // Dot Product Mode: Special Handling
        // User can only drag the HEAD of the force vector. Start is pinned.
        if (this.mode === 'dot-product') {
            if (this.entities.length > 0) {
                const ent = this.entities[0];
                const endScreen = this.gridToScreen(ent.end);
                // Increased hit radius for better usability
                if (Math.hypot(endScreen.x - pos.x, endScreen.y - pos.y) < 30) {
                    this.isDragging = true;
                    this.dragStartType = 'head';
                    this.selectedEntity = ent;
                    return;
                }
            }
            return; // Ignore other clicks in this mode
        }

        // Generic Mode Handling
        // Click on head (resize/rotate) or body (move)?
        let clickedEnt = null;
        let type = null;

        // Check heads first (higher priority)
        for (let ent of this.entities) {
            const endScreen = this.gridToScreen(ent.end);
            const dEnd = Math.hypot(endScreen.x - pos.x, endScreen.y - pos.y);
            if (dEnd < 15) {
                clickedEnt = ent;
                type = 'head';
                break;
            }
        }

        if (!clickedEnt) {
            // Check bodies (line distance)
            for (let ent of this.entities) {
                const startScreen = this.gridToScreen(ent.start);
                const endScreen = this.gridToScreen(ent.end);

                // Simple point-to-line segment distance
                const A = pos.x - startScreen.x;
                const B = pos.y - startScreen.y;
                const C = endScreen.x - startScreen.x;
                const D = endScreen.y - startScreen.y;

                const dot = A * C + B * D;
                const lenSq = C * C + D * D;
                let param = -1;
                if (lenSq !== 0) param = dot / lenSq;

                let xx, yy;

                if (param < 0) {
                    xx = startScreen.x;
                    yy = startScreen.y;
                } else if (param > 1) {
                    xx = endScreen.x;
                    yy = endScreen.y;
                } else {
                    xx = startScreen.x + param * C;
                    yy = startScreen.y + param * D;
                }

                const dLine = Math.hypot(pos.x - xx, pos.y - yy);
                if (dLine < 10) {
                    clickedEnt = ent;
                    type = 'body';
                    break;
                }
            }
        }

        // Create new vector if empty click in explore mode or addition
        // BUT NOT in game mode (fixed vectors usually) or other constrained modes
        if (!clickedEnt && (this.mode === 'explore' || this.mode === 'addition')) {
            clickedEnt = this.addVector(Math.round(gridPos.x), Math.round(gridPos.y), 2, 2, '#0984e3');
            type = 'head'; // Start dragging head immediately
        }

        if (clickedEnt) {
            this.isDragging = true;
            this.dragStartType = type;
            this.selectedEntity = clickedEnt;
            if (window.onVectorSelect) window.onVectorSelect(clickedEnt);
        } else {
            this.selectedEntity = null;
            if (window.onVectorSelect) window.onVectorSelect(null);
        }
    }

    handleMove(e) {
        const pos = this.getMousePos(e);

        if (this.mode === 'compare-dist' && this.isDrawingPath) {
            this.pathPoints.push(pos);
            return;
        }

        if (!this.isDragging || !this.selectedEntity) return;

        let gridPos = this.screenToGrid(pos.x, pos.y);

        // Snap to grid (Optional, maybe disable for smooth experiments)
        // Let's keep strict snap for learning modes, loose for experiments? 
        // For Dot Product (Work), continuous is better.
        const useSnap = this.mode !== 'dot-product';

        if (useSnap) {
            gridPos.x = Math.round(gridPos.x * 2) / 2; // 0.5 snap
            gridPos.y = Math.round(gridPos.y * 2) / 2;
        }

        if (this.dragStartType === 'body') {
            // Body dragging disabled for Dot Product
            if (this.mode === 'dot-product') return;

            // Move whole vector
            this.selectedEntity.start = gridPos;
            this.selectedEntity.end = this.selectedEntity.start.add(this.selectedEntity.vector);

            // Addition Mode Snapping (Tail to Head)
            if (this.mode === 'addition' || this.mode === 'game') {
                // Check if start is close to any other head
                this.entities.forEach(other => {
                    if (other === this.selectedEntity) return;
                    if (this.selectedEntity.start.dist(other.end) < 0.5) {
                        this.selectedEntity.start = other.end;
                        this.selectedEntity.end = this.selectedEntity.start.add(this.selectedEntity.vector);
                    }
                });
            }

        } else if (this.dragStartType === 'head') {
            this.selectedEntity.end = gridPos;
            this.selectedEntity.vector = this.selectedEntity.end.sub(this.selectedEntity.start);
        }

        if (window.onVectorUpdate) window.onVectorUpdate(this.selectedEntity);
    }

    handleEnd() {
        this.isDragging = false;
        this.dragStartType = null;
        this.isDrawingPath = false;
    }

    // Entities
    addVector(x, y, vx, vy, color, label) {
        const start = new Vector(x, y);
        const vec = new Vector(vx, vy);
        const end = start.add(vec);
        const ent = {
            id: Date.now() + Math.random(),
            start, end, vector: vec, color, label, isResultant: false
        };
        this.entities.push(ent);
        return ent;
    }

    // Drawing
    draw() {
        this.ctx.clearRect(0, 0, this.width, this.height);

        if (this.showGrid) this.drawGrid();
        this.drawOrigin();

        // Draw Entities
        if (this.mode === 'scalar-ops') {
            this.drawScalarMode();
        } else if (this.mode === 'compare-river') {
            this.drawRiverScenario();
        } else if (this.mode === 'compare-dist') {
            this.drawDistScenario();
        } else if (this.mode === 'compare-switch') {
            this.drawCompareSwitch();
        } else if (this.mode === 'dot-product') {
            this.drawDotProduct();
        } else if (this.mode === 'game') {
            if (this.gameStart) {
                const sPos = this.gridToScreen(this.gameStart);
                this.ctx.fillStyle = '#2d3436';
                this.ctx.beginPath();
                this.ctx.arc(sPos.x, sPos.y, 8, 0, Math.PI * 2);
                this.ctx.fill();
                this.ctx.fillStyle = '#fff';
                this.ctx.font = '12px Arial';
                this.ctx.fillText('S', sPos.x - 4, sPos.y + 4);
                this.ctx.fillStyle = '#2d3436';
                this.ctx.fillText('Start', sPos.x - 15, sPos.y + 25);
            }
            if (this.gameTarget) {
                const tPos = this.gridToScreen(this.gameTarget);
                this.ctx.font = '30px Arial';
                this.ctx.fillText('💎', tPos.x - 15, tPos.y + 10);
                this.ctx.font = '14px "Jua"';
                this.ctx.fillStyle = '#d63031';
                this.ctx.fillText('Goal', tPos.x - 12, tPos.y + 35);
            }
            this.entities.forEach(ent => {
                this.drawVector(ent);
            });
        } else if (this.mode === 'advanced') {
            this.drawAdvancedMode();
        } else {
            this.entities.forEach(ent => {
                this.drawVector(ent);
                if (this.showComponents && ent === this.selectedEntity) {
                    this.drawComponents(ent);
                }
            });
        }

        requestAnimationFrame(() => this.draw());
    }

    drawGrid() {
        this.ctx.strokeStyle = 'rgba(0, 0, 0, 0.1)';
        this.ctx.lineWidth = 1;

        const cx = this.width / 2;
        const cy = this.height / 2;

        // Vertical
        for (let x = cx % this.gridSize; x < this.width; x += this.gridSize) {
            this.ctx.beginPath();
            this.ctx.moveTo(x, 0);
            this.ctx.lineTo(x, this.height);
            this.ctx.stroke();
        }

        // Horizontal
        for (let y = cy % this.gridSize; y < this.height; y += this.gridSize) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, y);
            this.ctx.lineTo(this.width, y);
            this.ctx.stroke();
        }
    }

    drawOrigin() {
        const cx = this.width / 2;
        const cy = this.height / 2;
        this.ctx.fillStyle = '#2d3436';
        this.ctx.beginPath();
        this.ctx.arc(cx, cy, 3, 0, Math.PI * 2);
        this.ctx.fill();
    }

    drawArrow(from, to, color, width) {
        const headlen = 10;
        const angle = Math.atan2(to.y - from.y, to.x - from.x);

        this.ctx.strokeStyle = color;
        this.ctx.lineWidth = width;
        this.ctx.lineCap = 'round';

        this.ctx.beginPath();
        this.ctx.moveTo(from.x, from.y);
        this.ctx.lineTo(to.x, to.y);
        this.ctx.stroke();

        this.ctx.beginPath();
        this.ctx.moveTo(to.x, to.y);
        this.ctx.lineTo(to.x - headlen * Math.cos(angle - Math.PI / 6), to.y - headlen * Math.sin(angle - Math.PI / 6));
        this.ctx.lineTo(to.x - headlen * Math.cos(angle + Math.PI / 6), to.y - headlen * Math.sin(angle + Math.PI / 6));
        this.ctx.lineTo(to.x, to.y);
        this.ctx.fillStyle = color;
        this.ctx.fill();
    }

    drawVector(ent) {
        const start = this.gridToScreen(ent.start);
        const end = this.gridToScreen(ent.end);

        // Scalar Mode: Color change on negative scalar
        let color = ent.color;
        if (this.mode === 'scalar' && this.selectedEntity === ent) {
            // Check direction relative to base? Or just check if scalar is negative
            // But we don't store scalar val directly on ent, just vector.
            // Simple check: if angle diff > 90deg from base? 
            if (ent.baseVector) {
                const dot = ent.vector.x * ent.baseVector.x + ent.vector.y * ent.baseVector.y;
                if (dot < 0) color = '#d63031'; // Red for negative
            }
        }

        if (ent.isResultant) {
            this.ctx.setLineDash([10, 5]);
            this.drawArrow(start, end, color, 6);
            this.ctx.setLineDash([]);
        } else {
            this.drawArrow(start, end, color, 4);
        }

        // Draw Label
        if (ent.label) {
            const midX = (start.x + end.x) / 2;
            const midY = (start.y + end.y) / 2;
            this.ctx.fillStyle = color;
            this.ctx.font = 'bold 16px "Jua"';
            this.ctx.fillText(ent.label, midX + 10, midY - 10);
        }

        // Selected State: Real-time Data (Explore Mode)
        if (this.mode === 'explore' && ent === this.selectedEntity) {
            this.drawDataOverlay(ent, start, end);
        }
    }

    drawDataOverlay(ent, start, end) {
        const midX = (start.x + end.x) / 2;
        const midY = (start.y + end.y) / 2;

        // Floating Box
        const text1 = `크기: ${ent.vector.mag().toFixed(1)}`;
        const text2 = `성분: (${ent.vector.x}, ${ent.vector.y})`;

        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
        this.ctx.strokeStyle = ent.color;
        this.ctx.lineWidth = 1;
        this.ctx.beginPath();
        this.ctx.roundRect(midX - 60, midY + 15, 120, 50, 10);
        this.ctx.fill();
        this.ctx.stroke();

        this.ctx.fillStyle = '#2d3436';
        this.ctx.font = '14px "Noto Sans KR"';
        this.ctx.fillText(text1, midX - 50, midY + 35);
        this.ctx.fillText(text2, midX - 50, midY + 55);
    }

    drawComponents(ent) {
        const start = this.gridToScreen(ent.start);
        const end = this.gridToScreen(ent.end);
        const corner = { x: end.x, y: start.y };

        this.ctx.setLineDash([5, 5]);
        this.ctx.lineWidth = 2;
        this.ctx.strokeStyle = ent.color; // Same color but dashed

        // X component
        this.ctx.beginPath();
        this.ctx.moveTo(start.x, start.y);
        this.ctx.lineTo(corner.x, corner.y); // Horizontal
        this.ctx.stroke();

        // Y component
        this.ctx.beginPath();
        this.ctx.moveTo(corner.x, corner.y);
        this.ctx.lineTo(end.x, end.y); // Vertical
        this.ctx.stroke();

        this.ctx.setLineDash([]);

        // Label values
        this.ctx.fillStyle = ent.color;
        this.ctx.font = '12px "Jua"';
        this.ctx.fillText(`x: ${ent.vector.x}`, (start.x + corner.x) / 2, start.y + 15);
        this.ctx.fillText(`y: ${ent.vector.y}`, corner.x + 5, (corner.y + end.y) / 2);
    }

    drawScalarMode() {
        if (!this.scalarData) return;
        const { width, height } = this.canvas;
        const cx = width / 2;
        const cy = height / 2;

        const drawBeaker = (x, y, level, color, label) => {
            const w = 60;
            const h = 100;
            const safeLevel = level || 0;

            this.ctx.beginPath();
            this.ctx.strokeStyle = '#555';
            this.ctx.lineWidth = 3;
            // Background
            this.ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
            this.ctx.fillRect(x - w / 2, y - h, w, h);

            this.ctx.rect(x - w / 2, y - h, w, h);
            this.ctx.stroke();

            // Liquid
            const liquidH = Math.min(h, (safeLevel / 10) * h);
            if (liquidH > 0) {
                this.ctx.fillStyle = color;
                this.ctx.fillRect(x - w / 2, y - liquidH, w, liquidH);
            }

            this.ctx.fillStyle = '#2d3436';
            this.ctx.font = 'bold 16px "Jua"';
            this.ctx.fillText(label, x - 10, y + 25);
            this.ctx.fillText(safeLevel, x - 5, y - liquidH - 5);
        };


        drawBeaker(cx - 150, cy + 50, this.scalarData.a, '#ff7675', 'A');

        if (this.scalarData.op === 'add') {
            this.ctx.fillStyle = '#000';
            this.ctx.font = 'bold 30px "Jua"';
            this.ctx.fillText('+', cx - 80, cy);
            drawBeaker(cx - 0, cy + 50, this.scalarData.b, '#74b9ff', 'B');
            this.ctx.fillText('=', cx + 70, cy);
            drawBeaker(cx + 150, cy + 50, this.scalarData.result, '#a29bfe', 'Total');
        } else if (this.scalarData.op === 'mult') {
            this.ctx.fillStyle = '#000';
            this.ctx.font = 'bold 30px "Jua"';
            this.ctx.fillText('x 2', cx - 50, cy);
            this.ctx.fillText('=', cx + 50, cy);
            drawBeaker(cx + 150, cy + 50, this.scalarData.result, '#a29bfe', 'Total');
        } else {
            drawBeaker(cx + 50, cy + 50, this.scalarData.b, '#74b9ff', 'B');
        }
    }

    // ... (previous methods)

    drawRiverScenario() {
        if (!this.riverData) return;
        const { width, height } = this.canvas;
        const cy = height / 2;

        // River
        this.ctx.fillStyle = 'rgba(116, 185, 255, 0.3)';
        this.ctx.fillRect(0, cy - 100, width, 200);

        // Flow arrows
        this.ctx.fillStyle = 'rgba(116, 185, 255, 0.8)';
        for (let i = 0; i < width; i += 100) {
            this.ctx.font = '20px Arial';
            this.ctx.fillText('>>>', i + (Date.now() / 20) % 100, cy);
        }

        const boatSpeed = this.riverData.boatSpeed || 5;
        const riverSpeed = this.riverData.riverSpeed || 3;
        const netSpeed = this.riverData.direction === 1 ? boatSpeed + riverSpeed : boatSpeed - riverSpeed;

        const center = new Vector(width / 2, cy);
        const scale = 20; // Reduced scale to fit larger values

        // Boat Image
        if (!this.boatImg) {
            this.boatImg = new Image();
            // Using a data URI for the pixel boat to avoid external fetch issues and keep it self-contained
            // Actually, I'll use the path the user has, but I can't guess it easily if it's dynamic.
            // Let's use a simple placeholder logic or drawing if image fails, but I'll try to draw a boat shape manually if no image.
            // Actually, I'll just draw a nice boat shape manually to be safe and "wow" enough.
        }

        // Draw Boat Function
        const drawBoat = (x, y, scale) => {
            this.ctx.save();
            this.ctx.translate(x, y);
            this.ctx.scale(scale, scale);
            // Hull
            this.ctx.beginPath();
            this.ctx.moveTo(-2, -1);
            this.ctx.lineTo(2, -1);
            this.ctx.lineTo(1.5, 1);
            this.ctx.lineTo(-1.5, 1);
            this.ctx.closePath();
            this.ctx.fillStyle = '#fab1a0';
            this.ctx.fill();
            this.ctx.strokeStyle = '#636e72';
            this.ctx.lineWidth = 0.1;
            this.ctx.stroke();
            // Sail
            this.ctx.beginPath();
            this.ctx.moveTo(0, -1);
            this.ctx.lineTo(0, -3);
            this.ctx.lineTo(1.5, -2);
            this.ctx.closePath();
            this.ctx.fillStyle = '#ff7675';
            this.ctx.fill();
            this.ctx.restore();
        };

        // River Vector
        this.drawArrow(center.add(new Vector(-100, 80)), center.add(new Vector(-100 + riverSpeed * scale, 80)), '#0984e3', 4);
        this.ctx.fillStyle = '#0984e3';
        this.ctx.font = '16px "Jua"';
        this.ctx.fillText(`강물 (${riverSpeed})`, center.x - 100, center.y + 110);

        // Boat Vector
        const boatDir = this.riverData.direction;
        // Boat Icon center
        drawBoat(center.x - 100, center.y - 40, 20); // Draw boat

        this.drawArrow(center.add(new Vector(-100, -80)), center.add(new Vector(-100 + boatSpeed * boatDir * scale, -80)), '#d63031', 4);
        this.ctx.fillStyle = '#d63031';
        this.ctx.fillText(`배 (${boatSpeed})`, center.x - 100, center.y - 90);

        // Resultant Vector
        this.drawArrow(center, center.add(new Vector(netSpeed * scale, 0)), '#6c5ce7', 6);
        this.ctx.fillStyle = '#6c5ce7';
        this.ctx.font = 'bold 24px "Jua"';
        this.ctx.fillText(`속도: ${Math.abs(netSpeed).toFixed(1)}`, center.x, center.y - 20);
    }

    drawDotProduct() {
        if (!this.dotData) return;
        const { width, height } = this.canvas;
        const cx = width / 2;
        const cy = height / 2;

        // Draw Rail
        this.ctx.beginPath();
        this.ctx.strokeStyle = '#b2bec3';
        this.ctx.lineWidth = 8;
        this.ctx.moveTo(0, cy + 50);
        this.ctx.lineTo(width, cy + 50);
        this.ctx.stroke();

        // Draw Box
        const boxX = cx;
        const boxY = cy + 20;
        this.ctx.fillStyle = '#ffeaa7';
        this.ctx.strokeStyle = '#fdcb6e';
        this.ctx.lineWidth = 4;
        this.ctx.fillRect(boxX - 40, boxY - 30, 80, 60);
        this.ctx.strokeRect(boxX - 40, boxY - 30, 80, 60);
        this.ctx.fillStyle = '#636e72';
        this.ctx.font = '20px "Jua"';
        this.ctx.fillText('Move ➡', boxX - 35, boxY + 5);

        // Force Vector Management
        // Create if not exists
        if (this.entities.length === 0) {
            const start = new Vector(boxX, boxY);
            // Initial force: slightly up and right
            this.addVector(0, 0, 3, 2, '#ff7675', 'Force');
            this.entities[0].start = this.screenToGrid(start.x, start.y);
            this.entities[0].end = this.entities[0].start.add(this.entities[0].vector);
        }

        const forceEnt = this.entities[0];
        // Enforce START position to be locked at box center
        // But respect current Vector (which user might have dragged)
        const gridBoxPos = this.screenToGrid(boxX, boxY);
        forceEnt.start = gridBoxPos;
        forceEnt.end = forceEnt.start.add(forceEnt.vector);

        // Calculate Angle and Work
        const forceVec = forceEnt.vector;
        const mag = forceVec.mag();
        // Angle relative to X-axis (Right)
        // Canvas Y is inverted relative to standard math, but Vector class handles dy/dx?
        // Vector(x, y). y is grid units (positive up).
        // Standard angle: atan2(y, x).
        const angleRad = Math.atan2(forceVec.y, forceVec.x);
        const efficiency = Math.max(-1, Math.min(1, Math.cos(angleRad)));

        // Draw Components Visualization
        if (this.showComponents) {
            const start = this.gridToScreen(forceEnt.start);
            const end = this.gridToScreen(forceEnt.end);

            // Draw Projections
            this.ctx.save();
            this.ctx.setLineDash([5, 5]);
            this.ctx.strokeStyle = '#fab1a0';
            this.ctx.beginPath();
            // Project end to x-axis relative to start
            const projectX = start.x + (end.x - start.x);
            const projectY = start.y; // Same Y as start (horizontal line)

            // Wait, that's just drawing the vector? No.
            // We want the shadow on the rail.
            this.ctx.beginPath();
            this.ctx.moveTo(end.x, end.y);
            this.ctx.lineTo(end.x, start.y); // Drop perpendicular to rail
            this.ctx.stroke();

            // Draw horizontal effective force
            this.ctx.lineWidth = 4;
            this.ctx.strokeStyle = efficiency > 0 ? '#00b894' : '#d63031';
            this.ctx.beginPath();
            this.ctx.moveTo(start.x, start.y);
            this.ctx.lineTo(end.x, start.y);
            this.ctx.stroke();

            this.ctx.restore();

            const effForce = mag * efficiency;
            this.ctx.fillStyle = '#2d3436';
            this.ctx.fillText(`유효한 힘: ${effForce.toFixed(1)}`, (start.x + end.x) / 2, start.y + 25);
        }

        // Efficiency Meter
        const barW = 200;
        const barH = 20;
        const barX = cx - barW / 2;
        const barY = cy - 100;

        this.ctx.fillStyle = '#dfe6e9';
        this.ctx.fillRect(barX, barY, barW, barH); // Bg

        let color = '#00b894'; // Good
        if (efficiency < 0.3) color = '#fab1a0'; // Weak
        if (efficiency < 0) color = '#d63031'; // Negative

        // Draw center-based bar for pos/neg? 
        // Let's just draw 0 to 100% for simple "Efficiency"
        // If neg, show 0 or red bar going left?
        // Simple: Max width * abs(efficiency), color indicates sign
        const fillW = Math.abs(efficiency) * barW;

        this.ctx.fillStyle = color;
        // Centered fill? Or left to right?
        // Left to right simplified
        this.ctx.fillRect(barX, barY, fillW, barH);

        this.ctx.fillStyle = '#2d3436';
        this.ctx.font = 'bold 20px "Jua"';
        const pct = (efficiency * 100).toFixed(0);
        this.ctx.fillText(`효율: ${pct}%`, barX, barY - 10);

        if (efficiency < 0.1 && efficiency > -0.1) {
            this.ctx.fillText('☁ 힘이 안들어가요...', cx + 120, cy - 80);
        } else if (efficiency < -0.1) {
            this.ctx.fillText('🛑 방해되요!', cx + 120, cy - 80);
        } else if (efficiency > 0.9) {
            this.ctx.fillText('🔥 최고에요!', cx + 120, cy - 80);
        }
    }

    // Missing Draw Methods
    drawCompareSwitch() {
        // Scalar vs Vector Visualization
        const { width, height } = this.canvas;
        const cx = width / 2;
        const cy = height / 2;

        // Divider
        this.ctx.beginPath();
        this.ctx.moveTo(cx, 0);
        this.ctx.lineTo(cx, height);
        this.ctx.strokeStyle = '#b2bec3';
        this.ctx.setLineDash([5, 5]);
        this.ctx.stroke();
        this.ctx.setLineDash([]);

        // Left: Scalar (Temperature)
        this.ctx.fillStyle = '#2d3436';
        this.ctx.font = 'bold 24px "Jua"';
        this.ctx.fillText("스칼라 (Scalar)", cx / 2 - 60, 50);

        // Draw Thermometer Icon
        const tx = cx / 2;
        const ty = cy;
        this.ctx.font = '50px Arial';
        this.ctx.fillText("🌡️", tx - 25, ty);
        this.ctx.font = '20px "Jua"';
        this.ctx.fillStyle = '#636e72';
        this.ctx.fillText("크기만 있음!", tx - 40, ty + 60);
        this.ctx.font = 'bold 30px "Jua"';
        this.ctx.fillStyle = '#d63031';
        this.ctx.fillText("25°C", tx - 30, ty + 100);

        // Right: Vector (Arrow)
        this.ctx.fillStyle = '#2d3436';
        this.ctx.font = 'bold 24px "Jua"';
        this.ctx.fillText("벡터 (Vector)", cx * 1.5 - 60, 50);

        // The vector is handled by entities (added in setup)
        this.ctx.font = '20px "Jua"';
        this.ctx.fillStyle = '#636e72';
        this.ctx.fillText("크기 + 방향!", cx * 1.5 - 50, cy + 60);

        // Draw "Wind" effect or simple arrow hints
        this.ctx.fillStyle = 'rgba(9, 132, 227, 0.05)';
        this.ctx.beginPath();
        this.ctx.arc(cx * 1.5, cy, 120, 0, Math.PI * 2);
        this.ctx.fill();

        // Draw the interactive vector!
        this.entities.forEach(ent => {
            this.drawVector(ent);
        });

        // Hint
        this.ctx.fillStyle = '#0984e3';
        this.ctx.font = '14px "Jua"';
        this.ctx.fillText("화살표를 돌려보세요! 🔄", cx * 1.5 - 70, cy + 140);
    }

    drawDistScenario() {
        const { width, height } = this.canvas;
        const cy = height / 2;

        // Instructions
        this.ctx.fillStyle = '#636e72';
        this.ctx.font = '18px "Jua"';
        this.ctx.fillText("화면에 드래그하여 이동 경로를 그려보세요!", 20, 30);

        // Draw Path
        if (this.pathPoints.length > 1) {
            this.ctx.beginPath();
            this.ctx.strokeStyle = '#0984e3';
            this.ctx.lineWidth = 3;
            // Smooth curve? or lines
            this.ctx.moveTo(this.pathPoints[0].x, this.pathPoints[0].y);
            for (let i = 1; i < this.pathPoints.length; i++) {
                this.ctx.lineTo(this.pathPoints[i].x, this.pathPoints[i].y);
            }
            this.ctx.stroke();

            // Calculate Distance (Curve length)
            let distance = 0;
            for (let i = 0; i < this.pathPoints.length - 1; i++) {
                distance += Math.hypot(
                    this.pathPoints[i + 1].x - this.pathPoints[i].x,
                    this.pathPoints[i + 1].y - this.pathPoints[i].y
                );
            }

            // Calculate Displacement (Start to End)
            const start = this.pathPoints[0];
            const end = this.pathPoints[this.pathPoints.length - 1];
            const disp = Math.hypot(end.x - start.x, end.y - start.y);

            // Draw Displacement Vector
            this.drawArrow(start, end, '#d63031', 4);

            // Text Info
            this.ctx.fillStyle = '#2d3436';
            this.ctx.font = 'bold 20px "Jua"';
            this.ctx.fillText(`이동 거리 (파란선): ${(distance / this.gridSize).toFixed(1)}`, 20, height - 60);
            this.ctx.fillStyle = '#d63031';
            this.ctx.fillText(`변위 (빨간화살표): ${(disp / this.gridSize).toFixed(1)}`, 20, height - 30);
        }
    }

    drawAdvancedMode() {
        if (!this.advData) return;
        const { width, height } = this.canvas;
        const cx = width / 2;
        const cy = height / 2;

        const magA = this.advData.magA || 4;
        const magB = this.advData.magB || 4;
        const scale = this.gridSize; // 1 unit = grid size

        // Angle is total angle between them. 
        // Let's protect against angle 0 overlap issues?
        // Center them symmetrically around dynamic vertical
        const angleRad = (this.advData.angle * Math.PI) / 180;
        const start = new Vector(cx, cy + 50);

        const halfAngle = angleRad / 2;
        // Vector A: Left side (-angle)
        // Vector B: Right side (+angle)
        // Note: Canvas Y inverted. 
        // Let's put them dragging upwards.
        // A: rotates -halfAngle from Up (0, 1 in local) -> Up is -y.
        // Math is tricky. Let's stick to simple trig.
        // Up is -Y. Right is +X.
        // Angle 0 -> Both Up.
        // Angle 180 -> Left and Right? Or down?
        // Let's say "Pulling Up".

        const v1 = new Vector(Math.sin(halfAngle) * magA * scale, -Math.cos(halfAngle) * magA * scale); // Right-ish
        const v2 = new Vector(Math.sin(-halfAngle) * magB * scale, -Math.cos(-halfAngle) * magB * scale); // Left-ish

        this.ctx.strokeStyle = '#0984e3';
        // Label positions

        this.ctx.fillStyle = '#0984e3';
        this.ctx.font = '16px "Jua"';

        // Draw A
        const end1 = start.add(v1);
        this.drawArrow(start, end1, '#0984e3', 4);
        this.ctx.fillText(`A (${magA})`, end1.x + 10, end1.y);

        // Draw B
        const end2 = start.add(v2);
        this.drawArrow(start, end2, '#6c5ce7', 4);
        this.ctx.fillStyle = '#6c5ce7';
        this.ctx.fillText(`B (${magB})`, end2.x - 50, end2.y);

        // Resultant
        const res = v1.add(v2);
        const endRes = start.add(res);
        this.drawArrow(start, endRes, '#d63031', 6);

        this.ctx.fillStyle = '#2d3436';
        this.ctx.font = 'bold 20px "Jua"';
        this.ctx.fillText(`사이각: ${this.advData.angle}°`, cx - 40, cy + 140);

        const resMag = res.mag() / scale;
        this.ctx.fillStyle = '#d63031';
        this.ctx.font = 'bold 24px "Jua"';
        // Position result text near head
        this.ctx.fillText(`합력: ${resMag.toFixed(1)}`, endRes.x + 10, endRes.y);
    }

    animate() {
        this.draw();
    }
    animate() {
        this.draw();
    }
}
