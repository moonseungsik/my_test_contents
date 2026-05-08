// Game State
let currentSeason = null;
let board = []; // 2D array of tile objects
let selectedTile = null;
let tilesLeft = 0;
let timerInterval = null;
let startTime = 0;
let isProcessing = false;
let playerName = "Player";

// Constants
const ROWS = 4;
const COLS = 8;
const TILE_TYPES = 8;
const TILES_PER_TYPE = 4; // Total 32 tiles
const MAX_LEADERBOARD_ENTRIES = 13;

// DOM Elements
const screens = {
    menu: document.getElementById('main-menu'),
    game: document.getElementById('game-screen'),
    over: document.getElementById('game-over-screen')
};
const boardEl = document.getElementById('game-board');
const seasonTitleEl = document.getElementById('season-title');
const timerEl = document.getElementById('timer');
const scoreEl = document.getElementById('score');
const nameInputEl = document.getElementById('player-name');
const leaderboardBodyEl = document.querySelector('#leaderboard-table tbody');

// Audio Context
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function playMatchSound() {
    if (audioCtx.state === 'suspended') {
        audioCtx.resume();
    }
    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();

    oscillator.type = 'sine';
    // Cute "ping" sound: High pitch rising slightly
    oscillator.frequency.setValueAtTime(880, audioCtx.currentTime); // A5
    oscillator.frequency.exponentialRampToValueAtTime(1760, audioCtx.currentTime + 0.1); // A6

    // Envelope: Quick attack, quick decay
    gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
    gainNode.gain.linearRampToValueAtTime(0.1, audioCtx.currentTime + 0.01);
    gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.3);

    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    oscillator.start();
    oscillator.stop(audioCtx.currentTime + 0.3);
}

// Event Listeners
document.querySelectorAll('.btn-season').forEach(btn => {
    btn.addEventListener('click', () => startGame(btn.dataset.season));
});

document.getElementById('btn-back').addEventListener('click', showMenu);
document.getElementById('btn-menu-from-over').addEventListener('click', showMenu);
document.getElementById('btn-restart').addEventListener('click', () => startGame(currentSeason));
document.getElementById('btn-reset-data').addEventListener('click', resetData);

function resetData() {
    if (confirm("모든 기록과 이름을 삭제하시겠습니까?")) {
        localStorage.removeItem('sichuan_scores');
        nameInputEl.value = '';
        playerName = "Player";
        alert("초기화되었습니다.");
    }
}

function showScreen(screenName) {
    Object.values(screens).forEach(s => {
        s.classList.remove('active');
        s.classList.add('hidden');
    });
    screens[screenName].classList.remove('hidden');
    screens[screenName].classList.add('active');
}

function showMenu() {
    stopTimer();
    showScreen('menu');
}

function startGame(season) {
    const name = nameInputEl.value.trim();
    if (!name) {
        alert("이름을 입력해주세요!");
        nameInputEl.focus();
        return;
    }
    playerName = name;
    currentSeason = season;
    seasonTitleEl.textContent = getSeasonName(season);

    // Generate Board
    generateBoard(season);

    // Reset UI
    showScreen('game');
    startTimer();
}

function getSeasonName(season) {
    const names = {
        spring: '봄철 별자리',
        summer: '여름철 별자리',
        autumn: '가을철 별자리',
        winter: '겨울철 별자리',
        random: '랜덤 별자리'
    };
    return names[season] || 'Game';
}

function generateBoard(season) {
    boardEl.innerHTML = '';
    board = [];
    tilesLeft = ROWS * COLS;
    selectedTile = null;
    isProcessing = false;
    updateScore();

    // Select tiles
    let tiles = [];
    if (season === 'random') {
        // Pick 8 random constellations from all seasons
        const allConstellations = [
            ...CONSTELLATIONS.spring,
            ...CONSTELLATIONS.summer,
            ...CONSTELLATIONS.autumn,
            ...CONSTELLATIONS.winter
        ];
        // Shuffle all and pick 8
        const shuffled = [...allConstellations].sort(() => Math.random() - 0.5);
        const selected = shuffled.slice(0, 8);

        selected.forEach(c => {
            for (let i = 0; i < TILES_PER_TYPE; i++) tiles.push(c);
        });
    } else {
        const seasonConstellations = CONSTELLATIONS[season];
        seasonConstellations.forEach(c => {
            for (let i = 0; i < TILES_PER_TYPE; i++) tiles.push(c);
        });
    }

    // Shuffle tiles
    tiles.sort(() => Math.random() - 0.5);

    // Create grid
    let tileIndex = 0;
    for (let r = 0; r < ROWS; r++) {
        let row = [];
        for (let c = 0; c < COLS; c++) {
            const tileData = tiles[tileIndex++];
            const tileEl = document.createElement('div');
            tileEl.className = 'tile';
            tileEl.dataset.row = r;
            tileEl.dataset.col = c;
            tileEl.dataset.id = tileData.id;

            const img = document.createElement('img');
            img.src = tileData.img;
            img.alt = tileData.name;
            tileEl.appendChild(img);

            tileEl.addEventListener('click', () => onTileClick(r, c));

            boardEl.appendChild(tileEl);
            row.push({ el: tileEl, id: tileData.id, active: true });
        }
        board.push(row);
    }
}

