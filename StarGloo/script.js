// StarGloo Game Logic
const COLORS = [
    { name: '오리온자리 베텔게우스 (Red)', code: '#ff0000', simpleName: 'Red' }, // Changed to Pure Red to contrast with OrangeRed
    { name: '황소자리 알데바란 (Orange)', code: '#FF4500', simpleName: 'Orange' }, // Using OrangeRed for better visibility
    { name: '마차부자리 카펠라 (Yellow)', code: '#ffd700', simpleName: 'Yellow' },
    { name: '큰개자리 시리우스 (White)', code: '#ffffff', simpleName: 'White' },
    { name: '오리온자리 리겔 (LightBlue)', code: '#87ceeb', simpleName: 'LightBlue' },
    { name: '오리온자리 알닐람 (Blue)', code: '#0000cd', simpleName: 'Blue' }
];

// 30 Fairies total, 5 of each color (6 colors * 5 = 30)
const FAIRY_COUNT = 30;
const WIN_SCORE = 15;

// Game State
let gameState = {
    fairies: [], // { id, color, isCollected, owner }
    players: [
        { id: 1, name: "플레이어 1", score: 0, collected: [] },
        { id: 2, name: "플레이어 2", score: 0, collected: [] }
    ],
    currentTurn: 0,
    dice: [null, null],
    revealedFairies: [],
    isPeekMode: false,
    quizUsedThisTurn: false
};

const QUIZ_DATA = [
    { q: "오리온자리의 붉은색 초거성으로, 곧 폭발할지도 모르는 별은?", options: ["리겔", "베텔게우스", "시리우스"], answer: 1 },
    { q: "큰개자리의 가장 밝은 별이자 밤하늘에서 가장 밝은 별인 '시리우스'의 색깔은?", options: ["붉은색", "청백색(흰색)", "노란색"], answer: 1 },
    { q: "황소자리의 으뜸별로 '주황색' 빛을 띠는 별은?", options: ["알데바란", "플레이아데스", "엘나스"], answer: 0 },
    { q: "오리온자리의 발 부분에 위치하며 매우 뜨겁고 푸른 빛을 내는 별은?", options: ["베텔게우스", "리겔", "벨라트릭스"], answer: 1 },
    { q: "별의 표면 온도가 가장 높은 색깔은?", options: ["붉은색", "노란색", "청색(파란색)"], answer: 2 },
    { q: "별의 표면 온도가 가장 낮은 색깔은?", options: ["붉은색", "흰색", "파란색"], answer: 0 },
    { q: "마차부자리의 으뜸별로 태양과 비슷한 '노란색' 별은?", options: ["카펠라", "리겔", "시리우스"], answer: 0 },
    { q: "작은개자리의 으뜸별은?", options: ["프로키온", "시리우스", "폴룩스"], answer: 0 },
    { q: "태양은 어떤 분광형(색깔)에 속하나요?", options: ["G형 (노란색)", "M형 (붉은색)", "O형 (파란색)"], answer: 0 }
];

// Helper: Show Message instead of Alert
function showMessage(text) {
    const msgEl = document.getElementById('game-message');
    if (msgEl) {
        msgEl.innerText = text;
        msgEl.classList.add('visible');
        // Auto-hide after 3 seconds if not persistent
        /* 
        setTimeout(() => {
            msgEl.classList.remove('visible');
        }, 3000); 
        */
        // Let's keep it visible until next action or distinct clear
    }
}

function clearMessage() {
    const msgEl = document.getElementById('game-message');
    if (msgEl) {
        msgEl.innerText = '';
        msgEl.classList.remove('visible');
    }
}

// DOM Elements
const topClusterEl = document.getElementById('top-cluster');
const bottomClusterEl = document.getElementById('bottom-cluster');
const dice1El = document.getElementById('dice1');
const dice2El = document.getElementById('dice2');
const btnRoll = document.getElementById('btn-roll-dice');
const btnTelescope = document.getElementById('btn-use-telescope');
const btnBonus = document.getElementById('btn-bonus-rules');
const btnCloseBonus = document.getElementById('btn-close-bonus');
const bonusModal = document.getElementById('bonus-modal');

