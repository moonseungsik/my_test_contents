const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const radarCanvas = document.getElementById('radar-canvas');
const radarCtx = radarCanvas.getContext('2d');
const scoreEl = document.getElementById('score');
const fuelBar = document.getElementById('fuel-bar');
const overlay = document.getElementById('game-overlay');
const overlayTitle = document.getElementById('overlay-title');
const overlaySubtitle = document.getElementById('overlay-subtitle');

// Game Constants
const TILE_SIZE = 40;
const MAP_WIDTH = 40; // in tiles
const MAP_HEIGHT = 30; // in tiles
const VIEWPORT_WIDTH = 800;
const VIEWPORT_HEIGHT = 600;

canvas.width = VIEWPORT_WIDTH;
canvas.height = VIEWPORT_HEIGHT;

// Radar Constants
radarCanvas.width = 180;
radarCanvas.height = 180 * (MAP_HEIGHT / MAP_WIDTH);

// Sound Manager
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
const soundManager = {
    playTone: (freq, type, duration) => {
        if (audioCtx.state === 'suspended') audioCtx.resume();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
        gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + duration);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + duration);
    },
    collect: () => soundManager.playTone(880, 'square', 0.1),
    smoke: () => soundManager.playTone(100, 'sawtooth', 0.3),
    die: () => {
        if (audioCtx.state === 'suspended') audioCtx.resume();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(400, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(50, audioCtx.currentTime + 1);
        gain.gain.setValueAtTime(0.2, audioCtx.currentTime);
        gain.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 1);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + 1);
    },
    win: () => {
        if (audioCtx.state === 'suspended') audioCtx.resume();
        [523.25, 659.25, 783.99, 1046.50].forEach((freq, i) => {
            setTimeout(() => soundManager.playTone(freq, 'square', 0.2), i * 150);
        });
    }
};

// Game State
const gameState = {
    score: 0,
    highScore: 20000,
    fuel: 100,
    running: false,
    gameOver: false,
    gameWon: false,
    level: 1,
    camera: { x: 0, y: 0 },
    stars: [],
    walls: [],
    enemies: [],
    smokes: []
};

// Input Handling
const keys = {};
window.addEventListener('keydown', (e) => {
    keys[e.code] = true;

    if (!gameState.running) {
        startGame();
        return;
    }

    if (e.code === 'Space' && !gameState.gameOver && !gameState.gameWon) {
        player.dropSmoke();
    }
});
window.addEventListener('keyup', (e) => {
    keys[e.code] = false;
});


function startGame() {
    if (gameState.gameOver) {
        resetGame(false);
    } else if (gameState.gameWon) {
        resetGame(true);
    }
    gameState.running = true;
    overlay.style.display = 'none';
    if (audioCtx.state === 'suspended') audioCtx.resume();
}

function resetGame(keepScore = false) {
    if (!keepScore) {
        gameState.score = 0;
        gameState.level = 1;
    } else {
        gameState.level++;
    }

    gameState.fuel = 100;
    gameState.gameOver = false;
    gameState.gameWon = false;
    scoreEl.innerText = gameState.score;
    generateMap();

    // Reset Player
    let startX = 1.5 * TILE_SIZE;
    let startY = 1.5 * TILE_SIZE;
    while (isWall(Math.floor(startX / TILE_SIZE), Math.floor(startY / TILE_SIZE))) {
        startX += TILE_SIZE;
    }
    player.x = startX;
    player.y = startY;
    player.dir = { x: 0, y: 0 };
    player.nextDir = { x: 0, y: 0 };
}

function gameOver() {
    gameState.running = false;
    gameState.gameOver = true;
    soundManager.die();
    overlayTitle.innerText = "GAME OVER";
    overlaySubtitle.innerText = "PRESS ANY KEY TO RESTART";
    overlay.style.display = 'flex';
}

function gameWin() {
    gameState.running = false;
    gameState.gameWon = true;
    soundManager.win();
    overlayTitle.innerText = "LEVEL COMPLETE";
    overlaySubtitle.innerText = "PRESS ANY KEY TO RESTART";
    overlay.style.display = 'flex';
}

