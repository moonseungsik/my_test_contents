// Initialize Global Namespace
window.MoonGame = {
    Crater: null,
    Reveal: null,
    Drive: null,
    Puzzle: null
};

document.addEventListener('DOMContentLoaded', () => {
    console.log('Moon Exploration Suite Initialized 🚀');

    // Tab Navigation Logic
    const tabs = document.querySelectorAll('.tab-btn');
    const contents = document.querySelectorAll('.tab-content');

    // Initialize first tab if needed
    if (window.MoonGame.Crater && window.MoonGame.Crater.init) {
        window.MoonGame.Crater.init();
    }

    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            // Remove active class from all
            tabs.forEach(t => t.classList.remove('active'));
            contents.forEach(c => c.classList.remove('active'));

            // Add active class to clicked
            tab.classList.add('active');
            const targetId = tab.dataset.target;
            document.getElementById(targetId).classList.add('active');

            // Handle Game Loop Switching
            handleTabSwitch(targetId);
        });
    });

    // --- Sound System (Placeholder) ---
    const soundToggle = document.getElementById('btn-sound-toggle');
    let soundEnabled = true;

    if (soundToggle) {
        soundToggle.addEventListener('click', () => {
            soundEnabled = !soundEnabled;
            soundToggle.textContent = soundEnabled ? '🔊' : '🔇';
            // TODO: Mute actual audio context if implemented
        });
    }

    // --- Game Guide System ---
    const guideData = {
        crater: {
            title: "☄️ 크레이터 연구소 가이드",
            html: `
                <div class="guide-step"><span class="guide-icon">🖱️</span><span><b>마우스 클릭:</b> 원하는 위치에 운석을 떨어뜨려 보세요.</span></div>
                <div class="guide-step"><span class="guide-icon">💻</span><span><b>설정 조절:</b> 오른쪽 패널에서 운석의 <b>크기</b>와 <b>밀도</b>를 조절할 수 있습니다.</span></div>
                <div class="guide-step"><span class="guide-icon">📐</span><span><b>실험 목표:</b> 조건에 따라 크레이터의 모양과 깊이가 어떻게 달라지는지 관찰해보세요!</span></div>
                <div class="guide-step"><span class="guide-icon">🌍</span><span><b>지구 vs 달:</b> '지구로 이동' 버튼을 눌러 중력 차이를 체험해보세요.</span></div>
            `
        },
        reveal: {
            title: "🔦 달의 비밀 지도 가이드",
            html: `
                <div class="guide-step"><span class="guide-icon">🪙</span><span><b>동전 긁기:</b> 마우스로 회색 덮개를 긁어내면 숨겨진 달의 모습이 나타납니다.</span></div>
                <div class="guide-step"><span class="guide-icon">🔦</span><span><b>손전등 모드:</b> 어두운 곳을 비춰보는 느낌으로 탐험할 수도 있습니다.</span></div>
                <div class="guide-step"><span class="guide-icon">💯</span><span><b>완성 도전:</b> 70% 이상 긁어내면 '완성' 도장을 받을 수 있습니다!</span></div>
            `
        },
        drive: {
            title: "🚙 달구지 레이싱 가이드",
            html: `
                <div class="guide-step"><span class="guide-icon">⌨️</span><span><b>조작법:</b> 방향키 <b>[→]</b> 가속, <b>[←]</b> 브레이크/후진</span></div>
                <div class="guide-step"><span class="guide-icon">⛽</span><span><b>연료 관리:</b> 너무 빨리 달리면 연료가 빨리 닳아요. <b>파란색 젤리</b>를 먹어 연료를 채우세요!</span></div>
                <div class="guide-step"><span class="guide-icon">🪨</span><span><b>장애물 조심:</b>돌부리에 부딪히면 연료가 줄어듭니다. 점프나 감속으로 피하세요.</span></div>
                <div class="guide-step"><span class="guide-icon">🏁</span><span><b>목표:</b> 연료가 떨어지기 전에 결승선까지 도착하세요!</span></div>
            `
        },
        puzzle: {
            title: "🧩 달 조각 퍼즐 가이드",
            html: `
                <div class="guide-step"><span class="guide-icon">🖱️</span><span><b>드래그 앤 드롭:</b> 왼쪽의 퍼즐 조각을 끌어서 달 그림 위의 알맞은 위치에 놓으세요.</span></div>
                <div class="guide-step"><span class="guide-icon">🧲</span><span><b>자석 효과:</b> 정답 위치 근처에 가면 조각이 '착!' 하고 붙습니다.</span></div>
                <div class="guide-step"><span class="guide-icon">📚</span><span><b>지식 습득:</b> 퍼즐을 맞추면 그 지형(크레이터, 바다)의 이름과 설명을 배울 수 있습니다.</span></div>
            `
        }
    };

    const guideModal = document.getElementById('guide-modal');
    const guideTitle = document.getElementById('guide-title');
    const guideBody = document.getElementById('guide-body');
    const closeGuideBtn = document.getElementById('btn-close-guide');

    // Open Guide
    document.querySelectorAll('.btn-guide').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const mode = e.target.dataset.mode;
            if (guideData[mode]) {
                guideTitle.innerText = guideData[mode].title;
                guideBody.innerHTML = guideData[mode].html;
                guideModal.classList.remove('hidden');
            }
        });
    });

    // Close Guide
    if (closeGuideBtn) {
        closeGuideBtn.addEventListener('click', () => {
            guideModal.classList.add('hidden');
        });
    }

    // click outside to close
    window.addEventListener('click', (e) => {
        if (e.target === guideModal) {
            guideModal.classList.add('hidden');
        }
    });

    // Force initial resize if starting on crater tab
    setTimeout(() => {
        if (window.MoonGame.Crater && window.MoonGame.Crater.handleResize) {
            window.MoonGame.Crater.handleResize();
        }
    }, 100);
});

function handleTabSwitch(targetId) {
    // 1. Crater Lab
    if (targetId === 'tab-crater' && window.MoonGame.Crater) {
        if (window.MoonGame.Crater.init) window.MoonGame.Crater.init();
        window.MoonGame.Crater.resume();
        if (window.MoonGame.Crater.handleResize) {
            setTimeout(() => window.MoonGame.Crater.handleResize(), 50);
        }
    }
    // 2. Reveal (Secret Map)
    else if (targetId === 'tab-reveal' && window.MoonGame.Reveal) {
        if (window.MoonGame.Reveal.init) window.MoonGame.Reveal.init(); // CRITICAL: Ensure init is called!
        window.MoonGame.Reveal.resume();
    }
    // 3. Drive (Buggy)
    else if (targetId === 'tab-drive' && window.MoonGame.Drive) {
        if (window.MoonGame.Drive.init) window.MoonGame.Drive.init();
        window.MoonGame.Drive.resume();
    }
    // 4. Puzzle
    else if (targetId === 'tab-puzzle' && window.MoonGame.Puzzle) {
        if (window.MoonGame.Puzzle.init) window.MoonGame.Puzzle.init();
        window.MoonGame.Puzzle.resume();
    }
}
