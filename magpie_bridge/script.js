// Game State
let gameState = 'WAITING'; // WAITING, PLAYING, WIN, LOSE, PAUSED
let startTime;
let timerInterval;

// Elements
const birdsContainer = document.getElementById('birdsContainer');
const bridgeContainer = document.getElementById('bridgeContainer');
const gyunwu = document.querySelector('.character-zone.left');
const jiknyeo = document.querySelector('.character-zone.right');
const victoryOverlay = document.getElementById('victoryOverlay');
const startScreen = document.getElementById('startScreen');
const jiknyeoText = document.getElementById('jiknyeoText');
const pauseBtn = document.getElementById('pauseBtn');

let birdIdCounter = 0;

// Configuration
const TOTAL_BRIDGE_SLOTS = 11; // Increased to 11
const TOTAL_BIRDS = 20; // Increased pool
const GAME_DURATION = 60; // seconds

let filledSlots = 0;
// Track what bird is in what slot
// 'magpie', 'raven', or null
const bridgeState = new Array(TOTAL_BRIDGE_SLOTS).fill(null);

// Audio Context (Pentatonic Scale)
const AudioContext = window.AudioContext || window.webkitAudioContext;
let audioCtx;

function initAudio() {
    if (!audioCtx) {
        audioCtx = new AudioContext();
    }
}

function playNote(index) {
    if (!audioCtx) return;

    // Pentatonic scale frequencies: C4, D4, E4, G4, A4, C5, D5
    const scale = [261.63, 293.66, 329.63, 392.00, 440.00, 523.25, 587.33, 659.25, 783.99, 880.00, 1046.50];
    const freq = scale[index % scale.length];

    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();

    oscillator.type = 'sine';
    oscillator.frequency.value = freq;

    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    oscillator.start();
    // Quick fade out
    gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.5);
    oscillator.stop(audioCtx.currentTime + 0.5);
}

function playErrorSound() {
    if (!audioCtx) return;
    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    oscillator.type = 'sawtooth';
    oscillator.frequency.value = 150;
    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    oscillator.start();
    gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.3);
    oscillator.stop(audioCtx.currentTime + 0.3);
}


// --- Game Initialization ---

// Global function for start button
window.startGame = function () {
    initAudio(); // Must be user triggered
    startScreen.style.display = 'none';
    pauseBtn.style.display = 'block';
    gameState = 'PLAYING';
    startTimer();
};

// Pause Functionality
pauseBtn.addEventListener('click', togglePause);

function togglePause() {
    if (gameState === 'PLAYING') {
        gameState = 'PAUSED';
        pauseBtn.innerText = '▶ 재생';
        // Timer stops automatically because of check in interval
        gyunwuText.innerText = "잠깐 쉬는 중...";
        jiknyeoText.innerText = "빨리 다시 시작해!";
    } else if (gameState === 'PAUSED') {
        gameState = 'PLAYING';
        pauseBtn.innerText = '❚❚ 일시정지';
        updateDialogue();
    }
}

function startTimer() {
    let timeLeft = GAME_DURATION;

    timerInterval = setInterval(() => {
        if (gameState !== 'PLAYING') {
            // If paused, just skip decrement
            return;
        }

        timeLeft--;

        // Move Sun
        const percentage = ((GAME_DURATION - timeLeft) / GAME_DURATION) * 100;
        sun.style.left = `${percentage}%`;

        if (timeLeft <= 0) {
            gameOver();
        }
    }, 1000);
}

function gameOver() {
    gameState = 'LOSE';
    clearInterval(timerInterval);
    pauseBtn.style.display = 'none';
    alert("해가 저물어 버렸어요... 다시 도전해보세요!");
    location.reload();
}

// --- Setup Board ---

document.addEventListener('DOMContentLoaded', () => {
    // Initialize Slots
    for (let i = 0; i < TOTAL_BRIDGE_SLOTS; i++) {
        const slot = document.createElement('div');
        slot.classList.add('bridge-slot');
        slot.dataset.index = i;
        bridgeContainer.appendChild(slot);
        // Individual slot listeners kept for visual feedback (hover)
        slot.addEventListener('dragover', handleDragOver);
        slot.addEventListener('dragleave', handleDragLeave);
        // Drop is now handled primarily by container for "magnet" effect, 
        // but we keep specific slot drop for precision if needed, 
        // essentially bubbling up or being handled by the same logic.
    }

    // Magnet Drop: Handle drop on the *container* to snap to nearest slot
    bridgeContainer.addEventListener('dragover', (e) => e.preventDefault()); // Allow drop
    bridgeContainer.addEventListener('drop', handleContainerDrop);

    // Initialize Birds
    for (let i = 0; i < TOTAL_BIRDS; i++) {
        createNewBirdInPool(Math.random() > 0.4 ? 'magpie' : 'raven');
    }
});

