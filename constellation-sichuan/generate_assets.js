const fs = require('fs');
const path = require('path');

const assetsDir = path.join(__dirname, 'assets');

const constellations = {
    spring: [
        // Already have: leo, virgo, bootes, canes_venatici, hercules, corona_borealis, ursa_major
        { id: 'coma_berenices', points: [[20, 80], [50, 50], [80, 20]], lines: [[0, 1], [1, 2]] }
    ],
    summer: [
        { id: 'cygnus', points: [[50, 20], [50, 50], [50, 80], [20, 50], [80, 50]], lines: [[0, 1], [1, 2], [3, 1], [1, 4]] }, // Cross
        { id: 'lyra', points: [[20, 20], [40, 20], [30, 40], [30, 60], [50, 80]], lines: [[0, 1], [1, 2], [2, 3], [3, 4]] },
        { id: 'aquila', points: [[50, 20], [20, 50], [80, 50], [50, 80]], lines: [[0, 1], [0, 2], [1, 3], [2, 3]] },
        { id: 'scorpius', points: [[80, 20], [70, 30], [60, 40], [50, 50], [50, 70], [30, 80], [20, 70]], lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6]] }, // Hook
        { id: 'sagittarius', points: [[30, 30], [70, 30], [50, 20], [30, 70], [70, 70], [50, 50]], lines: [[0, 2], [2, 1], [0, 5], [1, 5], [3, 5], [4, 5], [3, 4]] }, // Teapot-ish
        { id: 'delphinus', points: [[40, 30], [60, 30], [70, 50], [50, 60], [30, 50]], lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [3, 2]] }, // Diamond with tail
        { id: 'vulpecula', points: [[20, 50], [80, 50]], lines: [[0, 1]] }, // Line
        { id: 'scutum', points: [[30, 30], [70, 30], [50, 80]], lines: [[0, 1], [1, 2], [2, 0]] } // Triangle
    ],
    autumn: [
        { id: 'pegasus', points: [[30, 30], [70, 30], [70, 70], [30, 70], [20, 20]], lines: [[0, 1], [1, 2], [2, 3], [3, 0], [0, 4]] }, // Square + leg
        { id: 'andromeda', points: [[20, 80], [40, 60], [60, 40], [80, 20]], lines: [[0, 1], [1, 2], [2, 3]] }, // Line
        { id: 'pisces', points: [[20, 20], [50, 50], [80, 20], [50, 80]], lines: [[0, 1], [1, 2], [1, 3]] }, // V shape
        { id: 'cassiopeia', points: [[10, 20], [30, 80], [50, 50], [70, 80], [90, 20]], lines: [[0, 1], [1, 2], [2, 3], [3, 4]] }, // W shape
        { id: 'perseus', points: [[50, 20], [50, 50], [20, 80], [80, 80]], lines: [[0, 1], [1, 2], [1, 3]] }, // Y shape inverted
        { id: 'capricornus', points: [[20, 20], [80, 20], [50, 80]], lines: [[0, 1], [1, 2], [2, 0]] }, // Triangle
        { id: 'cepheus', points: [[30, 80], [70, 80], [30, 40], [70, 40], [50, 10]], lines: [[0, 1], [0, 2], [1, 3], [2, 3], [2, 4], [3, 4]] }, // House
        { id: 'aries', points: [[20, 50], [50, 40], [80, 50]], lines: [[0, 1], [1, 2]] } // Bent line
    ],
    winter: [
        { id: 'auriga', points: [[50, 10], [20, 40], [20, 70], [80, 70], [80, 40]], lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0]] }, // Pentagon
        { id: 'taurus', points: [[20, 20], [80, 20], [50, 50], [50, 80]], lines: [[0, 2], [1, 2], [2, 3]] }, // Y shape
        { id: 'orion', points: [[20, 20], [80, 20], [50, 50], [20, 80], [80, 80], [40, 50], [60, 50]], lines: [[0, 2], [2, 1], [2, 3], [2, 4], [5, 6]] }, // Hourglass + belt
        { id: 'canis_major', points: [[50, 20], [50, 50], [20, 80], [80, 80], [50, 60]], lines: [[0, 1], [1, 2], [1, 3], [1, 4]] }, // Stick figure
        { id: 'canis_minor', points: [[30, 50], [70, 50]], lines: [[0, 1]] }, // Line
        { id: 'gemini', points: [[30, 20], [70, 20], [30, 80], [70, 80]], lines: [[0, 2], [1, 3], [0, 1], [2, 3]] }, // II shape
        { id: 'lepus', points: [[30, 30], [70, 30], [30, 70], [70, 70]], lines: [[0, 1], [1, 3], [3, 2], [2, 0]] }, // Box
        { id: 'monoceros', points: [[20, 50], [50, 20], [80, 50], [50, 80]], lines: [[0, 1], [1, 2], [2, 3], [3, 0]] } // Diamond
    ]
};

function generateSVG(constellation) {
    const { points, lines } = constellation;
    let svgContent = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
    <rect width="100" height="100" fill="#0a0a1a" />
    <defs>
        <filter id="glow">
            <feGaussianBlur stdDeviation="2.5" result="coloredBlur"/>
            <feMerge>
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
            </feMerge>
        </filter>
    </defs>
    `;

    // Draw lines
    lines.forEach(([start, end]) => {
        const p1 = points[start];
        const p2 = points[end];
        svgContent += `<line x1="${p1[0]}" y1="${p1[1]}" x2="${p2[0]}" y2="${p2[1]}" stroke="white" stroke-width="2" opacity="0.6" />`;
    });

    // Draw stars
    points.forEach(([x, y]) => {
        svgContent += `<circle cx="${x}" cy="${y}" r="3" fill="white" filter="url(#glow)" />`;
    });

    svgContent += `</svg>`;
    return svgContent;
}

Object.keys(constellations).forEach(season => {
    const seasonDir = path.join(assetsDir, season);
    if (!fs.existsSync(seasonDir)) {
        fs.mkdirSync(seasonDir, { recursive: true });
    }

    constellations[season].forEach(c => {
        const svg = generateSVG(c);
        const filePath = path.join(seasonDir, `${c.id}.svg`);
        fs.writeFileSync(filePath, svg);
        console.log(`Generated ${filePath}`);
    });
});