function generateMap() {
    gameState.walls = [];
    gameState.stars = [];
    gameState.enemies = [];
    gameState.smokes = [];

    // Border walls
    for (let c = 0; c < MAP_WIDTH; c++) {
        gameState.walls.push({ c, r: 0 });
        gameState.walls.push({ c, r: MAP_HEIGHT - 1 });
    }
    for (let r = 0; r < MAP_HEIGHT; r++) {
        gameState.walls.push({ c: 0, r });
        gameState.walls.push({ c: MAP_WIDTH - 1, r });
    }

    // Random internal walls
    for (let c = 2; c < MAP_WIDTH - 2; c += 2) {
        for (let r = 2; r < MAP_HEIGHT - 2; r += 2) {
            if (Math.random() > 0.3) {
                gameState.walls.push({ c, r });
                // Extend wall randomly to create corridors
                if (Math.random() > 0.5) gameState.walls.push({ c: c + 1, r });
                else gameState.walls.push({ c, r: r + 1 });
            }
        }
    }

    // Generate Stars (ensure not inside walls)
    for (let i = 0; i < 10; i++) {
        let placed = false;
        while (!placed) {
            const c = Math.floor(Math.random() * (MAP_WIDTH - 2)) + 1;
            const r = Math.floor(Math.random() * (MAP_HEIGHT - 2)) + 1;
            if (!isWall(c, r)) {
                gameState.stars.push({ c, r, active: true });
                placed = true;
            }
        }
    }

    // Generate Enemies
    for (let i = 0; i < 3 + gameState.level; i++) {
        let placed = false;
        while (!placed) {
            const c = Math.floor(Math.random() * (MAP_WIDTH - 2)) + 1;
            const r = Math.floor(Math.random() * (MAP_HEIGHT - 2)) + 1;
            // Ensure not too close to start (roughly top left)
            if (!isWall(c, r) && (c > 5 || r > 5)) {
                gameState.enemies.push(new Enemy(c * TILE_SIZE + TILE_SIZE / 2, r * TILE_SIZE + TILE_SIZE / 2));
                placed = true;
            }
        }
    }
}

function isWall(c, r) {
    return gameState.walls.some(w => w.c === c && w.r === r);
}

// Classes
class Smoke {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.life = 200; // Frames
        this.radius = 20;
    }
    update() {
        this.life--;
    }
    draw(ctx, camX, camY) {
        ctx.fillStyle = `rgba(200, 200, 200, ${this.life / 200})`;
        ctx.beginPath();
        ctx.arc(this.x - camX, this.y - camY, this.radius, 0, Math.PI * 2);
        ctx.fill();
    }
}