function onTileClick(r, c) {
    if (isProcessing) return;
    const tile = board[r][c];
    if (!tile.active) return;

    if (selectedTile) {
        // If clicked same tile, deselect
        if (selectedTile.r === r && selectedTile.c === c) {
            tile.el.classList.remove('selected');
            selectedTile = null;
            return;
        }

        // Check match
        if (tile.id === selectedTile.id) {
            // Check path
            const path = findPath(selectedTile.r, selectedTile.c, r, c);
            if (path) {
                // Match found!
                handleMatch(selectedTile, { r, c }, path);
                selectedTile.el.classList.remove('selected');
                selectedTile = null;
            } else {
                // No path, select new
                board[selectedTile.r][selectedTile.c].el.classList.remove('selected');
                selectedTile = { r, c, id: tile.id, el: tile.el };
                tile.el.classList.add('selected');
            }
        } else {
            // Different tile, select new
            board[selectedTile.r][selectedTile.c].el.classList.remove('selected');
            selectedTile = { r, c, id: tile.id, el: tile.el };
            tile.el.classList.add('selected');
        }
    } else {
        selectedTile = { r, c, id: tile.id, el: tile.el };
        tile.el.classList.add('selected');
    }
}

function handleMatch(t1, t2, path) {
    isProcessing = true;
    drawPath(path);
    playMatchSound(); // Play sound

    setTimeout(() => {
        clearPath();
        board[t1.r][t1.c].active = false;
        board[t1.r][t1.c].el.classList.add('matched');
        board[t2.r][t2.c].active = false;
        board[t2.r][t2.c].el.classList.add('matched');

        tilesLeft -= 2;
        updateScore();
        isProcessing = false;

        if (tilesLeft === 0) {
            gameWin();
        }
    }, 300);
}

// Pathfinding (BFS with max 2 turns)
function findPath(r1, c1, r2, c2) {
    // Directions: 0:Up, 1:Right, 2:Down, 3:Left
    const dr = [-1, 0, 1, 0];
    const dc = [0, 1, 0, -1];

    // Queue: [r, c, direction, turns, path]
    // direction: -1 for start
    let queue = [];

    // Initialize queue with 4 directions from start
    for (let i = 0; i < 4; i++) {
        queue.push({
            r: r1, c: c1,
            dir: i,
            turns: 0,
            path: [{ r: r1, c: c1 }]
        });
    }

    let visited = new Set(); // State: r,c,dir,turns

    while (queue.length > 0) {
        const curr = queue.shift();

        // Move in current direction
        const nr = curr.r + dr[curr.dir];
        const nc = curr.c + dc[curr.dir];

        // Check bounds
        if (nr < -1 || nr > ROWS || nc < -1 || nc > COLS) continue;

        // Check if reached target
        if (nr === r2 && nc === c2) {
            return [...curr.path, { r: nr, c: nc }];
        }

        // Check if blocked (unless it's empty space or outside board)
        // We treat -1 and ROWS/COLS as "outside" which is walkable
        let isBlocked = false;
        if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS) {
            if (board[nr][nc].active) isBlocked = true;
        }

        if (isBlocked) continue;

        // Continue in same direction
        let stateKey = `${nr},${nc},${curr.dir},${curr.turns}`;
        if (!visited.has(stateKey)) {
            visited.add(stateKey);
            queue.push({
                r: nr, c: nc,
                dir: curr.dir,
                turns: curr.turns,
                path: [...curr.path, { r: nr, c: nc }]
            });
        }

        // Turn (90 degrees)
        if (curr.turns < 2) {
            // Standard BFS handles turns implicitly by trying all directions in next iteration?
            // No, this BFS pushes "move forward" to queue.
            // To turn, we need to push "turn" states or handle it differently.
            // My previous logic was flawed or incomplete.
            // Let's use the standard BFS below which is more robust.
        }
    }

    // Retry with standard BFS
    return findPathStandard(r1, c1, r2, c2);
}

