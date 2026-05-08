const ELEMENTS = [
    { atomicNumber: 0, symbol: '', name: '없음', mass: 0 },
    { atomicNumber: 1, symbol: 'H', name: '수소', mass: 1.008 },
    { atomicNumber: 2, symbol: 'He', name: '헬륨', mass: 4.0026 },
    { atomicNumber: 3, symbol: 'Li', name: '리튬', mass: 6.94 },
    { atomicNumber: 4, symbol: 'Be', name: '베릴륨', mass: 9.0122 },
    { atomicNumber: 5, symbol: 'B', name: '붕소', mass: 10.81 },
    { atomicNumber: 6, symbol: 'C', name: '탄소', mass: 12.011 },
    { atomicNumber: 7, symbol: 'N', name: '질소', mass: 14.007 },
    { atomicNumber: 8, symbol: 'O', name: '산소', mass: 15.999 },
    { atomicNumber: 9, symbol: 'F', name: '플루오린', mass: 18.998 },
    { atomicNumber: 10, symbol: 'Ne', name: '네온', mass: 20.180 },
    { atomicNumber: 11, symbol: 'Na', name: '나트륨', mass: 22.990 },
    { atomicNumber: 12, symbol: 'Mg', name: '마그네슘', mass: 24.305 },
    { atomicNumber: 13, symbol: 'Al', name: '알루미늄', mass: 26.982 },
    { atomicNumber: 14, symbol: 'Si', name: '규소', mass: 28.085 },
    { atomicNumber: 15, symbol: 'P', name: '인', mass: 30.974 },
    { atomicNumber: 16, symbol: 'S', name: '황', mass: 32.06 },
    { atomicNumber: 17, symbol: 'Cl', name: '염소', mass: 35.45 },
    { atomicNumber: 18, symbol: 'Ar', name: '아르곤', mass: 39.948 },
    { atomicNumber: 19, symbol: 'K', name: '칼륨', mass: 39.098 },
    { atomicNumber: 20, symbol: 'Ca', name: '칼슘', mass: 40.078 },
    { atomicNumber: 21, symbol: 'Sc', name: '스칸듐', mass: 44.956 },
    { atomicNumber: 22, symbol: 'Ti', name: '티타늄', mass: 47.867 },
    { atomicNumber: 23, symbol: 'V', name: '바나듐', mass: 50.942 },
    { atomicNumber: 24, symbol: 'Cr', name: '크롬', mass: 51.996 },
    { atomicNumber: 25, symbol: 'Mn', name: '망간', mass: 54.938 },
    { atomicNumber: 26, symbol: 'Fe', name: '철', mass: 55.845 },
    { atomicNumber: 27, symbol: 'Co', name: '코발트', mass: 58.933 },
    { atomicNumber: 28, symbol: 'Ni', name: '니켈', mass: 58.693 },
    { atomicNumber: 29, symbol: 'Cu', name: '구리', mass: 63.546 },
    { atomicNumber: 30, symbol: 'Zn', name: '아연', mass: 65.38 },
    { atomicNumber: 31, symbol: 'Ga', name: '갈륨', mass: 69.723 },
    { atomicNumber: 32, symbol: 'Ge', name: '게르마늄', mass: 72.63 },
    { atomicNumber: 33, symbol: 'As', name: '비소', mass: 74.922 },
    { atomicNumber: 34, symbol: 'Se', name: '셀레늄', mass: 78.96 },
    { atomicNumber: 35, symbol: 'Br', name: '브롬', mass: 79.904 },
    { atomicNumber: 36, symbol: 'Kr', name: '크립톤', mass: 83.798 },
    { atomicNumber: 37, symbol: 'Rb', name: '루비듐', mass: 85.468 },
    { atomicNumber: 38, symbol: 'Sr', name: '스트론튬', mass: 87.62 },
    { atomicNumber: 39, symbol: 'Y', name: '이트륨', mass: 88.906 },
    { atomicNumber: 40, symbol: 'Zr', name: '지르코늄', mass: 91.224 },
    { atomicNumber: 41, symbol: 'Nb', name: '니오븀', mass: 92.906 },
    { atomicNumber: 42, symbol: 'Mo', name: '몰리브덴', mass: 95.95 },
    { atomicNumber: 43, symbol: 'Tc', name: '테크네튬', mass: 98 },
    { atomicNumber: 44, symbol: 'Ru', name: '루테늄', mass: 101.07 },
    { atomicNumber: 45, symbol: 'Rh', name: '로듐', mass: 102.91 },
    { atomicNumber: 46, symbol: 'Pd', name: '팔라듐', mass: 106.42 },
    { atomicNumber: 47, symbol: 'Ag', name: '은', mass: 107.87 },
    { atomicNumber: 48, symbol: 'Cd', name: '카드뮴', mass: 112.41 },
    { atomicNumber: 49, symbol: 'In', name: '인듐', mass: 114.82 },
    { atomicNumber: 50, symbol: 'Sn', name: '주석', mass: 118.71 },
    { atomicNumber: 51, symbol: 'Sb', name: '안티모니', mass: 121.76 },
    { atomicNumber: 52, symbol: 'Te', name: '텔루륨', mass: 127.60 },
    { atomicNumber: 53, symbol: 'I', name: '아이오딘', mass: 126.90 },
    { atomicNumber: 54, symbol: 'Xe', name: '제논', mass: 131.29 },
    { atomicNumber: 55, symbol: 'Cs', name: '세슘', mass: 132.91 },
    { atomicNumber: 56, symbol: 'Ba', name: '바륨', mass: 137.33 },
    { atomicNumber: 57, symbol: 'La', name: '란타넘', mass: 138.91 },
    { atomicNumber: 58, symbol: 'Ce', name: '세륨', mass: 140.12 },
    { atomicNumber: 59, symbol: 'Pr', name: '프라세오디뮴', mass: 140.91 },
    { atomicNumber: 60, symbol: 'Nd', name: '네오디뮴', mass: 144.24 },
    { atomicNumber: 61, symbol: 'Pm', name: '프로메튬', mass: 145 },
    { atomicNumber: 62, symbol: 'Sm', name: '사마륨', mass: 150.36 },
    { atomicNumber: 63, symbol: 'Eu', name: '유로퓸', mass: 151.96 },
    { atomicNumber: 64, symbol: 'Gd', name: '가돌리늄', mass: 157.25 },
    { atomicNumber: 65, symbol: 'Tb', name: '터븀', mass: 158.93 },
    { atomicNumber: 66, symbol: 'Dy', name: '디스프로슘', mass: 162.50 },
    { atomicNumber: 67, symbol: 'Ho', name: '홀뮴', mass: 164.93 },
    { atomicNumber: 68, symbol: 'Er', name: '에르', mass: 167.26 },
    { atomicNumber: 69, symbol: 'Tm', name: '튤륨', mass: 168.93 },
    { atomicNumber: 70, symbol: 'Yb', name: '이터븀', mass: 173.05 },
    { atomicNumber: 71, symbol: 'Lu', name: '루테튬', mass: 174.97 },
    { atomicNumber: 72, symbol: 'Hf', name: '하프늄', mass: 178.49 },
    { atomicNumber: 73, symbol: 'Ta', name: '탄탈럼', mass: 180.95 },
    { atomicNumber: 74, symbol: 'W', name: '텅스텐', mass: 183.84 },
    { atomicNumber: 75, symbol: 'Re', name: '레늄', mass: 186.21 },
    { atomicNumber: 76, symbol: 'Os', name: '오스뮴', mass: 190.23 },
    { atomicNumber: 77, symbol: 'Ir', name: '이리듐', mass: 192.22 },
    { atomicNumber: 78, symbol: 'Pt', name: '백금', mass: 195.08 },
    { atomicNumber: 79, symbol: 'Au', name: '금', mass: 196.97 },
    { atomicNumber: 80, symbol: 'Hg', name: '수은', mass: 200.59 },
    { atomicNumber: 81, symbol: 'Tl', name: '탈륨', mass: 204.38 },
    { atomicNumber: 82, symbol: 'Pb', name: '납', mass: 207.2 },
    { atomicNumber: 83, symbol: 'Bi', name: '비스무트', mass: 208.98 },
    { atomicNumber: 84, symbol: 'Po', name: '폴로늄', mass: 209 },
    { atomicNumber: 85, symbol: 'At', name: '아스타틴', mass: 210 },
    { atomicNumber: 86, symbol: 'Rn', name: '라돈', mass: 222 },
    { atomicNumber: 87, symbol: 'Fr', name: '프랑슘', mass: 223 },
    { atomicNumber: 88, symbol: 'Ra', name: '라듐', mass: 226 },
    { atomicNumber: 89, symbol: 'Ac', name: '액티늄', mass: 227 },
    { atomicNumber: 90, symbol: 'Th', name: '토륨', mass: 232.04 },
    { atomicNumber: 91, symbol: 'Pa', name: '프로트액티늄', mass: 231.04 },
    { atomicNumber: 92, symbol: 'U', name: '우라늄', mass: 238.03 },
    { atomicNumber: 93, symbol: 'Np', name: '넵투늄', mass: 237 },
    { atomicNumber: 94, symbol: 'Pu', name: '플루토늄', mass: 244 },
];