class Player {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.speed = 4;
        this.angle = 0;
        this.radius = 12; // Slightly smaller than half tile
        this.dir = { x: 0, y: 0 }; // Start stationary
        this.nextDir = { x: 0, y: 0 };
    }

    dropSmoke() {
        if (gameState.fuel > 10) {
            gameState.fuel -= 10;
            gameState.smokes.push(new Smoke(this.x, this.y));
            soundManager.smoke();
        }
    }

    update() {
        // Fuel consumption
        if (this.dir.x !== 0 || this.dir.y !== 0) {
            gameState.fuel -= 0.05;
        }
        if (gameState.fuel <= 0) {
            gameState.fuel = 0;
            this.speed = 1;
        } else {
            this.speed = 4;
        }
        fuelBar.style.width = `${gameState.fuel}%`;

        // Input
        if (keys['ArrowUp'] || keys['KeyW']) this.nextDir = { x: 0, y: -1 };
        else if (keys['ArrowDown'] || keys['KeyS']) this.nextDir = { x: 0, y: 1 };
        else if (keys['ArrowLeft'] || keys['KeyA']) this.nextDir = { x: -1, y: 0 };
        else if (keys['ArrowRight'] || keys['KeyD']) this.nextDir = { x: 1, y: 0 };

        // Movement Logic with Tile Alignment
        const centerX = (Math.floor(this.x / TILE_SIZE) * TILE_SIZE) + TILE_SIZE / 2;
        const centerY = (Math.floor(this.y / TILE_SIZE) * TILE_SIZE) + TILE_SIZE / 2;

        // Calculate distance to center of current tile
        const distToCenter = Math.sqrt((this.x - centerX) ** 2 + (this.y - centerY) ** 2);

        // If we want to change direction
        if (this.nextDir.x !== this.dir.x || this.nextDir.y !== this.dir.y) {
            const nextTileC = Math.floor(this.x / TILE_SIZE) + this.nextDir.x;
            const nextTileR = Math.floor(this.y / TILE_SIZE) + this.nextDir.y;

            // Check if the turn is valid (not into a wall)
            if (!isWall(nextTileC, nextTileR)) {
                const reversing = (this.nextDir.x === -this.dir.x && this.nextDir.y === -this.dir.y);

                // Increased tolerance for turning (was 8, now 12)
                // Also allow turning if we are moving perpendicular to the new direction and close enough
                if (distToCenter < 12 || reversing || (this.dir.x === 0 && this.dir.y === 0)) {
                    this.dir = this.nextDir;
                    if (!reversing) {
                        // Snap to center to align with the new axis
                        if (this.dir.x !== 0) this.y = centerY;
                        if (this.dir.y !== 0) this.x = centerX;
                    }
                }
            }
        }

        // Move
        const newX = this.x + this.dir.x * this.speed;
        const newY = this.y + this.dir.y * this.speed;

        // Collision Check ahead
        const frontX = newX + this.dir.x * this.radius;
        const frontY = newY + this.dir.y * this.radius;
        const tileC = Math.floor(frontX / TILE_SIZE);
        const tileR = Math.floor(frontY / TILE_SIZE);

        if (!isWall(tileC, tileR)) {
            this.x = newX;
            this.y = newY;
        } else {
            // Stop if hitting wall to prevent sliding weirdness
            // But allow sliding if not perfectly aligned? 
            // For now, just stop.
        }

        // Update angle
        if (this.dir.x === 1) this.angle = 0;
        if (this.dir.x === -1) this.angle = Math.PI;
        if (this.dir.y === 1) this.angle = Math.PI / 2;
        if (this.dir.y === -1) this.angle = -Math.PI / 2;

        // Collect Stars
        this.checkCollection();
    }

    checkCollection() {
        const pCol = Math.floor(this.x / TILE_SIZE);
        const pRow = Math.floor(this.y / TILE_SIZE);

        let allCollected = true;
        gameState.stars.forEach(star => {
            if (star.active) {
                if (star.c === pCol && star.r === pRow) {
                    star.active = false;
                    gameState.score += 100;
                    gameState.fuel = Math.min(100, gameState.fuel + 15); // Fuel Recovery
                    scoreEl.innerText = gameState.score;
                    soundManager.collect();
                } else {
                    allCollected = false;
                }
            }
        });

        if (allCollected) {
            gameWin();
        }
    }

    draw(ctx, camX, camY) {
        ctx.save();
        ctx.translate(this.x - camX, this.y - camY);
        ctx.rotate(this.angle);

        // Rocket Body
        ctx.fillStyle = '#eee';
        ctx.beginPath();
        ctx.ellipse(0, 0, 15, 8, 0, 0, Math.PI * 2);
        ctx.fill();

        // Cockpit
        ctx.fillStyle = '#0ff';
        ctx.beginPath();
        ctx.ellipse(5, 0, 5, 3, 0, 0, Math.PI * 2);
        ctx.fill();

        // Fins
        ctx.fillStyle = '#d00';
        ctx.beginPath();
        ctx.moveTo(-8, 0);
        ctx.lineTo(-15, -10);
        ctx.lineTo(-5, 0);
        ctx.lineTo(-15, 10);
        ctx.fill();

        // Flame
        if ((this.dir.x !== 0 || this.dir.y !== 0) && Math.random() > 0.5) {
            ctx.fillStyle = '#f80';
            ctx.beginPath();
            ctx.moveTo(-15, 0);
            ctx.lineTo(-25, 5);
            ctx.lineTo(-25, -5);
            ctx.fill();
        }

        ctx.restore();
    }
}