// Init
function initGame() {
    console.log("Initializing StarGloo...");
    // 1. Generate Fairies
    let allColors = [];
    COLORS.forEach((c, idx) => {
        for (let i = 0; i < 5; i++) allColors.push(idx);
    });
    // Shuffle
    allColors.sort(() => Math.random() - 0.5);

    gameState.fairies = allColors.map((colorIdx, id) => ({
        id: id,
        color: COLORS[colorIdx],
        isCollected: false,
        owner: null
    }));

    // Wait for Start Button
    const btnStart = document.getElementById('btn-start-game');
    if (btnStart) {
        btnStart.addEventListener('click', startGame);
    }
}

function startGame() {
    document.getElementById('intro-modal').classList.add('hidden');
    renderBoard();
    updateUI();

    // Initial Reveal (Memory Phase)
    document.querySelectorAll('.star-fairy').forEach(el => el.classList.add('revealed'));

    // Disable interactions during reveal
    document.getElementById('game-container').style.pointerEvents = 'none';

    // Hide after 5 seconds
    setTimeout(() => {
        document.querySelectorAll('.star-fairy').forEach(el => el.classList.remove('revealed'));
        document.getElementById('game-container').style.pointerEvents = 'auto'; // Re-enable
    }, 5000);
}

function renderBoard() {
    if (!topClusterEl || !bottomClusterEl) {
        console.error("Board clusters not found! Check HTML IDs 'top-cluster' and 'bottom-cluster'.");
        return;
    }

    topClusterEl.innerHTML = '';
    bottomClusterEl.innerHTML = '';

    // Split 30 fairies: 0-14 to Top, 15-29 to Bottom
    gameState.fairies.forEach((f, index) => {
        if (f.isCollected) return;

        const fEl = document.createElement('div');
        fEl.classList.add('star-fairy');
        fEl.dataset.id = f.id;
        // Set CSS variable for color (used when revealed/collected)
        fEl.style.setProperty('--star-color', f.color.code);

        fEl.addEventListener('click', () => handleFairyClick(f));

        if (index < 15) {
            topClusterEl.appendChild(fEl);
        } else {
            bottomClusterEl.appendChild(fEl);
        }
    });
    console.log("Board Rendered: 15 Top, 15 Bottom.");
}

function updateUI() {
    // Player Info
    const p1 = gameState.players[0];
    const p2 = gameState.players[1];
    document.getElementById('p1-score').innerText = p1.score;
    document.getElementById('p2-score').innerText = p2.score;
    // Current Player Name update
    const currentNameEl = document.getElementById('current-player-name');
    if (currentNameEl) currentNameEl.innerText = gameState.players[gameState.currentTurn].name;

    document.body.className = gameState.currentTurn === 0 ? 'current-turn-p1' : 'current-turn-p2';

    // Button States
    if (btnRoll) {
        btnRoll.disabled = (gameState.dice[0] !== null);
        btnRoll.style.opacity = btnRoll.disabled ? '0.5' : '1';
    }
    if (btnTelescope) {
        btnTelescope.disabled = gameState.dice[0] !== null || gameState.quizUsedThisTurn;
        btnTelescope.style.opacity = btnTelescope.disabled ? '0.5' : '1';
    }
}

function rollDice() {
    if (gameState.dice[0] !== null) {
        showMessage("이미 주사위를 굴렸습니다. 요정을 선택하세요.");
        return;
    }
    clearMessage(); // Clear old messages on new roll
    let rollCount = 0;
    const interval = setInterval(() => {
        const r1 = Math.floor(Math.random() * 6);
        const r2 = Math.floor(Math.random() * 6);
        renderDice(r1, r2);
        rollCount++;
        if (rollCount > 10) {
            clearInterval(interval);
            const final1 = Math.floor(Math.random() * 6);
            const final2 = Math.floor(Math.random() * 6);
            gameState.dice = [final1, final2];
            renderDice(final1, final2);
            updateUI();
        }
    }, 100);
}

function renderDice(v1, v2) {
    if (dice1El) {
        dice1El.style.backgroundColor = COLORS[v1].code;
        dice1El.innerText = ''; // Hide '?'
        dice1El.title = COLORS[v1].name;
    }
    if (dice2El) {
        dice2El.style.backgroundColor = COLORS[v2].code;
        dice2El.innerText = ''; // Hide '?'
        dice2El.title = COLORS[v2].name;
    }
}

