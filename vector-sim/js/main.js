document.addEventListener('DOMContentLoaded', () => {
    // Initialize Canvas
    const cm = new CanvasManager('sim-canvas');

    // UI Elements
    const infoPanel = document.getElementById('status-content');
    const whiteboard = document.getElementById('whiteboard');
    const boardContent = document.querySelector('.board-content');

    const scalarControls = document.getElementById('scalar-controls');
    const exploreControls = document.getElementById('explore-controls');
    const gameControls = document.getElementById('game-controls');
    const scalarSlider = document.getElementById('scalar-slider');
    const scalarValDisplay = document.getElementById('scalar-val');

    // Compare Controls
    const compareControls = document.getElementById('compare-controls');
    const compareMenuBtns = document.getElementById('compare-menu-btns');
    const compareSubControls = document.getElementById('compare-sub-controls');
    const compareDesc = document.getElementById('comp-desc');

    // Global Access (for debugging)
    window.cm = cm;

    // Helper to show definition on whiteboard
    const showDefinition = (title, htmlContent) => {
        whiteboard.classList.remove('hidden');
        boardContent.innerHTML = htmlContent;
        // Hide sidebar info panel content or make it minimal
        infoPanel.innerHTML = "중앙 화면의 설명을 읽어보세요.";
    };

    const hideWhiteboard = () => {
        whiteboard.classList.add('hidden');
    };

    // Mode Handling
    const modes = {
        'def-vector': {
            setup: () => {
                cm.clear();
                showDefinition("벡터(Vector)란?", `
                    <h3>📖 벡터(Vector)란?</h3>
                    <p><strong>"크기"</strong>와 <strong>"방향"</strong>을 함께 가지는 양입니다!</p>
                    <ul>
                        <li>🚄 <strong>속도</strong>: "북쪽으로 100km/h"</li>
                        <li>💪 <strong>힘</strong>: "오른쪽으로 세게 밀기"</li>
                        <li>🏹 <strong>화살표</strong>로 표시해요!</li>
                    </ul>
                    <div style="font-size: 3rem; margin-top: 20px;">↗️</div>
                `);
                cm.mode = 'def-vector';
            }
        },
        'def-scalar': {
            setup: () => {
                cm.clear();
                showDefinition("스칼라(Scalar)란?", `
                    <h3>📖 스칼라(Scalar)란?</h3>
                    <p>방향 없이 <strong>"크기(양)"</strong>만 가지는 양입니다.</p>
                    <ul>
                        <li>🌡️ <strong>온도</strong>: "오늘 25도야" (방향 없음)</li>
                        <li>⚖️ <strong>질량</strong>: "몸무게 40kg"</li>
                        <li>🍎 <strong>개수</strong>: "사과 5개"</li>
                    </ul>
                    <div style="font-size: 3rem; margin-top: 20px;">🌡️</div>
                `);
                cm.mode = 'def-scalar';
            }
        },
        'explore': {
            setup: () => {
                cm.clear();
                hideWhiteboard();
                infoPanel.innerHTML = "<strong>탐구 모드</strong><br>화면을 클릭하여 벡터를 만들고, 드래그해보세요.<br>삭제 버튼을 눌러 지울 수 있습니다.";
                cm.addVector(0, 0, 3, 2, '#6c5ce7', 'A');
                exploreControls.classList.remove('hidden');
                document.getElementById('addition-controls').classList.add('hidden');
            }
        },
        'addition': {
            setup: () => {
                cm.clear();
                hideWhiteboard();
                infoPanel.innerHTML = "<strong>덧셈 모드 (꼬리 잡기)</strong><br>벡터의 머리에 다른 벡터의 꼬리를 붙여보세요.<br>'합 구하기'를 누르면 시작점에서 끝점까지의 합벡터가 나옵니다.";
                cm.addVector(-5, 0, 4, 3, '#6c5ce7', 'A');
                cm.addVector(2, -2, 2, 4, '#00cec9', 'B');
                exploreControls.classList.remove('hidden');
                document.getElementById('addition-controls').classList.remove('hidden');
            }
        },
        'scalar': { // Scalar Multiplication
            setup: () => {
                cm.clear();
                hideWhiteboard();
                infoPanel.innerHTML = "<strong>스칼라 곱 모드</strong><br>벡터를 선택하고 슬라이더를 움직여보세요.<br>벡터의 길이가 변합니다 (음수면 방향 반대!).";
                cm.addVector(0, 0, 3, 2, '#fd79a8', 'V');
                exploreControls.classList.remove('hidden'); // Keep basic controls
                document.getElementById('scalar-controls').classList.remove('hidden');
                document.getElementById('addition-controls').classList.add('hidden');

                // Reset slider
                scalarSlider.value = 1;
                scalarValDisplay.innerText = "1.0";
            }
        },
        'scalar-ops': {
            setup: () => {
                cm.clear();
                hideWhiteboard();
                infoPanel.innerHTML = "<strong>스칼라 연산 모드</strong><br>방향이 없는 '양'은 어떻게 더해질까요?<br>물약을 섞어서 양이 늘어나는 것을 확인해보세요.";
                cm.mode = 'scalar-ops';
                cm.scalarData = { a: 3, b: 4, result: null, op: null };
                document.getElementById('scalar-ops-controls').classList.remove('hidden');
            }
        },
        'compare': {
            setup: () => {
                cm.clear();
                hideWhiteboard();
                infoPanel.innerHTML = "<strong>비교 체험</strong><br>상단의 버튼을 눌러 시나리오를 선택하세요.";
                cm.mode = 'compare-menu';
                compareControls.classList.remove('hidden');

                // Show menu, hide sub-controls
                compareMenuBtns.classList.remove('hidden');
                compareSubControls.classList.add('hidden');
            }
        },
        'game': {
            setup: () => {
                cm.clear();
                hideWhiteboard();
                generateGameMission();
                document.getElementById('game-controls').classList.remove('hidden');
                exploreControls.classList.remove('hidden');
                cm.mode = 'game';
                // Auto-create user vector at start
                if (cm.gameStart) {
                    cm.addVector(cm.gameStart.x, cm.gameStart.y, 0, 0, '#0984e3', 'Me');
                }
            }
        },
        'dot-product': {
            setup: () => {
                cm.clear();
                hideWhiteboard();
                infoPanel.innerHTML = "<strong>벡터의 곱 (일의 효율)</strong><br>힘 벡터(화살표)를 드래그해서 각도를 바꿔보세요.<br>상자가 이동하는 방향으로 힘을 줄수록 효율이 높습니다!";
                cm.mode = 'dot-product';
                cm.dotData = { angle: 0 };
                document.getElementById('dot-product-controls').classList.remove('hidden');
                // Ensure canvas knows internal state needs refresh if needed
            }
        },
        'advanced': {
            setup: () => {
                cm.clear();
                hideWhiteboard();
                infoPanel.innerHTML = "<strong>각도의 줄다리기 (심화)</strong><br>두 힘의 크기가 같아도, 각도가 벌어지면 합친 힘은 작아집니다.<br>슬라이더로 각도를 조절해보세요!";
                cm.mode = 'advanced';
                // Initialize with values from inputs
                const magA = parseFloat(document.getElementById('adv-mag-a').value) || 4;
                const magB = parseFloat(document.getElementById('adv-mag-b').value) || 4;
                const angle = parseInt(document.getElementById('angle-slider').value);

                cm.advData = { angle: angle, magA: magA, magB: magB };

                document.getElementById('advanced-controls').classList.remove('hidden');
                document.getElementById('angle-val').innerText = angle;

                // Force sync update just in case
                updateAdvanced();
            }
        }
    };

    // --- GAME LOGIC ---
    const generateGameMission = () => {
        cm.clear();

        // Random Start Point
        const sx = Math.floor(Math.random() * 6) - 5; // Left side
        const sy = Math.floor(Math.random() * 6) - 3;
        const startPos = new Vector(sx, sy);
        cm.gameStart = startPos; // Store in CM

        // Random Target based on steps (Mission)
        // Keep it simple: 2 steps. e.g. "East 3, North 2"
        const dx = Math.floor(Math.random() * 4) + 2;
        const dy = Math.floor(Math.random() * 4) + 1;
        const targetPos = new Vector(sx + dx, sy + dy);
        cm.gameTarget = targetPos;

        // Mission Text
        const missionText = `동쪽(오른쪽)으로 <strong>${dx}칸</strong>, 북쪽(위)으로 <strong>${dy}칸</strong> 이동하세요!`;
        infoPanel.innerHTML = "<strong>보물 찾기 미션</strong><br>" + missionText;
        document.getElementById('game-mission').innerHTML = missionText;
    };


    // --- EVENT LISTENERS ---

    // 1. Delete Vector
    const deleteSelectedVector = () => {
        if (cm.selectedEntity) {
            cm.entities = cm.entities.filter(e => e !== cm.selectedEntity);
            cm.selectedEntity = null;
            // Redraw done by loop
        }
    };
    document.getElementById('btn-delete-vec').addEventListener('click', deleteSelectedVector);
    window.addEventListener('keydown', (e) => {
        if (e.key === 'Delete' || e.key === 'Backspace') deleteSelectedVector();
    });

    // 2. Addition (Cumulative)
    document.getElementById('show-sum').addEventListener('click', () => {
        if (cm.entities.length === 0) return;

        // Remove old resultant
        cm.entities = cm.entities.filter(e => !e.isResultant);

        // Calculate cumulative sum
        let sumX = 0;
        let sumY = 0;
        let startX = 0;
        let startY = 0;

        if (cm.entities.length > 0) {
            const first = cm.entities[0];
            startX = first.start.x;
            startY = first.start.y;

            cm.entities.forEach(ent => {
                sumX += ent.vector.x;
                sumY += ent.vector.y;
            });

            const sumEntity = cm.addVector(startX, startY, sumX, sumY, '#ff7675', 'Sum');
            sumEntity.isResultant = true;
        }
    });

    document.getElementById('reset-addition').addEventListener('click', () => {
        modes['addition'].setup();
    });

    // 3. Scalar Multiplication (Expanded & Selection)
    const scalarSliderChange = (e) => {
        const val = parseFloat(e.target.value);
        scalarValDisplay.innerText = val.toFixed(1);

        if (cm.mode === 'scalar' && cm.selectedEntity) {
            const ent = cm.selectedEntity;
            if (!ent.baseVector) {
                ent.baseVector = ent.vector.copy();
            }
            ent.vector = ent.baseVector.mult(val);
            ent.end = ent.start.add(ent.vector);
        }
    };
    scalarSlider.addEventListener('input', scalarSliderChange);


    // 4. Comparison Sub-Modes
    document.getElementById('btn-comp-switch').addEventListener('click', () => {
        cm.mode = 'compare-switch';
        cm.clear();
        cm.addVector(5, 0, 3, 0, '#6c5ce7', 'V');

        compareMenuBtns.classList.add('hidden');
        compareSubControls.classList.remove('hidden');
        document.getElementById('river-controls').classList.add('hidden');
        compareDesc.innerText = "스칼라(값) vs 벡터(화살표)";
    });

    // Defined globally to be accessible? No, listeners are fine.
    // Ensure updateRiver is robust
    const updateRiver = () => {
        const bs = parseFloat(document.getElementById('river-boat-speed').value) || 5;
        const rs = parseFloat(document.getElementById('river-flow-speed').value) || 3;
        // Check mode before updating to avoid overwriting unrelated data? 
        // Or just lazy property set.
        if (cm.mode === 'compare-river') {
            if (!cm.riverData) cm.riverData = { direction: 1 };
            cm.riverData.boatSpeed = bs;
            cm.riverData.riverSpeed = rs;
        }
    };

    document.getElementById('river-boat-speed').addEventListener('input', updateRiver);
    document.getElementById('river-flow-speed').addEventListener('input', updateRiver);

    document.getElementById('btn-comp-river').addEventListener('click', () => {
        cm.mode = 'compare-river';
        // Initialize with current input values
        const bs = parseFloat(document.getElementById('river-boat-speed').value) || 5;
        const rs = parseFloat(document.getElementById('river-flow-speed').value) || 3;
        cm.riverData = { direction: 1, boatSpeed: bs, riverSpeed: rs };

        compareMenuBtns.classList.add('hidden');
        compareSubControls.classList.remove('hidden');
        document.getElementById('river-controls').classList.remove('hidden'); // Show inputs
        compareDesc.innerText = "강을 거슬러 올라가는 배를 보세요.";
        document.getElementById('reset-dist').classList.add('hidden');
    });

    document.getElementById('btn-comp-dist').addEventListener('click', () => {
        cm.mode = 'compare-dist';
        cm.pathPoints = [];
        compareMenuBtns.classList.add('hidden');
        compareSubControls.classList.remove('hidden');
        document.getElementById('river-controls').classList.add('hidden'); // Ensure hidden
        compareDesc.innerText = "빈 공간에 마우스를 드래그하여 경로를 그리세요!";
        document.getElementById('reset-dist').classList.remove('hidden');
    });

    document.getElementById('btn-comp-back').addEventListener('click', () => {
        modes['compare'].setup();
    });

    document.getElementById('reset-dist').addEventListener('click', () => {
        cm.pathPoints = [];
    });

    // 5. Game
    document.getElementById('check-answer').addEventListener('click', () => {
        if (!cm.gameTarget || !cm.entities.length) return; // Need at least one vector

        // Relaxed rule: Just check if any vector's head is near target.
        let success = false;
        cm.entities.forEach(ent => {
            if (ent.end.dist(cm.gameTarget) < 0.5) success = true;
        });

        if (success) {
            infoPanel.innerHTML = "<h2 style='color:#00b894'>정답입니다! 🎉</h2>";
        } else {
            infoPanel.innerHTML = "<h3 style='color:#d63031'>실패! 목표 지점에 닿지 않았습니다.</h3>";
        }
    });

    document.getElementById('reset-game').addEventListener('click', () => {
        modes['game'].setup();
    });

    // 6. Advanced
    const updateAdvanced = () => {
        const angle = parseInt(document.getElementById('angle-slider').value);
        const magA = parseFloat(document.getElementById('adv-mag-a').value) || 4;
        const magB = parseFloat(document.getElementById('adv-mag-b').value) || 4;
        document.getElementById('angle-val').innerText = angle;
        if (cm.advData) { // If null, user not in mode
            cm.advData.angle = angle;
            cm.advData.magA = magA;
            cm.advData.magB = magB;
        } else if (cm.mode === 'advanced') {
            // Recovery if null but strict check passes
            cm.advData = { angle: angle, magA: magA, magB: magB };
        }
    };
    document.getElementById('angle-slider').addEventListener('input', updateAdvanced);
    document.getElementById('adv-mag-a').addEventListener('input', updateAdvanced);
    document.getElementById('adv-mag-b').addEventListener('input', updateAdvanced);

    // Scalar Ops
    const updateScalarSim = () => {
        const a = parseFloat(document.getElementById('scalar-a').value);
        const b = parseFloat(document.getElementById('scalar-b').value);
        cm.scalarData = { ...cm.scalarData, a, b };
    };
    document.getElementById('scalar-a').addEventListener('input', updateScalarSim);
    document.getElementById('scalar-b').addEventListener('input', updateScalarSim);
    document.getElementById('btn-scalar-add').addEventListener('click', () => {
        const a = parseFloat(document.getElementById('scalar-a').value);
        const b = parseFloat(document.getElementById('scalar-b').value);
        cm.scalarData = { a, b, result: a + b, op: 'add' };
        infoPanel.innerHTML = `<strong>스칼라 덧셈</strong><br>${a} + ${b} = ${a + b}<br>방향과 상관없이 양만 합쳐집니다.`;
    });
    document.getElementById('btn-scalar-mult').addEventListener('click', () => {
        const a = parseFloat(document.getElementById('scalar-a').value);
        const k = 2; // For demo
        cm.scalarData = { a, b: 0, result: a * k, op: 'mult' };
        infoPanel.innerHTML = `<strong>스칼라 곱셈</strong><br>${a}의 2배 = ${a * k}<br>양이 두 배로 늘어납니다.`;
    });

    // Event Callbacks from Canvas
    window.onVectorSelect = (ent) => {
        if (!ent) {
            // ...
            return;
        }

        // On select, set slider to 1.0 or similar? 
        // For simple UX, we just let slider start at 1.0 for new selection or keep as is?
        // Let's reset for clarity
        if (cm.mode === 'scalar') {
            // Prepare for scaling
            ent.baseVector = ent.vector.copy(); // Snapshot state as base
            scalarSlider.value = 1;
            scalarValDisplay.innerText = "1.0";
        }

        let msg = `<strong>벡터 정보</strong><br>크기: ${ent.vector.mag().toFixed(2)}<br>성분: (${ent.vector.x.toFixed(1)}, ${ent.vector.y.toFixed(1)})`;
        if (cm.mode !== 'def-vector' && cm.mode !== 'def-scalar') {
            infoPanel.innerHTML = msg;
        }
    };

    window.onVectorUpdate = (ent) => {
        if (ent) window.onVectorSelect(ent);
    };

    // Vector Creator (Independent)
    const predefinedColors = ['#fab1a0', '#ff7675', '#a29bfe', '#6c5ce7', '#00cec9', '#55efc4', '#fd79a8'];
    const getRandomColor = () => predefinedColors[Math.floor(Math.random() * predefinedColors.length)];

    document.getElementById('btn-add-vector').addEventListener('click', () => {
        const vx = parseFloat(document.getElementById('new-vec-x').value) || 0;
        const vy = parseFloat(document.getElementById('new-vec-y').value) || 0;

        // Random position near center but slightly offset
        const rx = Math.floor(Math.random() * 6) - 3;
        const ry = Math.floor(Math.random() * 4) - 2;

        cm.addVector(rx, ry, vx, vy, getRandomColor(), 'V');
    });

    // Fix Mode Switching Issues
    // Ensure all control groups are selected correctly
    // Re-select all just to be safe they aren't lost if DOM changed (unlikely but safe)
    const scalarOpsControls = document.getElementById('scalar-ops-controls');
    const additionControls = document.getElementById('addition-controls');
    const advancedControls = document.getElementById('advanced-controls');
    const dotProductControls = document.getElementById('dot-product-controls');
    // const compareControls ... defined top

    // Override hideAllControls to be more robust
    const hideAllControlsRobust = () => {
        // Hiding Main Groups
        exploreControls.classList.add('hidden');
        scalarControls.classList.add('hidden');
        gameControls.classList.add('hidden');
        if (additionControls) additionControls.classList.add('hidden');
        if (scalarOpsControls) scalarOpsControls.classList.add('hidden');
        if (compareControls) compareControls.classList.add('hidden');
        if (advancedControls) advancedControls.classList.add('hidden');
        if (dotProductControls) dotProductControls.classList.add('hidden');

        // Hide Compare Sub-Controls explicitly
        // This was the bug! When switching away from River, 'river-controls' stayed visible potentially if parent unhidden later?
        // Actually compare-controls is parent. But river-controls is inside compare-controls -> compare-sub-controls.
        // It's safer to reset sub-state.
        document.getElementById('compare-menu-btns').classList.remove('hidden'); // Reset to menu by default?
        document.getElementById('compare-sub-controls').classList.add('hidden');
        document.getElementById('river-controls').classList.add('hidden');
        document.getElementById('reset-dist').classList.add('hidden');

        // Hide Vector Creator in relevant modes
        if (cm.mode === 'scalar-ops' || cm.mode === 'dot-product') {
            document.getElementById('vector-creator').classList.add('hidden');
        } else {
            document.getElementById('vector-creator').classList.remove('hidden');
        }
    };

    // Update listeners to use robust mute
    document.querySelectorAll('.menu-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.menu-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const modeName = btn.dataset.mode;

            // Set mode first? Or Hide first?
            // Hide first to clean slate
            hideAllControlsRobust();

            cm.mode = modeName; // Set mode

            if (modes[modeName]) {
                modes[modeName].setup();
            }
        });
    });

    // Tooltip Logic
    const tooltip = document.getElementById('tooltip');
    const showTooltip = (e, text) => {
        tooltip.innerText = text;
        tooltip.classList.remove('hidden');
        tooltip.style.left = e.pageX + 10 + 'px';
        tooltip.style.top = e.pageY + 10 + 'px';
    };
    const hideTooltip = () => {
        tooltip.classList.add('hidden');
    };

    document.querySelectorAll('.menu-btn, .action-btn, .secondary-btn, .tooltip-target').forEach(el => {
        el.addEventListener('mouseenter', (e) => {
            if (el.title) {
                showTooltip(e, el.title);
                // Temporarily remove title to prevent default browser tooltip
                el.dataset.title = el.title;
                el.removeAttribute('title');
            }
        });
        el.addEventListener('mousemove', (e) => {
            if (!tooltip.classList.contains('hidden')) {
                tooltip.style.left = e.pageX + 10 + 'px';
                tooltip.style.top = e.pageY + 10 + 'px';
            }
        });
        el.addEventListener('mouseleave', () => {
            hideTooltip();
            if (el.dataset.title) {
                el.title = el.dataset.title;
            }
        });
    });

    // Rocket Logo Interaction (Astronomy Context)
    const logo = document.querySelector('.logo');
    logo.style.cursor = 'pointer';
    logo.title = "천문학에서 벡터와 스칼라가 왜 중요할까요?";

    logo.addEventListener('click', () => {
        showDefinition("🚀 천문학 속의 벡터와 스칼라", `
            <div style="text-align: left; padding: 10px;">
                <p>우주를 여행하고 별을 연구하려면 <strong>벡터</strong>와 <strong>스칼라</strong>가 꼭 필요해요!</p>
                
                <div style="display: flex; gap: 20px; margin-top: 20px;">
                    <div style="flex: 1; background: rgba(9, 132, 227, 0.1); padding: 15px; border-radius: 10px;">
                        <h4 style="color: #0984e3;">🌠 벡터 (Vector)</h4>
                        <ul>
                            <li><strong>우주선의 궤도</strong>: "화성으로 가려면 어느 방향으로 얼마나 빨리 가야 할까?" (속도)</li>
                            <li><strong>중력</strong>: "블랙홀이 당기는 힘의 방향과 크기" (힘)</li>
                        </ul>
                    </div>
                    <div style="flex: 1; background: rgba(214, 48, 49, 0.1); padding: 15px; border-radius: 10px;">
                        <h4 style="color: #d63031;">🌡️ 스칼라 (Scalar)</h4>
                        <ul>
                            <li><strong>별의 온도</strong>: "태양은 표면 온도가 6000도야!" (크기만 있음)</li>
                            <li><strong>행성의 질량</strong>: "목성은 지구보다 318배 무거워!"</li>
                            <li><strong>거리</strong>: "지구에서 달까지 38만 km"</li>
                        </ul>
                    </div>
                </div>
                <p style="margin-top: 20px; text-align: center; color: #636e72;">
                    여러분이 배우는 벡터와 스칼라가 미래의 우주 과학자가 되는 첫걸음이 됩니다! 🌟
                </p>
            </div>
        `);
    });

    // Initial Setup
    modes['def-vector'].setup();
});