// Simplified Stability Rules (Isotopes)
// Key: Atomic Number. Value: Array of Stable Mass Numbers
const STABLE_MASSES = {
    1: [1, 2], // H-1, H-2 (Deuterium). H-3 is unstable
    2: [3, 4], // He-3, He-4
    3: [6, 7],
    4: [9],
    5: [10, 11],
    6: [12, 13],
    7: [14, 15],
    8: [16, 17, 18],
    9: [19],
    10: [20, 21, 22],
    11: [23],
    12: [24, 25, 26],
};

const STATE = {
    protons: 0,
    neutrons: 0,
    electrons: 0,
    visualMode: 'orbit', // 'orbit' or 'cloud'
    quiz: { p: 0, n: 0, solved: false } // Quiz State
};

// DOM Elements
const nucleusContainer = document.querySelector('#nucleus-layer');
const orbitsContainer = document.querySelector('#orbits-layer');
const cloudContainer = document.querySelector('#cloud-layer');

const displayElementName = document.getElementById('display-name');
const displayAtomicNumber = document.getElementById('atomic-number');

const symbolMass = document.getElementById('symbol-mass');
const symbolAtomic = document.getElementById('symbol-atomic');
const symbolText = document.getElementById('symbol-text');
const symbolCharge = document.getElementById('symbol-charge');

const massNumberDisplay = document.getElementById('mass-number-display');
const netChargeDisplay = document.getElementById('net-charge-display');

const stabilityStatus = document.getElementById('stability-status');
const ionStatus = document.getElementById('ion-status');

const resetBtn = document.getElementById('reset-btn');

// Dragging State
let draggedType = null;
let activeDragElement = null;