function handleFairyClick(fairy) {
    // Peek Mode (Telescope)
    if (gameState.isPeekMode) {
        revealFairyTemporarily(fairy, 2000);
        gameState.isPeekMode = false;
        document.querySelectorAll('.star-fairy').forEach(el => el.classList.remove('peek-highlight'));
        showMessage(`이 요정은[${fairy.color.simpleName}] 색 별을 품고 있습니다!`);
        return;
    }

    // Normal Play
    if (gameState.dice[0] === null) {
        showMessage("먼저 주사위를 굴려주세요!");
        return;
    }

    if (fairy.isCollected || gameState.revealedFairies.includes(fairy.id)) return;
    if (gameState.revealedFairies.length >= 2) return;

    // Reveal Logic
    const fEl = document.querySelector(`.star-fairy[data-id='${fairy.id}']`);
    if (fEl) {
        fEl.classList.add('revealed');
        gameState.revealedFairies.push(fairy.id);
    }

    // Check Match if 2 revealed
    if (gameState.revealedFairies.length === 2) {
        setTimeout(checkMatch, 1000);
    }
}

function revealFairyTemporarily(fairy, ms) {
    const fEl = document.querySelector(`.star-fairy[data-id='${fairy.id}']`);
    if (fEl) {
        fEl.classList.add('revealed');
        setTimeout(() => {
            fEl.classList.remove('revealed');
        }, ms);
    }
}

function checkMatch() {
    if (gameState.revealedFairies.length !== 2) return;

    const f1Id = gameState.revealedFairies[0];
    const f2Id = gameState.revealedFairies[1];
    const fairy1 = gameState.fairies.find(f => f.id === f1Id);
    const fairy2 = gameState.fairies.find(f => f.id === f2Id);

    if (!fairy1 || !fairy2) {
        console.error("Critical Error: Fairy not found in state");
        return;
    }

    const d1ColorCode = COLORS[gameState.dice[0]].code;
    const d2ColorCode = COLORS[gameState.dice[1]].code;

    // Create a pool of targets to match against.
    // This ensures 1-to-1 mapping. If dice are [Red, Blue], picking [Red, Red]
    // should only result in 1 match (the first Red), not 2.
    let targets = [d1ColorCode, d2ColorCode];

    // Check Fairy 1
    let f1Match = false;
    const t1Index = targets.indexOf(fairy1.color.code);
    if (t1Index > -1) {
        f1Match = true;
        targets.splice(t1Index, 1); // Remove matched color from pool
    }

    // Check Fairy 2 (against remaining target)
    let f2Match = false;
    const t2Index = targets.indexOf(fairy2.color.code);
    if (t2Index > -1) {
        f2Match = true;
        targets.splice(t2Index, 1);
    }

    let msg = "";

    // Process Fairy 1
    if (f1Match) {
        collect(fairy1);
    } else {
        hideFairy(fairy1);
    }

    // Process Fairy 2
    if (f2Match) {
        collect(fairy2);
    } else {
        hideFairy(fairy2);
    }

    // Construct Feedback Message
    if (f1Match && f2Match) {
        msg = "대단해요! 두 요정 모두 맞췄습니다! (보너스 턴 획득)";
    } else if (f1Match && !f2Match) {
        msg = `[${fairy1.color.simpleName}] 요정은 맞췄지만, [${fairy2.color.simpleName}] 요정은 틀렸습니다. (1점 획득)`;
    } else if (!f1Match && f2Match) {
        msg = `[${fairy2.color.simpleName}] 요정은 맞췄지만, [${fairy1.color.simpleName}] 요정은 틀렸습니다. (1점 획득)`;
    } else {
        msg = "아쉽네요. 두 요정 모두 빗나갔습니다.";
    }

    showMessage(msg);

    if (f1Match && f2Match) {
        // Bonus Turn
        gameState.revealedFairies = [];
        gameState.dice = [null, null];
        resetDiceVisuals();
        resetTurnUI();
    } else {
        switchTurn();
    }
}

function hideFairy(f) {
    const el = document.querySelector(`.star-fairy[data-id='${f.id}']`);
    if (el) el.classList.remove('revealed');
}