function findPathStandard(r1, c1, r2, c2) {
    // Queue: [r, c, dir, turns, path]
    // dir: -1 start
    let queue = [{ r: r1, c: c1, dir: -1, turns: 0, path: [{ r: r1, c: c1 }] }];
    let visited = new Set(); // r,c,dir

    const dr = [-1, 0, 1, 0];
    const dc = [0, 1, 0, -1];

    while (queue.length > 0) {
        let { r, c, dir, turns, path } = queue.shift();

        if (r === r2 && c === c2) return path;

        for (let i = 0; i < 4; i++) {
            // Cannot reverse
            if (dir !== -1 && Math.abs(dir - i) === 2) continue;

            let newTurns = (dir !== -1 && dir !== i) ? turns + 1 : turns;
            if (newTurns > 2) continue;

            let nr = r + dr[i];
            let nc = c + dc[i];

            // Check bounds (allow -1 to ROWS, -1 to COLS)
            if (nr < -1 || nr > ROWS || nc < -1 || nc > COLS) continue;

            // Check blocked
            // Target is not blocked
            if (!(nr === r2 && nc === c2)) {
                if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS) {
                    if (board[nr][nc].active) continue;
                }
            }

            let key = `${nr},${nc},${i},${newTurns}`;
            if (!visited.has(key)) {
                visited.add(key);
                queue.push({
                    r: nr, c: nc,
                    dir: i,
                    turns: newTurns,
                    path: [...path, { r: nr, c: nc }]
                });
            }
        }
    }
    return null;
}

function drawPath(path) {
    const container = document.getElementById('game-board');
    const lines = [];

    for (let i = 0; i < path.length - 1; i++) {
        const p1 = path[i];
        const p2 = path[i + 1];

        const line = document.createElement('div');
        line.className = 'connection-line';

        // Calculate position
        // We need to handle "outside" coordinates (-1, etc)
        // Tile size 60 + gap 5 = 65
        const tileSize = 60;
        const gap = 5;
        const step = tileSize + gap;

        // Center of tile (r,c):
        // left = c * step + tileSize/2
        // top = r * step + tileSize/2

        const x1 = p1.c * step + tileSize / 2;
        const y1 = p1.r * step + tileSize / 2;
        const x2 = p2.c * step + tileSize / 2;
        const y2 = p2.r * step + tileSize / 2;

        const width = Math.abs(x2 - x1) + 4; // + thickness
        const height = Math.abs(y2 - y1) + 4;

        line.style.width = (width || 4) + 'px';
        line.style.height = (height || 4) + 'px';
        line.style.left = (Math.min(x1, x2) - 2) + 'px';
        line.style.top = (Math.min(y1, y2) - 2) + 'px';

        container.appendChild(line);
        lines.push(line);
    }

    setTimeout(() => {
        lines.forEach(l => l.remove());
    }, 300);
}

function clearPath() {
    document.querySelectorAll('.connection-line').forEach(el => el.remove());
}

function startTimer() {
    startTime = Date.now();
    timerInterval = setInterval(() => {
        const delta = Math.floor((Date.now() - startTime) / 1000);
        const m = Math.floor(delta / 60).toString().padStart(2, '0');
        const s = (delta % 60).toString().padStart(2, '0');
        timerEl.textContent = `Time: ${m}:${s}`;
    }, 1000);
}

function stopTimer() {
    clearInterval(timerInterval);
}

function updateScore() {
    const totalPairs = (ROWS * COLS) / 2;
    const currentPairs = (totalPairs * 2 - tilesLeft) / 2;
    scoreEl.textContent = `Pairs: ${currentPairs}/${totalPairs}`;
}

function gameWin() {
    stopTimer();
    const endTime = Date.now();
    const duration = Math.floor((endTime - startTime) / 1000);

    saveScore(playerName, duration);
    updateLeaderboard();

    document.getElementById('game-over-title').textContent = "You Win!";
    document.getElementById('game-over-message').textContent = `Clear Time: ${duration}s`;
    showScreen('over');
}

// Leaderboard Logic
function saveScore(name, time) {
    const scores = JSON.parse(localStorage.getItem('sichuan_scores') || '[]');
    const date = new Date().toLocaleDateString();

    scores.push({ name, time, date });

    // Sort by time (ascending)
    scores.sort((a, b) => a.time - b.time);

    // Keep top 13
    if (scores.length > MAX_LEADERBOARD_ENTRIES) {
        scores.length = MAX_LEADERBOARD_ENTRIES;
    }

    localStorage.setItem('sichuan_scores', JSON.stringify(scores));
}

function updateLeaderboard() {
    const scores = JSON.parse(localStorage.getItem('sichuan_scores') || '[]');
    leaderboardBodyEl.innerHTML = '';

    scores.forEach((score, index) => {
        const tr = document.createElement('tr');

        const m = Math.floor(score.time / 60).toString().padStart(2, '0');
        const s = (score.time % 60).toString().padStart(2, '0');

        tr.innerHTML = `
            <td>${index + 1}</td>
            <td>${score.name}</td>
            <td>${m}:${s}</td>
            <td>${score.date}</td>
        `;
        leaderboardBodyEl.appendChild(tr);
    });
}