// Periodic Table Layout Data (Simplified)
// Map Atomic Number to {row, col}
function getPeriodicPosition(z) {
    if (z === 1) return { r: 1, c: 1 };
    if (z === 2) return { r: 1, c: 18 };

    if (z >= 3 && z <= 10) return { r: 2, c: (z <= 4) ? z - 2 : z + 8 }; // Li(3)->c1, Be(4)->c2... B(5)->c13
    if (z >= 11 && z <= 18) return { r: 3, c: (z <= 12) ? z - 10 : z + 2 };

    if (z >= 19 && z <= 36) return { r: 4, c: z - 18 };
    if (z >= 37 && z <= 54) return { r: 5, c: z - 36 };
    if (z >= 55 && z <= 86) return { r: 6, c: (z <= 56) ? z - 54 : z - 54 + 0 }; // Cs(55)->1, Ba(56)->2. La-Lu(57-71) should be separate or inserted.

    // For simplicity in this grid:
    // Period 6: 55, 56, [57-71], 72-86.
    // Standard table puts 57-71 below.
    // Let's place Lanthanides in row 9, Actinides in row 10.
    if (z >= 57 && z <= 71) return { r: 9, c: z - 57 + 4 }; // Offset to align nicely? Usually start at col 3 (under group 3 space) but spread out. Let's say col 4-18.
    if (z >= 72 && z <= 86) return { r: 6, c: z - 71 + 3 }; // Hf(72) -> col 4. 

    if (z >= 87 && z <= 118) {
        // Period 7
        if (z <= 88) return { r: 7, c: z - 86 }; // Fr(87)->1, Ra(88)->2
        if (z >= 89 && z <= 103) return { r: 10, c: z - 89 + 4 }; // Actinides
        if (z >= 104) return { r: 7, c: z - 103 + 3 }; // Rf(104)->4
    }

    return { r: 1, c: 1 };
}

const periodicTableGrid = document.getElementById('periodic-table');

// Initialize
function init() {
    try {
        console.log("Initializing Atom Builder...");
        setupDragAndDrop();
        setupControls();
        createPeriodicTable();
        setupMissionSystem(); // Start Mission System
        setupQuiz(); // Start Quiz Game
        resetBtn.addEventListener('click', reset);
        updateAll();
        console.log("Initialization Complete.");
    } catch (e) {
        alert("시스템 초기화 오류:\n" + e.message + "\n" + e.stack);
        console.error(e);
    }
}

function setupControls() {
    // Minus/Plus Listeners
    document.getElementById('add-proton').addEventListener('click', () => addParticle('proton'));
    document.getElementById('remove-proton').addEventListener('click', () => removeParticle('proton'));

    document.getElementById('add-neutron').addEventListener('click', () => addParticle('neutron'));
    document.getElementById('remove-neutron').addEventListener('click', () => removeParticle('neutron'));

    document.getElementById('add-electron').addEventListener('click', () => addParticle('electron'));
    document.getElementById('remove-electron').addEventListener('click', () => removeParticle('electron'));

    // View Toggle
    document.getElementById('btn-view-orbit').addEventListener('click', () => setVisualMode('orbit'));
    document.getElementById('btn-view-cloud').addEventListener('click', () => setVisualMode('cloud'));

    // Educational Guide Modal
    const guideModal = document.getElementById('guide-modal');
    const btnGuide = document.getElementById('btn-guide');
    const btnCloseGuide = document.getElementById('btn-close-guide');

    if (btnGuide && guideModal && btnCloseGuide) {
        btnGuide.addEventListener('click', () => {
            guideModal.style.display = 'flex';
        });
        btnCloseGuide.addEventListener('click', () => {
            guideModal.style.display = 'none';
        });
        // Click outside to close
        guideModal.addEventListener('click', (e) => {
            if (e.target === guideModal) {
                guideModal.style.display = 'none';
            }
        });
    }

    // Challenge - Deprecated in favor of Mission System
    // document.getElementById('btn-new-challenge').addEventListener('click', generateChallenge);
}

function setVisualMode(mode) {
    STATE.visualMode = mode;

    // UI Update
    document.getElementById('btn-view-orbit').classList.toggle('active', mode === 'orbit');
    document.getElementById('btn-view-cloud').classList.toggle('active', mode === 'cloud');

    renderVisuals();
}

// Periodic Table Logic
function getPeriodicPosition(n) {
    // Period 1
    if (n === 1) return { r: 1, c: 1 };
    if (n === 2) return { r: 1, c: 18 };

    // Period 2 (3-10)
    if (n >= 3 && n <= 10) {
        if (n <= 4) return { r: 2, c: n - 2 }; // 3->1, 4->2
        return { r: 2, c: n + 8 }; // 5->13 ... 10->18
    }

    // Period 3 (11-18)
    if (n >= 11 && n <= 18) {
        if (n <= 12) return { r: 3, c: n - 10 }; // 11->1, 12->2
        return { r: 3, c: n }; // 13->13 ... 18->18
    }

    // Period 4 (19-36)
    if (n >= 19 && n <= 36) {
        return { r: 4, c: n - 18 }; // 19->1 ... 36->18
    }

    // Period 5 (37-54)
    if (n >= 37 && n <= 54) {
        return { r: 5, c: n - 36 }; // 37->1 ... 54->18
    }

    // Period 6 (55-86)
    // 55(Cs)->1, 56(Ba)->2
    // 57-71 (Lanthanides) -> Row 8 (custom), Cols 3-17? Or separate. 
    // Standard PT puts them below. Let's put them in Row 8 for display.
    // 72(Hf)->4 ... 86(Rn)->18
    if (n >= 55 && n <= 86) {
        if (n === 55) return { r: 6, c: 1 };
        if (n === 56) return { r: 6, c: 2 };
        if (n >= 57 && n <= 71) return { r: 8, c: n - 54 }; // Lanthanides row
        return { r: 6, c: n - 68 }; // 72->4 ... 86->18
    }

    // Period 7 (87+)
    // 87(Fr)->1, 88(Ra)->2
    // 89-103 (Actinides) -> Row 9
    if (n >= 87) {
        if (n === 87) return { r: 7, c: 1 };
        if (n === 88) return { r: 7, c: 2 };
        if (n >= 89 && n <= 103) return { r: 9, c: n - 86 }; // Actinides row
        return { r: 7, c: n - 100 }; // 104->4 (if we went that high)
    }

    return { r: 10, c: 1 }; // Default
}