// --- Drag & Drop Logic ---

function handleDragStart(e) {
    if (gameState !== 'PLAYING') {
        e.preventDefault();
        return;
    }
    e.dataTransfer.setData('text/id', e.target.id);
    e.dataTransfer.setData('text/type', e.target.dataset.type);
    // e.target.style.opacity = '0.5'; // Don't hide original for now
}

function handleDragOver(e) {
    e.preventDefault();
    const slot = e.target.closest('.bridge-slot');
    if (slot && !slot.classList.contains('filled')) {
        slot.classList.add('hovered');
    }
}

function handleDragLeave(e) {
    const slot = e.target.closest('.bridge-slot');
    if (slot) {
        slot.classList.remove('hovered');
    }
}

// New: Handle drop on the container (Magnet Effect)
function handleContainerDrop(e) {
    e.preventDefault();

    // Find nearest slot
    const slots = Array.from(document.querySelectorAll('.bridge-slot'));
    const mouseX = e.clientX;
    const mouseY = e.clientY;

    let nearestSlot = null;
    let minDist = Infinity;

    slots.forEach(slot => {
        const rect = slot.getBoundingClientRect();
        const slotX = rect.left + rect.width / 2;
        const slotY = rect.top + rect.height / 2;
        const dist = Math.hypot(mouseX - slotX, mouseY - slotY);

        if (dist < minDist) {
            minDist = dist;
            nearestSlot = slot;
        }
    });

    // Threshold: Only snap if within reasonable distance (e.g. 100px)
    // Since slots are close, this effectively covers the whole bridge area.
    if (nearestSlot && minDist < 100) {
        // Manually trigger the slot processing logic
        processDropOnSlot(nearestSlot, e.dataTransfer);
    }

    // Cleanup hover states
    slots.forEach(s => s.classList.remove('hovered'));
}

// Renamed original handleDrop to processDropOnSlot and modified to take dataTransfer directly
function processDropOnSlot(targetSlot, dataTransfer) {
    const birdId = dataTransfer.getData('text/id');
    const birdType = dataTransfer.getData('text/type');
    const slotIndex = parseInt(targetSlot.dataset.index);

    // Safety check
    if (!targetSlot.classList.contains('bridge-slot') || targetSlot.classList.contains('filled')) {
        return;
    }

    // Use targetSlot instead of e.target below...
    // Refactoring the rest of previous handleDrop logic here:

    // ... (rest of logic needs to be inside this function, will replace entire block)
    executeGameRulesAndPlace(targetSlot, slotIndex, birdId, birdType);
}

// Extracted core logic
function executeGameRulesAndPlace(targetSlot, slotIndex, birdId, birdType) {
    // --- GAME RULE: RUMBLE RULE (Crow vs Crow) ---
    const neighbors = [];
    if (slotIndex > 0) neighbors.push(bridgeState[slotIndex - 1]);
    if (slotIndex < TOTAL_BRIDGE_SLOTS - 1) neighbors.push(bridgeState[slotIndex + 1]);

    let violation = false;
    if (birdType === 'raven') {
        if (neighbors.includes('raven')) violation = true;
    }

    if (violation) {
        targetSlot.style.animation = 'shake 0.5s';
        playErrorSound();
        setTimeout(() => targetSlot.style.animation = '', 500);

        gyunwuText.innerText = "까마귀끼리는 싸워요!";
        jiknyeoText.innerText = "떨어뜨려 놓으세요!";
        setTimeout(updateDialogue, 2000);
        return;
    }

    // --- GAME RULE: BALANCE RULE (Center of Gravity) ---
    let leftCount = 0;
    let rightCount = 0;
    const centerIndex = Math.floor(TOTAL_BRIDGE_SLOTS / 2); // 5

    for (let i = 0; i < centerIndex; i++) if (bridgeState[i]) leftCount++;
    for (let i = centerIndex + 1; i < TOTAL_BRIDGE_SLOTS; i++) if (bridgeState[i]) rightCount++;

    if (slotIndex < centerIndex) leftCount++;
    if (slotIndex > centerIndex) rightCount++;

    // Rule: Difference cannot exceed 1
    if (Math.abs(leftCount - rightCount) > 1) {
        const tiltDir = leftCount > rightCount ? 'tilt-left' : 'tilt-right';
        bridgeContainer.classList.add(tiltDir);
        setTimeout(() => bridgeContainer.classList.remove(tiltDir), 500);

        playErrorSound();
        gyunwuText.innerText = "너무 한쪽으로 쏠렸어!";
        jiknyeoText.innerText = "반대쪽에도 놓아줘!";
        setTimeout(updateDialogue, 2000);
        return;
    }

    // Valid Drop
    const birdElement = document.getElementById(birdId);
    if (!birdElement) return; // Safety if ID messes up

    targetSlot.appendChild(birdElement);
    targetSlot.classList.add('filled');
    birdElement.draggable = false;
    birdElement.style.opacity = '1';
    birdElement.style.cursor = 'default';

    // Update State
    bridgeState[slotIndex] = birdType;
    filledSlots++;

    // --- GAME RULE: PATIENCE ---
    if (birdType === 'raven') {
        // Redefined patience time inside this function as requested
        const patienceTime = 20000;

        setTimeout(() => {
            if (gameState !== 'PLAYING') return;
            if (bridgeState[slotIndex] !== 'raven') return;

            bridgeState[slotIndex] = null;
            filledSlots--;
            targetSlot.innerHTML = '';
            targetSlot.classList.remove('filled');

            createNewBirdInPool('raven');
            gyunwuText.innerText = "까마귀가 지루해서 갔어!";
            playErrorSound();
        }, patienceTime);
    }

    playNote(slotIndex);
    updateDialogue();
    checkCompletion();
}