class Enemy {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.speed = 2.5; // Slower than player
        this.dir = { x: 0, y: 0 };
        this.stunned = 0;
        this.lastPos = { x: x, y: y };
        this.stuckFrames = 0;
    }

    update() {
        if (this.stunned > 0) {
            this.stunned--;
            return;
        }

        // Check collision with smoke
        for (let s of gameState.smokes) {
            const dist = Math.sqrt((this.x - s.x) ** 2 + (this.y - s.y) ** 2);
            if (dist < 30) {
                this.stunned = 120; // 2 seconds
                return;
            }
        }

        // Stuck Detection
        const moveDist = Math.sqrt((this.x - this.lastPos.x) ** 2 + (this.y - this.lastPos.y) ** 2);
        if (moveDist < 0.5) {
            this.stuckFrames++;
        } else {
            this.stuckFrames = 0;
        }
        this.lastPos = { x: this.x, y: this.y };

        // Simple AI: Move towards player
        const centerX = (Math.floor(this.x / TILE_SIZE) * TILE_SIZE) + TILE_SIZE / 2;
        const centerY = (Math.floor(this.y / TILE_SIZE) * TILE_SIZE) + TILE_SIZE / 2;
        const distToCenter = Math.sqrt((this.x - centerX) ** 2 + (this.y - centerY) ** 2);

        // Decision point: Center of tile OR if stuck
        if (distToCenter < 4 || this.stuckFrames > 20) {

            if (this.stuckFrames > 20) {
                this.x = centerX;
                this.y = centerY;
                this.stuckFrames = 0;
            } else {
                if (this.dir.x !== 0) this.y = centerY;
                if (this.dir.y !== 0) this.x = centerX;
            }

            const possibleDirs = [
                { x: 0, y: -1 }, { x: 0, y: 1 }, { x: -1, y: 0 }, { x: 1, y: 0 }
            ];

            // Filter out blocked directions
            let validDirs = possibleDirs.filter(d => {
                const nc = Math.floor(this.x / TILE_SIZE) + d.x;
                const nr = Math.floor(this.y / TILE_SIZE) + d.y;
                return !isWall(nc, nr);
            });

            if (validDirs.length > 1) {
                validDirs = validDirs.filter(d => !(d.x === -this.dir.x && d.y === -this.dir.y));
            }

            let bestDir = this.dir;
            let minDist = Infinity;

            if (Math.random() > 0.2 && validDirs.length > 0) {
                validDirs.forEach(d => {
                    const nextX = this.x + d.x * TILE_SIZE;
                    const nextY = this.y + d.y * TILE_SIZE;
                    const dist = Math.sqrt((nextX - player.x) ** 2 + (nextY - player.y) ** 2);
                    if (dist < minDist) {
                        minDist = dist;
                        bestDir = d;
                    }
                });
            } else if (validDirs.length > 0) {
                bestDir = validDirs[Math.floor(Math.random() * validDirs.length)];
            }

            this.dir = bestDir;
        }

        this.x += this.dir.x * this.speed;
        this.y += this.dir.y * this.speed;

        // Collision with Player
        const distToPlayer = Math.sqrt((this.x - player.x) ** 2 + (this.y - player.y) ** 2);
        if (distToPlayer < 20) {
            gameOver();
        }
    }

    draw(ctx, camX, camY) {
        ctx.save();
        ctx.translate(this.x - camX, this.y - camY);

        if (this.stunned > 0) {
            ctx.rotate(Math.random() * Math.PI * 2); // Spin when stunned
        }

        // UFO Body
        ctx.fillStyle = '#f00';
        ctx.beginPath();
        ctx.ellipse(0, 0, 15, 8, 0, 0, Math.PI * 2);
        ctx.fill();

        // Dome
        ctx.fillStyle = '#0f0';
        ctx.beginPath();
        ctx.arc(0, -3, 6, Math.PI, 0);
        ctx.fill();

        // Lights
        ctx.fillStyle = '#ff0';
        ctx.beginPath();
        ctx.arc(-10, 0, 2, 0, Math.PI * 2);
        ctx.arc(0, 4, 2, 0, Math.PI * 2);
        ctx.arc(10, 0, 2, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }
}

// Initialize
generateMap();
// Find valid start position
let startX = 1.5 * TILE_SIZE;
let startY = 1.5 * TILE_SIZE;
while (isWall(Math.floor(startX / TILE_SIZE), Math.floor(startY / TILE_SIZE))) {
    startX += TILE_SIZE;
}
const player = new Player(startX, startY);