function createPeriodicTable() {
    if (!periodicTableGrid) {
        console.error("Critical Error: 'periodic-table' element not found in DOM.");
        alert("오류: 주기율표 요소를 찾을 수 없습니다.");
        return;
    }
    periodicTableGrid.innerHTML = '';

    ELEMENTS.forEach(el => {
        if (el.atomicNumber === 0) return;

        const cell = document.createElement('div');
        cell.className = 'pt-cell';
        cell.id = `pt-${el.atomicNumber}`;

        // Uses our new accurate position logic
        const pos = getPeriodicPosition(el.atomicNumber);

        // Adjust for Lanthanides/Actinides visual separation if needed
        // Our logic puts them in Row 8/9.

        cell.style.gridColumn = pos.c;
        cell.style.gridRow = pos.r;

        // Styles for Lanthanides/Actinides to distinct them?
        if (pos.r >= 8) {
            cell.style.marginTop = '10px'; // Visual break
            cell.classList.add('pt-inner-transition');
        }

        cell.innerHTML = `
            <span class="pt-number">${el.atomicNumber}</span>
            <div class="pt-symbol">${el.symbol}</div>
        `;

        periodicTableGrid.appendChild(cell);
    });
}

function highlightElement(z) {
    // Remove active class
    const prev = periodicTableGrid.querySelector('.active');
    if (prev) prev.classList.remove('active');

    if (z > 0 && z <= 94) {
        const current = document.getElementById(`pt-${z}`);
        if (current) {
            current.classList.add('active');
            // Smooth scroll into view if out of bounds (though usually it fits)
            // But 'nearest' avoids jumping if already visible
            current.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });
        }
    }
}

function reset() {
    STATE.protons = 0;
    STATE.neutrons = 0;
    STATE.electrons = 0;
    resetMissions(); // Reset mission progress
    updateAll();
}

// Logic
function getElementData(p) {
    if (p <= 0) return ELEMENTS[0];
    if (p >= ELEMENTS.length) return ELEMENTS[ELEMENTS.length - 1]; // Cap at max defined
    return ELEMENTS[p];
}

function updateAll() {
    const elData = getElementData(STATE.protons);
    const massNumber = STATE.protons + STATE.neutrons;
    const charge = STATE.protons - STATE.electrons;

    // Update Text info
    displayElementName.textContent = STATE.protons === 0 ? '원자를 만들어보세요' : elData.name;
    displayAtomicNumber.textContent = STATE.protons;

    symbolMass.textContent = massNumber;
    symbolAtomic.textContent = STATE.protons;
    symbolText.textContent = STATE.protons === 0 ? '-' : elData.symbol;

    // Charge String
    let chargeStr = '0';
    if (charge > 0) chargeStr = '+' + charge;
    if (charge < 0) chargeStr = '' + charge;
    symbolCharge.textContent = chargeStr;
    netChargeDisplay.textContent = chargeStr;

    // Styling Charge
    netChargeDisplay.className = 'stat-value ' + (charge > 0 ? 'charge-positive' : (charge < 0 ? 'charge-negative' : 'charge-neutral'));

    // Update Balance Scale
    const scaleMarker = document.getElementById('charge-scale-marker');
    // Center is 50%. Each charge unit moves it by, say, 5%?
    // Max charge likely +/- 10 reasonable.
    let scalePos = 50 + (charge * 5);
    if (scalePos < 5) scalePos = 5;
    if (scalePos > 95) scalePos = 95;
    scaleMarker.style.left = `${scalePos}%`;
    scaleMarker.style.borderColor = (charge === 0) ? '#6b7280' : ((charge > 0) ? '#ef4444' : '#3b82f6');

    massNumberDisplay.textContent = massNumber;

    // Status: Ion vs Neutral
    let ionTooltipMsg = '';
    if (STATE.protons === 0) {
        ionStatus.textContent = '-';
        ionStatus.style.background = '#e5e7eb';
        ionStatus.style.color = '#6b7280';
        ionTooltipMsg = '양성자를 추가하여 원자를 만들어보세요.';
    } else if (charge === 0) {
        ionStatus.textContent = '중성 원자';
        ionStatus.style.background = '#d1fae5';
        ionStatus.style.color = '#065f46';
        ionTooltipMsg = '양성자(+)와 전자(-)의 개수가 같아 전하가 0입니다.';
    } else {
        ionStatus.textContent = charge > 0 ? '양의 이온 (+)' : '음의 이온 (-)';
        ionStatus.style.background = charge > 0 ? '#fee2e2' : '#dbeafe';
        ionStatus.style.color = charge > 0 ? '#991b1b' : '#1e40af';
        if (charge > 0) {
            ionTooltipMsg = `양성자가 전자보다 ${charge}개 더 많습니다.`;
        } else {
            ionTooltipMsg = `전자가 양성자보다 ${Math.abs(charge)}개 더 많습니다.`;
        }
    }
    document.getElementById('tooltip-ion-text').textContent = ionTooltipMsg;

    // Status: Stability
    let stabilityTooltipMsg = '';
    if (STATE.protons === 0) {
        stabilityStatus.textContent = '-';
        stabilityStatus.style.background = '#e5e7eb';
        stabilityStatus.style.color = '#6b7280';
        stabilityTooltipMsg = '원자핵을 구성해보세요.';
    } else {
        const stableList = STABLE_MASSES[STATE.protons] || [];
        let isStable = false;
        if (STATE.protons <= 12) {
            isStable = stableList.includes(massNumber);
        } else {
            isStable = (STATE.neutrons >= STATE.protons && STATE.neutrons <= STATE.protons * 1.5);
        }

        if (isStable) {
            stabilityStatus.textContent = '안정';
            stabilityStatus.style.background = '#d1fae5';
            stabilityStatus.style.color = '#065f46';
            stabilityTooltipMsg = '양성자와 중성자의 비율이 안정적입니다.';
        } else {
            stabilityStatus.textContent = '불안정';
            stabilityStatus.style.background = '#fef3c7'; // Yellow/Orange
            stabilityStatus.style.color = '#92400e';
            // Simple Reason Logic
            if (STATE.neutrons < STATE.protons) {
                stabilityTooltipMsg = '중성자가 부족하여 핵이 불안정합니다. 중성자를 더해보세요.';
            } else if (STATE.neutrons > STATE.protons * 1.5) {
                stabilityTooltipMsg = '중성자가 너무 많아 불안정합니다.';
            } else {
                stabilityTooltipMsg = '자연계에서 흔하지 않은 동위원소 형태입니다.';
            }
        }
    }
    document.getElementById('tooltip-stability-text').textContent = stabilityTooltipMsg;

    // Hint Logic
    updateHints(charge, STATE.protons, STATE.neutrons);

    highlightElement(STATE.protons); // NEW

    // Check for > 94 limit
    if (STATE.protons > 94) {
        displayElementName.textContent = '실험실 합성 원소';
        // Show alert only once? Or just update UI to show warning.
        // User requested: "experimentally synthesized, cannot practice."
        const warning = '94번(플루토늄)을 넘어가면 실험실에서\n합성으로만 생성 가능합니다.\n이 시뮬레이터에서는 실습할 수 없습니다.';

        // Show alert
        setTimeout(() => alert(warning), 10);

        // Revert 
        STATE.protons--;
        // Recalculate without alert by setting flag? 
        // Or simply call updateAll again recursively may stack overflow if logic is flawed.
        // Better: Just fix state and re-render.
        // But we need to ensure we don't loop.
        // Let's modify addParticle instead? 
        // Reverting state manually here and returning prevents loop if we don't call updateAll again improperly.

        // However, we need to update display back to 94.
        // So we call updateAll() again.
        // Since protons is now 94, it won't hit this block.
        updateAll();
        return;
    }

    renderVisuals();
}

