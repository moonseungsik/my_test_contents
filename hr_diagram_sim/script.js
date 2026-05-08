// H-R Diagram Simulation Logic

const ctx = document.getElementById('hrChart').getContext('2d');

// Chart Configuration
// We use a scatter chart.
// X-axis: Temperature (Logarithmic, Reversed)
// Y-axis: Luminosity (Logarithmic)

const hrChart = new Chart(ctx, {
    plugins: [{
        id: 'spectralAxisLinker',
        afterUpdate: (chart) => {
            // Representative temperatures (Log-Midpoint approx) for each spectral type range
            // O: >30000 (~40000)
            // B: 10000-30000 (~17300)
            // A: 7500-10000 (~8600)
            // F: 6000-7500 (~6700)
            // G: 5200-6000 (~5600)
            // K: 3700-5200 (~4400)
            // M: <3700 (~3000)
            const types = {
                'O': 40000,
                'B': 17300,
                'A': 8600,
                'F': 6700,
                'G': 5600,
                'K': 4400,
                'M': 3000
            };

            const xAxis = chart.scales.x;
            const { left, right } = chart.chartArea;

            for (const [type, temp] of Object.entries(types)) {
                const label = document.querySelector(`.spectral-types .${type}`);
                if (!label) continue;

                const x = xAxis.getPixelForValue(temp);

                // Hide if out of chart area bounds
                if (x < left || x > right) {
                    label.style.opacity = '0';
                } else {
                    label.style.opacity = '1';
                    label.style.left = `${x}px`;
                }
            }
        },
        // Draw vertical lines and specific values for F, G, M ONLY (Reverted from All)
        beforeDatasetsDraw: (chart) => {
            const { ctx, chartArea: { top, bottom, left, right }, scales: { x } } = chart;
            const specialTypes = {
                'F': 7200,
                'G': 5800, // Sun
                'M': 3000
            };

            ctx.save();
            ctx.textAlign = 'center';
            ctx.textBaseline = 'top';
            ctx.font = 'bold 12px Inter, sans-serif';

            for (const [type, temp] of Object.entries(specialTypes)) {
                const xPos = x.getPixelForValue(temp);

                // Skip if out of bounds
                if (xPos < left || xPos > right) continue;

                // Draw Dashed Line
                ctx.beginPath();
                ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
                ctx.lineWidth = 1;
                ctx.setLineDash([5, 5]);
                ctx.moveTo(xPos, top);
                ctx.lineTo(xPos, bottom);
                ctx.stroke();

                // Draw Temperature Label
                ctx.fillStyle = '#8b949e';
                ctx.fillText(`${temp}K`, xPos, bottom + 5);
            }
            ctx.restore();
        }
    }],
    type: 'scatter',
    data: {
        datasets: [{
            label: '별 (Stars)',
            data: [], // Starts empty
            backgroundColor: [], // Dynamic colors based on temperature
            borderColor: 'transparent',
            pointRadius: 8,
            pointHoverRadius: 12
        }]
    },
    options: {
        layout: {
            padding: {
                bottom: 30
            }
        },
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            title: {
                display: true,
                text: 'H-R 다이어그램 (H-R Diagram)',
                color: '#e0e6ed',
                font: { size: 18 }
            },
            tooltip: {
                callbacks: {
                    label: function (context) {
                        const point = context.raw;
                        return `${point.name}: ${point.x}K, ${point.y} L☉`;
                    }
                }
            },
            legend: {
                display: false
            }
        },
        scales: {
            x: {
                type: 'logarithmic',
                position: 'bottom',
                reverse: true, // Typical H-R diagram has hot (left) to cool (right)
                title: {
                    display: true,
                    text: '표면 온도 (Surface Temperature, K)',
                    color: '#a7d5f2'
                },
                // Removed fixed min/max to allow user to explore wider ranges
                suggestedMin: 2000,
                suggestedMax: 40000,
                grid: {
                    color: '#30363d'
                },
                ticks: {
                    callback: function (value, index, values) {
                        // Custom tick formatting for log scale to look cleaner
                        if (String(value).startsWith('1') || String(value).startsWith('2') || String(value).startsWith('5')) {
                            return value.toLocaleString();
                        }
                        return null;
                    },
                    color: '#8b949e'
                }
            },
            y: {
                type: 'logarithmic',
                position: 'left',
                title: {
                    display: true,
                    text: '광도 (Luminosity, L☉)',
                    color: '#fdb813'
                },
                // Removed fixed min/max to allow dynamic scaling
                suggestedMin: 0.0001,
                suggestedMax: 1000000,
                grid: {
                    color: '#30363d'
                },
                ticks: {
                    callback: function (value, index, values) {
                        // Basic formatting for scientific notation or clean numbers
                        return Number(value).toString();
                    },
                    color: '#8b949e'
                }
            }
        }
    }
});

// Helper Function: Estimate color from temperature (simplified)
function getColorFromTemp(temp) {
    if (temp >= 30000) return '#9bb0ff'; // O
    if (temp >= 10000) return '#a7d5f2'; // B
    if (temp >= 7500) return '#f7f7f7';  // A
    if (temp >= 6000) return '#fff4ea';  // F
    if (temp >= 5200) return '#fdb813';  // G
    if (temp >= 3700) return '#ffb06a';  // K
    return '#ff6f61';                    // M
}

// UI Function: specialized color override if provided, else calc
function addStarToChart(name, temp, lum, color = null) {
    const finalColor = color || getColorFromTemp(temp);

    // Add data point
    hrChart.data.datasets[0].data.push({
        x: temp,
        y: lum,
        name: name
    });

    // Add View Color
    hrChart.data.datasets[0].backgroundColor.push(finalColor);

    hrChart.update();
}

// UI Function: Initialize Buttons
function initButtons() {
    const container = document.getElementById('starButtons');
    starData.forEach(star => {
        const btn = document.createElement('button');
        btn.className = 'star-btn secondary';
        btn.textContent = star.name;
        btn.onclick = () => {
            // Fill input forms
            document.getElementById('starName').value = star.name;
            document.getElementById('temperature').value = star.temp;
            document.getElementById('luminosity').value = star.lum;
        };
        container.appendChild(btn);
    });
}

// UI Function: Add Custom Star from Input
function addCustomStar() {
    const nameInput = document.getElementById('starName');
    const tempInput = document.getElementById('temperature');
    const lumInput = document.getElementById('luminosity');

    const name = nameInput.value || "이름 없는 별";
    const temp = parseFloat(tempInput.value);
    const lum = parseFloat(lumInput.value);

    if (isNaN(temp) || isNaN(lum)) {
        alert("온도와 광도를 올바른 숫자로 입력해주세요.");
        return;
    }

    addStarToChart(name, temp, lum);

    // Clear inputs for next entry
    nameInput.value = '';
    tempInput.value = '';
    lumInput.value = '';

    // Focus back on name for better UX
    nameInput.focus();
}

function resetChart() {
    if (confirm("모든 데이터를 지우고 초기화하시겠습니까?")) {
        hrChart.data.datasets[0].data = [];
        hrChart.data.datasets[0].backgroundColor = [];
        hrChart.update();

        document.getElementById('starName').value = '';
        document.getElementById('temperature').value = '';
        document.getElementById('luminosity').value = '';
    }
}

// Initialize
initButtons();