function handleDrop(e) {
    // Legacy mapping (if event comes directly to slot, though container handles it mostly now)
    // Actually, container 'drop' listener catches everything bubbling up too.
    // So we can just relying on handleContainerDrop.
    // But to be safe and prevent double handling:
    e.stopPropagation(); // Stop bubble if it hit a slot directly
    e.preventDefault();
    processDropOnSlot(e.target, e.dataTransfer);
}

function createNewBirdInPool(type) {
    const bird = document.createElement('div');
    bird.classList.add('bird');
    bird.draggable = true;
    bird.dataset.type = type;
    bird.classList.add(type === 'magpie' ? 'magpie-icon' : 'raven-icon');
    bird.id = `bird-item-${birdIdCounter++}`;
    bird.addEventListener('dragstart', handleDragStart);
    birdsContainer.appendChild(bird);
}

// --- Updates ---

function updateDialogue() {
    const percent = filledSlots / TOTAL_BRIDGE_SLOTS;

    if (percent < 0.5) {
        gyunwuText.innerText = "직녀야 보고싶어...";
        jiknyeoText.innerText = "조금만 기다려요!";
    } else if (percent < 1.0) {
        gyunwuText.innerText = "거의 다 왔어!";
        jiknyeoText.innerText = "새들아 힘내!";
    } else {
        gyunwuText.innerText = "사랑해!";
        jiknyeoText.innerText = "드디어 만났어!";
    }
}


function checkCompletion() {
    if (filledSlots === TOTAL_BRIDGE_SLOTS) {
        celebrate();
    }
}

function celebrate() {
    gameState = 'WIN';
    clearInterval(timerInterval);

    // Animation
    const moveDistance = window.innerWidth * 0.25;
    gyunwu.style.transition = "transform 3s ease";
    jiknyeo.style.transition = "transform 3s ease";

    gyunwu.style.transform = `translateX(${moveDistance}px) rotate(10deg)`;
    jiknyeo.style.transform = `translateX(-${moveDistance}px) rotate(-10deg)`;

    // Play Victory Strum (All notes)
    let note = 0;
    const strum = setInterval(() => {
        playNote(note);
        note++;
        if (note >= TOTAL_BRIDGE_SLOTS) clearInterval(strum);
    }, 100);

    // Hearts
    const interval = setInterval(() => {
        spawnHeart();
    }, 300);

    // Overlay
    setTimeout(() => {
        clearInterval(interval);
        victoryOverlay.classList.add('visible');
    }, 4000);
}

function spawnHeart() {
    const heart = document.createElement('div');
    heart.classList.add('heart');
    heart.innerHTML = '❤️';
    const centerX = window.innerWidth / 2;
    const centerY = window.innerHeight / 2 - 100;
    const randomX = (Math.random() - 0.5) * 200;
    const randomY = (Math.random() - 0.5) * 200;
    heart.style.left = `${centerX + randomX}px`;
    heart.style.top = `${centerY + randomY}px`;
    document.body.appendChild(heart);
    setTimeout(() => heart.remove(), 1500);
}