// Mission System
// Extended Mission Pool
const MISSION_POOL = [
    // Level 1: Basics (H - Be)
    { id: 'pool_1', title: '수소(H) 원자', target: { p: 1, n: 0, e: 1 }, desc: '가장 간단한 원자인 수소를 만드세요.' },
    { id: 'pool_2', title: '중수소(D)', target: { p: 1, n: 1, e: 1 }, desc: '질량수 2인 수소 동위원소를 만드세요.' },
    { id: 'pool_3', title: '수소 음이온(H-)', target: { p: 1, n: 0, e: 2 }, desc: '전자가 하나 더 많은 수소 이온을 만드세요.' },
    { id: 'pool_4', title: '헬륨(He-3)', target: { p: 2, n: 1, e: 2 }, desc: '가벼운 헬륨 동위원소를 만드세요.' },
    { id: 'pool_5', title: '헬륨(He-4)', target: { p: 2, n: 2, e: 2 }, desc: '안정한 헬륨 원자를 만드세요.' },
    { id: 'pool_6', title: '리튬(Li-7)', target: { p: 3, n: 4, e: 3 }, desc: '가장 흔한 리튬 동위원소를 만드세요.' },
    { id: 'pool_7', title: '리튬 양이온(Li+)', target: { p: 3, n: 4, e: 2 }, desc: '전자를 잃은 리튬 이온을 만드세요.' },
    { id: 'pool_8', title: '베릴륨(Be-9)', target: { p: 4, n: 5, e: 4 }, desc: '안정한 베릴륨 원자를 만드세요.' },

    // Level 2: CNO Group
    { id: 'pool_9', title: '탄소(C-12)', target: { p: 6, n: 6, e: 6 }, desc: '생명의 기초인 탄소를 만드세요.' },
    { id: 'pool_10', title: '탄소(C-13)', target: { p: 6, n: 7, e: 6 }, desc: '무거워진 탄소 동위원소를 만드세요.' },
    { id: 'pool_11', title: '탄소(C-14)', target: { p: 6, n: 8, e: 6 }, desc: '방사성 탄소 동위원소를 만드세요.' },
    { id: 'pool_12', title: '질소(N-14)', target: { p: 7, n: 7, e: 7 }, desc: '대기의 주성분인 질소를 만드세요.' },
    { id: 'pool_13', title: '산소(O-16)', target: { p: 8, n: 8, e: 8 }, desc: '호흡에 필요한 산소 원자를 만드세요.' },
    { id: 'pool_14', title: '산화 이온(O^2-)', target: { p: 8, n: 8, e: 10 }, desc: '전자가 2개 더 많은 산소 이온을 만드세요.' },
    { id: 'pool_15', title: '플루오린(F-19)', target: { p: 9, n: 10, e: 9 }, desc: '반응성이 큰 플루오린을 만드세요.' },
    { id: 'pool_16', title: '플루오린화 이온(F-)', target: { p: 9, n: 10, e: 10 }, desc: '안정한 옥텟을 이룬 플루오린 이온을 만드세요.' },
    { id: 'pool_17', title: '네온(Ne-20)', target: { p: 10, n: 10, e: 10 }, desc: '비활성 기체인 네온을 만드세요.' },

    // Level 3: Na - Ca
    { id: 'pool_18', title: '나트륨(Na-23)', target: { p: 11, n: 12, e: 11 }, desc: '소금의 구성 성분인 나트륨을 만드세요.' },
    { id: 'pool_19', title: '나트륨 이온(Na+)', target: { p: 11, n: 12, e: 10 }, desc: '양이온이 된 나트륨을 만드세요.' },
    { id: 'pool_20', title: '마그네슘(Mg-24)', target: { p: 12, n: 12, e: 12 }, desc: '가벼운 금속 마그네슘을 만드세요.' },
    { id: 'pool_21', title: '마그네슘 이온(Mg^2+)', target: { p: 12, n: 12, e: 10 }, desc: '전자를 2개 잃은 마그네슘 이온을 만드세요.' },
    { id: 'pool_22', title: '알루미늄(Al-27)', target: { p: 13, n: 14, e: 13 }, desc: '흔한 금속인 알루미늄을 만드세요.' },
    { id: 'pool_23', title: '규소(Si-28)', target: { p: 14, n: 14, e: 14 }, desc: '반도체의 원료인 규소를 만드세요.' },
    { id: 'pool_24', title: '인(P-31)', target: { p: 15, n: 16, e: 15 }, desc: 'DNA의 구성 성분인 인을 만드세요.' },
    { id: 'pool_25', title: '황(S-32)', target: { p: 16, n: 16, e: 16 }, desc: '노란색 고체 황을 만드세요.' },
    { id: 'pool_26', title: '황화 이온(S^2-)', target: { p: 16, n: 16, e: 18 }, desc: '아르곤과 같은 전자 배치를 가진 황화 이온을 만드세요.' },
    { id: 'pool_27', title: '염소(Cl-35)', target: { p: 17, n: 18, e: 17 }, desc: '소독제에 쓰이는 염소를 만드세요.' },
    { id: 'pool_28', title: '염소(Cl-37)', target: { p: 17, n: 20, e: 17 }, desc: '무거운 염소 동위원소를 만드세요.' },
    { id: 'pool_29', title: '아르곤(Ar-40)', target: { p: 18, n: 22, e: 18 }, desc: '공기 중에 존재하는 아르곤을 만드세요.' }
];