// Game Loop
function gameLoop() {
    if (gameState.running) {
        update();
    }
    draw();
    requestAnimationFrame(gameLoop);
}

function update() {
    player.update();
    gameState.enemies.forEach(e => e.update());
    gameState.smokes.forEach((s, i) => {
        s.update();
        if (s.life <= 0) gameState.smokes.splice(i, 1);
    });

    // Camera follow
    gameState.camera.x = player.x - VIEWPORT_WIDTH / 2;
    gameState.camera.y = player.y - VIEWPORT_HEIGHT / 2;
    gameState.camera.x = Math.max(0, Math.min(gameState.camera.x, MAP_WIDTH * TILE_SIZE - VIEWPORT_WIDTH));
    gameState.camera.y = Math.max(0, Math.min(gameState.camera.y, MAP_HEIGHT * TILE_SIZE - VIEWPORT_HEIGHT));
}

function draw() {
    // Clear
    ctx.fillStyle = '#050510';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const camX = gameState.camera.x;
    const camY = gameState.camera.y;

    // Draw Walls
    ctx.fillStyle = '#448';
    ctx.shadowBlur = 10;
    ctx.shadowColor = '#00f';
    gameState.walls.forEach(w => {
        // Optimization: Only draw visible walls
        if (w.c * TILE_SIZE > camX - TILE_SIZE && w.c * TILE_SIZE < camX + VIEWPORT_WIDTH &&
            w.r * TILE_SIZE > camY - TILE_SIZE && w.r * TILE_SIZE < camY + VIEWPORT_HEIGHT) {
            ctx.fillRect(w.c * TILE_SIZE - camX, w.r * TILE_SIZE - camY, TILE_SIZE, TILE_SIZE);
            // Inner detail
            ctx.strokeStyle = '#66a';
            ctx.strokeRect(w.c * TILE_SIZE - camX + 5, w.r * TILE_SIZE - camY + 5, TILE_SIZE - 10, TILE_SIZE - 10);
        }
    });
    ctx.shadowBlur = 0;

    // Draw Stars
    gameState.stars.forEach(s => {
        if (s.active) {
            const x = s.c * TILE_SIZE + TILE_SIZE / 2 - camX;
            const y = s.r * TILE_SIZE + TILE_SIZE / 2 - camY;

            ctx.fillStyle = '#ff0';
            ctx.beginPath();
            for (let i = 0; i < 5; i++) {
                ctx.lineTo(Math.cos((18 + i * 72) / 180 * Math.PI) * 10 + x,
                    -Math.sin((18 + i * 72) / 180 * Math.PI) * 10 + y);
                ctx.lineTo(Math.cos((54 + i * 72) / 180 * Math.PI) * 5 + x,
                    -Math.sin((54 + i * 72) / 180 * Math.PI) * 5 + y);
            }
            ctx.closePath();
            ctx.fill();
        }
    });

    // Smokes
    gameState.smokes.forEach(s => s.draw(ctx, camX, camY));

    // Enemies
    gameState.enemies.forEach(e => e.draw(ctx, camX, camY));

    // Draw Player
    player.draw(ctx, camX, camY);

    // Draw Radar
    drawRadar();
}

function drawRadar() {
    radarCtx.fillStyle = '#000';
    radarCtx.fillRect(0, 0, radarCanvas.width, radarCanvas.height);

    const sx = radarCanvas.width / (MAP_WIDTH * TILE_SIZE);
    const sy = radarCanvas.height / (MAP_HEIGHT * TILE_SIZE);

    // Stars
    radarCtx.fillStyle = '#ff0';
    gameState.stars.forEach(s => {
        if (s.active) {
            radarCtx.fillRect(s.c * TILE_SIZE * sx, s.r * TILE_SIZE * sy, 3, 3);
        }
    });

    // Enemies
    radarCtx.fillStyle = '#f00';
    gameState.enemies.forEach(e => {
        radarCtx.fillRect(e.x * sx - 2, e.y * sy - 2, 4, 4);
    });

    // Player
    radarCtx.fillStyle = '#fff';
    radarCtx.fillRect(player.x * sx - 2, player.y * sy - 2, 4, 4);
}

gameLoop();