function collect(f) {
    f.isCollected = true;
    f.owner = gameState.currentTurn;

    const currentPlayer = gameState.players[gameState.currentTurn];
    currentPlayer.collected.push(f);

    calculateScore(currentPlayer);

    const el = document.querySelector(`.star-fairy[data-id='${f.id}']`);
    if (el) el.remove();

    // Add to Collection Area
    const pArea = document.getElementById(gameState.currentTurn === 0 ? 'p1-collection' : 'p2-collection');
    const newEl = document.createElement('div');
    newEl.className = 'star-fairy collected'; // Re-use class for style consistency
    newEl.style.setProperty('--star-color', f.color.code);
    newEl.title = f.color.name;
    // For collected ones, we want to visually show the star immediately
    // For collected ones, we want to visually show the star immediately
    // The CSS .star-fairy.collected handles this (using ::before or ::after)
    if (pArea) pArea.appendChild(newEl);

    // Ensure the color variable is set for the new element
    newEl.style.setProperty('--star-color', f.color.code);
}

function calculateScore(player) {
    // Base Score: 1 point per fairy
    let points = player.collected.length;

    // Set Bonuses (Same Color)
    // Count fairies by color
    let colorCounts = {};
    player.collected.forEach(f => {
        const cCode = f.color.code;
        colorCounts[cCode] = (colorCounts[cCode] || 0) + 1;
    });

    let bonus = 0;
    // Apply bonuses: 3->+2, 4->+4, 5->+7
    for (let code in colorCounts) {
        let count = colorCounts[code];
        if (count == 3) bonus += 2;
        else if (count == 4) bonus += 4;
        else if (count >= 5) bonus += 7;
    }

    player.score = points + bonus;

    if (player.score >= WIN_SCORE) {
        document.getElementById('winner-message').innerText = `${player.name} 승리!`;
        document.getElementById('victory-modal').classList.remove('hidden');
    }
}

function switchTurn() {
    gameState.currentTurn = 1 - gameState.currentTurn;
    gameState.revealedFairies = [];
    gameState.dice = [null, null];
    gameState.quizUsedThisTurn = false;
    resetDiceVisuals();

    updateUI();
}

function resetDiceVisuals() {
    if (dice1El) dice1El.style.backgroundColor = '#222';
    if (dice2El) dice2El.style.backgroundColor = '#222';
}

function resetTurnUI() {
    gameState.quizUsedThisTurn = false;
    updateUI();
}

// Show Quiz
if (btnTelescope) {
    btnTelescope.addEventListener('click', () => {
        if (gameState.quizUsedThisTurn) return;
        showQuiz();
    });
}

function showQuiz() {
    const qIndex = Math.floor(Math.random() * QUIZ_DATA.length);
    const qData = QUIZ_DATA[qIndex];
    document.getElementById('quiz-question').innerText = qData.q;
    const optsDiv = document.getElementById('quiz-options');
    optsDiv.innerHTML = '';
    qData.options.forEach((opt, idx) => {
        const btn = document.createElement('button');
        btn.innerText = opt;
        btn.onclick = () => handleQuizAnswer(idx, qData.answer);
        optsDiv.appendChild(btn);
    });
    document.getElementById('quiz-modal').classList.remove('hidden');
}

function handleQuizAnswer(selectedIdx, correctIdx) {
    const modal = document.getElementById('quiz-modal');
    if (selectedIdx === correctIdx) {
        showMessage("정답입니다! 별의 요정 하나를 엿볼 수 있습니다.");
        modal.classList.add('hidden');
        gameState.isPeekMode = true;
        gameState.quizUsedThisTurn = true;
        document.querySelectorAll('.star-fairy').forEach(el => {
            if (!el.classList.contains('hidden')) el.classList.add('peek-highlight');
        });
        updateUI();
    } else {
        showMessage("오답입니다. 기회를 잃었습니다.");
        modal.classList.add('hidden');
        gameState.quizUsedThisTurn = true;
        updateUI();
    }
}

// Bonus Rules
if (btnBonus) {
    btnBonus.addEventListener('click', () => {
        console.log("Bonus rules clicked");
        if (bonusModal) bonusModal.classList.remove('hidden');
    });
}
if (btnCloseBonus) {
    btnCloseBonus.addEventListener('click', () => {
        if (bonusModal) bonusModal.classList.add('hidden');
    });
}

// Buttons
if (btnRoll) btnRoll.addEventListener('click', rollDice);

// Start
window.onload = initGame;