let activeMissions = []; // Currently displayed missions
let activeMissionId = null;

function generateMissions() {
    // Pick 5 random missions
    // Shuffle pool
    const shuffled = [...MISSION_POOL].sort(() => 0.5 - Math.random());
    // Take first 5
    activeMissions = shuffled.slice(0, 5).map(m => ({
        ...m,
        completed: false // Reset completion state for new instance
    }));
    // Sort by Atomic Number (target.p) for nicer display?
    activeMissions.sort((a, b) => a.target.p - b.target.p);

    renderMissionList();

    // Select first one or none? 
    // Clear selection
    activeMissionId = null;
    document.getElementById('active-mission-panel').style.display = 'none';
}

function refreshMissions() {
    if (confirm('현재 미션 목록을 버리고 새로운 미션을 받으시겠습니까?')) {
        generateMissions();
    }
}

function setupTabs() {
    console.log("Setting up tabs...");
    const tabs = document.querySelectorAll('.tab-btn');
    if (tabs.length === 0) {
        console.error("No tabs found!");
    }
    tabs.forEach(btn => {
        btn.addEventListener('click', () => {
            try {
                const tabId = btn.getAttribute('data-tab');
                console.log('Switching to tab:', tabId);

                // Remove active
                document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
                document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));

                // Set active
                btn.classList.add('active');
                const content = document.getElementById(tabId);
                if (content) {
                    content.classList.add('active');
                } else {
                    console.error(`Tab content #${tabId} not found!`);
                }
            } catch (e) {
                console.error("Tab switch error:", e);
            }
        });
    });
}

// Replaces renderMissionList to use activeMissions
function renderMissionList() {
    const list = document.getElementById('mission-list');
    list.innerHTML = '';

    activeMissions.forEach(m => {
        const item = document.createElement('div');
        item.className = 'mission-item';
        item.innerHTML = `
            <div class="mission-title">${m.title}</div>
            <div class="mission-check">✔</div>
        `;
        item.addEventListener('click', () => startMission(m.id));
        if (m.completed) item.classList.add('completed');
        if (activeMissionId === m.id) item.classList.add('active');
        item.dataset.id = m.id;
        list.appendChild(item);
    });
}

function startMission(id) {
    activeMissionId = id;

    // UI Update
    document.querySelectorAll('.mission-item').forEach(item => {
        item.classList.toggle('active', item.dataset.id === id);
    });

    const mission = activeMissions.find(m => m.id === id);
    if (!mission) return; // Error safety

    const panel = document.getElementById('active-mission-panel');
    const desc = document.getElementById('active-mission-desc');
    const feedback = document.getElementById('mission-feedback');

    panel.style.display = 'block';
    desc.textContent = mission.desc;
    feedback.style.display = 'none';
    feedback.className = 'mission-feedback';
}

function checkMission() {
    if (!activeMissionId) return;
    const mission = activeMissions.find(m => m.id === activeMissionId);
    if (!mission) return;

    // Diagnostic Logic
    const currentP = STATE.protons;
    const currentN = STATE.neutrons;
    const currentE = STATE.electrons;
    const t = mission.target;

    const errors = [];

    // check Element
    if (currentP !== t.p) {
        errors.push(`원소 종류가 다릅니다. (현재 양성자: ${currentP}, 목표: ${t.p})`);
    }
    // check Mass
    if (currentN !== t.n) {
        if (currentP === t.p) {
            const diff = t.n - currentN;
            errors.push(`동위원소 상태가 다릅니다. 중성자가 ${Math.abs(diff)}개 ${diff > 0 ? '부족합니다' : '많습니다'}.`);
        } else {
            errors.push(`중성자 개수가 다릅니다. (현재: ${currentN}, 목표: ${t.n})`);
        }
    }
    // check Electron/Charge
    if (currentE !== t.e) {
        const diff = t.e - currentE;
        errors.push(`전자 개수가 다릅니다. ${Math.abs(diff)}개 ${diff > 0 ? '더 필요합니다' : '줄여야 합니다'}.`);
    }

    const feedback = document.getElementById('mission-feedback');
    feedback.style.display = 'block';

    if (errors.length === 0) {
        feedback.textContent = '축하합니다! 미션을 성공적으로 완료했습니다. 🎉';
        feedback.className = 'mission-feedback success';
        mission.completed = true;
        renderMissionList(); // update checkmark
        // Confetti?
    } else {
        feedback.innerHTML = '<strong>아쉬워요! 다시 확인해보세요:</strong><br>' + errors.join('<br>');
        feedback.className = 'mission-feedback error';
    }
}

function resetMissions() {
    // Keep current list, but reset completion
    activeMissions.forEach(m => m.completed = false);
    document.getElementById('mission-feedback').style.display = 'none';
    renderMissionList();
}

// Init Hook for New System
function setupMissionSystem() {
    setupTabs();
    generateMissions(); // Initial generation
    document.getElementById('btn-check-mission').addEventListener('click', checkMission);
    document.getElementById('btn-refresh-missions').addEventListener('click', refreshMissions);
}

// Hint System (Legacy / Global)
function updateHints(charge, p, n) {
    const hintPanel = document.getElementById('hint-panel');
    const hintText = document.getElementById('hint-text');
    let message = '';

    if (p > 0 && n === 0) {
        message = '중성자가 없으면 원자핵이 서로 밀어내어 불안정합니다. 중성자를 추가해보세요.';
    } else if (p > 0 && Math.abs(charge) > 3) {
        // High charge
        message = '전하량이 너무 큽니다. ' + (charge > 0 ? '전자를 추가하여' : '전자를 제거하거나 양성자를 더하여') + ' 중성 원자를 만들어보세요.';
    } else if (p > 2 && n < p) {
        // General instability rule for larger atoms
        message = '보통 양성자보다 중성자가 같거나 조금 더 많아야 안정합니다.';
    }

    // Add periodic table hint if just started?
    if (p === 0) {
        message = '양성자를 추가하여 첫 번째 원소인 수소를 만들어보세요.';
    }

    if (message) {
        hintText.textContent = message;
        hintPanel.style.display = 'block';
    } else {
        hintPanel.style.display = 'none';
    }
}

function renderVisuals() {
    renderNucleus();

    if (STATE.visualMode === 'orbit') {
        orbitsContainer.style.display = 'block';
        if (cloudContainer) cloudContainer.style.display = 'none';
        renderOrbits();
    } else {
        orbitsContainer.style.display = 'none';
        if (cloudContainer) {
            cloudContainer.style.display = 'flex';
            renderCloud();
        }
    }
}

function renderCloud() {
    if (!cloudContainer) return;
    cloudContainer.innerHTML = '';

    if (STATE.electrons === 0) return;

    const e = STATE.electrons;
    const cloud = document.createElement('div');
    cloud.className = 'electron-cloud';

    // Size logic: Base 150px + 10px per electron, Max ~ 500px
    let size = 150 + (e * 15);
    if (size > 550) size = 550;

    cloud.style.width = `${size}px`;
    cloud.style.height = `${size}px`;

    // Animate color/opacity based on density?
    // Handled by CSS for now, but we could add data attributes.

    cloudContainer.appendChild(cloud);
}

// Logic for removal
function removeParticle(type) {
    if (type === 'proton' && STATE.protons > 0) STATE.protons--;
    if (type === 'neutron' && STATE.neutrons > 0) STATE.neutrons--;
    if (type === 'electron' && STATE.electrons > 0) STATE.electrons--;
    updateAll();
}

function renderNucleus() {
    nucleusContainer.innerHTML = '<div class="nucleus-center-marker">+</div>';

    // Create combined array ensuring distinct objects for animation matching if we were advanced, 
    // but for simple render just rebuild.
    const protons = Array(STATE.protons).fill('proton');
    const neutrons = Array(STATE.neutrons).fill('neutron');
    const particles = [...protons, ...neutrons];

    // Shuffle for random mix
    // Use a seed-like sort to keep protons/neutrons somewhat stable? No, random is fine for "buzzing" nucleus feel or just re-render.
    // To minimize jitter, we could separate P and N lists or just shuffle once.
    particles.sort(() => Math.random() - 0.5);

    particles.forEach((type, idx) => {
        const div = document.createElement('div');
        div.className = `nucleus-particle particle ${type}`;

        // Random layout
        const total = particles.length;
        // Adjust radius for larger nuclei
        const rMax = Math.sqrt(total) * 4 + 10;
        const r = Math.sqrt(Math.random()) * rMax;
        const theta = Math.random() * 2 * Math.PI;

        const x = r * Math.cos(theta);
        const y = r * Math.sin(theta);

        div.style.left = `calc(50% + ${x}px)`;
        div.style.top = `calc(50% + ${y}px)`;
        div.style.transform = 'translate(-50%, -50%)';
        // Make particles smaller for large atoms to fit
        const pSize = total > 50 ? 16 : 24;
        div.style.width = `${pSize}px`;
        div.style.height = `${pSize}px`;
        div.style.cursor = 'pointer';

        // Click to remove
        div.addEventListener('click', (e) => {
            e.stopPropagation(); // Prevent bubbling if needed
            removeParticle(type);
        });

        nucleusContainer.appendChild(div);
    });
}

function renderOrbits() {
    orbitsContainer.innerHTML = '';

    // Expanded shells for up to 94+
    // Capacities: 2, 8, 18, 32, 50, 72, 98
    const shells = [2, 8, 18, 32, 50, 72, 98];
    const electrons = STATE.electrons;

    let eRemaining = electrons;
    let shellIndex = 0;

    while (eRemaining > 0 && shellIndex < shells.length) {
        const capacity = shells[shellIndex];
        const count = Math.min(eRemaining, capacity);

        // Ring
        const ring = document.createElement('div');
        ring.className = 'orbit-ring';
        // Adjust spacing for many shells
        const size = 160 + (shellIndex * 50);
        ring.style.width = `${size}px`;
        ring.style.height = `${size}px`;
        orbitsContainer.appendChild(ring);

        // Electrons
        for (let i = 0; i < count; i++) {
            const e = document.createElement('div');
            e.className = 'particle electron electron-on-orbit';
            e.style.cursor = 'pointer';

            const angle = (360 / count) * i - 90;
            const radius = size / 2;
            const x = radius * Math.cos(angle * Math.PI / 180);
            const y = radius * Math.sin(angle * Math.PI / 180);

            e.style.left = `calc(50% + ${x}px)`;
            e.style.top = `calc(50% + ${y}px)`;
            e.style.transform = 'translate(-50%, -50%)';

            e.addEventListener('click', (ev) => {
                ev.stopPropagation();
                removeParticle('electron');
            });

            orbitsContainer.appendChild(e);
        }

        eRemaining -= count;
        shellIndex++;
    }
}


// Drag and Drop Logic
function setupDragAndDrop() {
    const buckets = [
        { id: 'source-proton', type: 'proton' },
        { id: 'source-neutron', type: 'neutron' },
        { id: 'source-electron', type: 'electron' }
    ];

    buckets.forEach(b => {
        const el = document.getElementById(b.id);
        el.addEventListener('dragstart', (e) => {
            draggedType = b.type;
            e.dataTransfer.setData('text/plain', b.type);
            e.dataTransfer.effectAllowed = 'copy';
        });
    });

    const dropZone = document.getElementById('atom-drop-zone');

    dropZone.addEventListener('dragover', (e) => {
        e.preventDefault(); // Allow drop
        e.dataTransfer.dropEffect = 'copy';
    });

    dropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        const type = e.dataTransfer.getData('text/plain');
        if (type) addParticle(type);
    });

    // Click to add (accessibility/mobile friendly alternative)
    buckets.forEach(b => {
        const el = document.getElementById(b.id);
        el.addEventListener('click', () => {
            addParticle(b.type);
        });
    });
}

function addParticle(type) {
    if (type === 'proton') STATE.protons++;
    if (type === 'neutron') STATE.neutrons++;
    if (type === 'electron') STATE.electrons++;
    updateAll();
}

// Quiz Game Logic
function setupQuiz() {
    generateQuiz();

    document.getElementById('btn-submit-quiz').addEventListener('click', checkQuizAnswer);
    document.getElementById('btn-next-quiz').addEventListener('click', () => {
        generateQuiz();
        document.getElementById('quiz-feedback').style.display = 'none';
        document.getElementById('btn-next-quiz').style.display = 'none';
        document.getElementById('quiz-answer').value = '';
    });
    // Enter key
    document.getElementById('quiz-answer').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') checkQuizAnswer();
    });
}

function generateQuiz() {
    // Random P: 1 to 20
    const p = Math.floor(Math.random() * 20) + 1;
    // Random N: Stable-ish range
    const n = Math.floor(Math.random() * 3) + p;

    // Random Type: 'mass' or 'name' (50% chance each)
    const type = Math.random() < 0.5 ? 'mass' : 'name';

    STATE.quiz.p = p;
    STATE.quiz.n = n;
    STATE.quiz.type = type;
    STATE.quiz.solved = false;

    document.getElementById('quiz-p').textContent = p;
    document.getElementById('quiz-n').textContent = n;

    // Update UI based on type
    const qText = document.getElementById('quiz-question-text');
    const input = document.getElementById('quiz-answer');

    if (type === 'mass') {
        qText.textContent = '질량수';
        input.placeholder = '숫자';
        input.style.width = '80px';
    } else {
        qText.textContent = '원소 이름';
        input.placeholder = '예: 수소';
        input.style.width = '120px';
    }
}

function checkQuizAnswer() {
    if (STATE.quiz.solved) return;

    const input = document.getElementById('quiz-answer');
    const val = input.value.trim();
    const fb = document.getElementById('quiz-feedback');
    const btnNext = document.getElementById('btn-next-quiz');

    fb.style.display = 'block';

    let isCorrect = false;
    let correctMsg = "";

    if (STATE.quiz.type === 'mass') {
        const numVal = parseInt(val);
        const correct = STATE.quiz.p + STATE.quiz.n;
        if (numVal === correct) {
            isCorrect = true;
            correctMsg = `정답입니다! 🎉 (양성자 ${STATE.quiz.p} + 중성자 ${STATE.quiz.n} = 질량수 ${correct})`;
        } else {
            fb.textContent = "오답입니다. 다시 계산해보세요. (힌트: 양성자 수 + 중성자 수)";
            fb.className = 'quiz-feedback wrong';
            return;
        }
    } else {
        // Name Check
        const elData = getElementData(STATE.quiz.p);
        const correctName = elData.name;
        if (val === correctName) {
            isCorrect = true;
            correctMsg = `정답입니다! 🎉 ${STATE.quiz.p}번 원소는 '${correctName}'입니다.`;
        } else {
            fb.textContent = `오답입니다. 양성자 ${STATE.quiz.p}개인 원소의 이름은 무엇일까요?`;
            fb.className = 'quiz-feedback wrong';
            return;
        }
    }

    if (isCorrect) {
        fb.textContent = correctMsg;
        fb.className = 'quiz-feedback correct';
        STATE.quiz.solved = true;
        btnNext.style.display = 'inline-block';
    }
}

// Start
init();
