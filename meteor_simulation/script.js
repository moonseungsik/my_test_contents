/**
 * Meteor Radiant Finder
 * Script for handling canvas interactions and radiant calculation.
 */

// DOM Elements
const canvas = document.getElementById('mainCanvas');
const ctx = canvas.getContext('2d');
const container = document.getElementById('canvasContainer');
const fileInput = document.getElementById('imageUpload');
const findBtn = document.getElementById('findRadiantBtn');
const clearBtn = document.getElementById('clearLinesBtn');
const saveBtn = document.getElementById('saveResultBtn');
const placeholder = document.getElementById('placeholderText');
const analysisResult = document.getElementById('analysisResult');
const analysisPlaceholder = document.getElementById('analysisPlaceholder');
const meteorCountDisplay = document.getElementById('meteorCount');
const radiantCoordsDisplay = document.getElementById('radiantCoords');

// State
let img = null;
let lines = []; // Array of {x1, y1, x2, y2}
let isDrawing = false;
let currentLine = null; // {x1, y1, x2, y2}
let radiantPoint = null; // {x, y}
let scale = 1; // Image scale factor relative to canvas
let offsetX = 0; // Image offset X
let offsetY = 0; // Image offset Y

// Initialization
function init() {
    window.addEventListener('resize', resizeCanvas);
    setupEventListeners();
    resizeCanvas();
}

function setupEventListeners() {
    // File Upload
    fileInput.addEventListener('change', handleFileSelect);

    // Canvas Logic
    canvas.addEventListener('mousedown', startDrawing);
    canvas.addEventListener('mousemove', drawLine);
    canvas.addEventListener('mouseup', endDrawing);
    canvas.addEventListener('mouseout', cancelDrawing);

    // Touch Support
    canvas.addEventListener('touchstart', (e) => {
        e.preventDefault();
        const touch = e.touches[0];
        const mouseEvent = new MouseEvent('mousedown', {
            clientX: touch.clientX,
            clientY: touch.clientY
        });
        canvas.dispatchEvent(mouseEvent);
    });

    canvas.addEventListener('touchmove', (e) => {
        e.preventDefault();
        const touch = e.touches[0];
        const mouseEvent = new MouseEvent('mousemove', {
            clientX: touch.clientX,
            clientY: touch.clientY
        });
        canvas.dispatchEvent(mouseEvent);
    });

    canvas.addEventListener('touchend', (e) => {
        const mouseEvent = new MouseEvent('mouseup', {});
        canvas.dispatchEvent(mouseEvent);
    });

    // Buttons & Controls
    findBtn.addEventListener('click', calculateRadiant);
    clearBtn.addEventListener('click', clearLines);
    saveBtn.addEventListener('click', saveResult);

    // Drag and Drop
    container.addEventListener('dragover', (e) => {
        e.preventDefault();
        container.style.borderColor = 'var(--primary-color)';
    });

    container.addEventListener('dragleave', (e) => {
        e.preventDefault();
        container.style.borderColor = 'var(--border-color)';
    });

    container.addEventListener('drop', (e) => {
        e.preventDefault();
        container.style.borderColor = 'var(--border-color)';
        if (e.dataTransfer.files.length > 0) {
            handleFile(e.dataTransfer.files[0]);
        }
    });
}

// File Handling
function handleFileSelect(e) {
    if (e.target.files.length > 0) {
        handleFile(e.target.files[0]);
    }
}

function handleFile(file) {
    if (!file.type.startsWith('image/')) return;

    const reader = new FileReader();
    reader.onload = (e) => {
        img = new Image();
        img.onload = () => {
            placeholder.classList.add('hidden');
            lines = [];
            radiantPoint = null;
            updateButtons();
            resizeCanvas(); // This calls redraw()
        };
        img.src = e.target.result;
    };
    reader.readAsDataURL(file);
}

// Canvas & Drawing
function resizeCanvas() {
    const rect = container.getBoundingClientRect();
    canvas.width = rect.width;
    canvas.height = rect.height;

    // Calculate Image Fit
    if (img) {
        const scaleW = canvas.width / img.width;
        const scaleH = canvas.height / img.height;
        scale = Math.min(scaleW, scaleH);

        const newWidth = img.width * scale;
        const newHeight = img.height * scale;

        offsetX = (canvas.width - newWidth) / 2;
        offsetY = (canvas.height - newHeight) / 2;
    }

    redraw();
}

function getMousePos(e) {
    const rect = canvas.getBoundingClientRect();
    return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
    };
}

function startDrawing(e) {
    if (e.buttons !== 1) return;
    if (!img) return; // Cannot draw without image

    isDrawing = true;
    const pos = getMousePos(e);
    currentLine = { x1: pos.x, y1: pos.y, x2: pos.x, y2: pos.y };
    redraw();
}

function drawLine(e) {
    if (!isDrawing) return;
    const pos = getMousePos(e);
    currentLine.x2 = pos.x;
    currentLine.y2 = pos.y;
    redraw();
}

function endDrawing() {
    if (isDrawing && currentLine) {
        // Only add if line has length
        const dist = Math.hypot(currentLine.x2 - currentLine.x1, currentLine.y2 - currentLine.y1);
        if (dist > 5) {
            lines.push(currentLine);
        }
    }
    isDrawing = false;
    currentLine = null;
    updateButtons();
    redraw();
}

function cancelDrawing() {
    isDrawing = false;
    currentLine = null;
    redraw();
}

function clearLines() {
    lines = [];
    radiantPoint = null;
    updateButtons();
    redraw();
}

function updateButtons() {
    const hasImage = !!img;
    const hasLines = lines.length >= 2;

    findBtn.disabled = !hasLines;
    clearBtn.disabled = !(lines.length > 0);
    saveBtn.disabled = !radiantPoint; // Only enable save if radiant is found
}

// Rendering
function redraw() {
    // Clear
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw Image
    if (img) {
        ctx.drawImage(img, offsetX, offsetY, img.width * scale, img.height * scale);
    }

    // Draw Radiant Guidelines (Backward Extensions)
    if (radiantPoint) {
        ctx.save();
        ctx.strokeStyle = 'rgba(0, 240, 255, 0.3)';
        ctx.lineWidth = 1;
        ctx.setLineDash([5, 5]);

        lines.forEach(line => {
            // Draw standard line from meteor start to radiant
            // We assume line is drawn Radiant -> Outwards or Outwards -> Radiant
            // Actually, we just draw infinite line passing through users line
            // But visually, let's draw a line from the user line's center to the radiant

            ctx.beginPath();
            ctx.moveTo(line.x1, line.y1);
            ctx.lineTo(radiantPoint.x, radiantPoint.y);
            ctx.stroke();

            ctx.beginPath();
            ctx.moveTo(line.x2, line.y2);
            ctx.lineTo(radiantPoint.x, radiantPoint.y);
            ctx.stroke();
        });
        ctx.restore();
    }

    // Draw User Lines
    ctx.strokeStyle = '#bf00ff'; // Accent color for trails
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';

    // Draw Arrows helper function
    const drawArrow = (x1, y1, x2, y2) => {
        const headLength = 10;
        const dx = x2 - x1;
        const dy = y2 - y1;
        const angle = Math.atan2(dy, dx);

        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);

        // Arrow head at x2,y2
        ctx.moveTo(x2, y2);
        ctx.lineTo(x2 - headLength * Math.cos(angle - Math.PI / 6), y2 - headLength * Math.sin(angle - Math.PI / 6));
        ctx.moveTo(x2, y2);
        ctx.lineTo(x2 - headLength * Math.cos(angle + Math.PI / 6), y2 - headLength * Math.sin(angle + Math.PI / 6));
    };

    ctx.beginPath();
    lines.forEach(line => {
        drawArrow(line.x1, line.y1, line.x2, line.y2);
    });

    if (currentLine) {
        drawArrow(currentLine.x1, currentLine.y1, currentLine.x2, currentLine.y2);
    }
    ctx.stroke();

    // Draw Radiant Point
    if (radiantPoint) {
        ctx.save();
        // Inner Glow
        const gradient = ctx.createRadialGradient(radiantPoint.x, radiantPoint.y, 0, radiantPoint.x, radiantPoint.y, 20);
        gradient.addColorStop(0, 'rgba(0, 240, 255, 1)');
        gradient.addColorStop(0.5, 'rgba(0, 240, 255, 0.5)');
        gradient.addColorStop(1, 'rgba(0, 240, 255, 0)');

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(radiantPoint.x, radiantPoint.y, 20, 0, Math.PI * 2);
        ctx.fill();

        // Crosshair
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(radiantPoint.x - 10, radiantPoint.y);
        ctx.lineTo(radiantPoint.x + 10, radiantPoint.y);
        ctx.moveTo(radiantPoint.x, radiantPoint.y - 10);
        ctx.lineTo(radiantPoint.x, radiantPoint.y + 10);
        ctx.stroke();
        ctx.restore();
    }
}

// Math & Algorithms
function calculateRadiant() {
    if (lines.length < 2) return;

    let sumXX = 0;
    let sumXY = 0;
    let sumYY = 0;
    let sumX = 0;
    let sumY = 0;

    // We solve for the point closest to all lines.
    // Line eq: ax + by + c = 0
    // Matrix M = [ sum(a^2) sum(ab) ]
    //            [ sum(ab) sum(b^2) ]
    // Vector K = [ -sum(ac) ]
    //            [ -sum(bc) ]

    let m11 = 0, m12 = 0, m22 = 0;
    let k1 = 0, k2 = 0;

    lines.forEach(line => {
        // Get standard form ax + by + c = 0
        // Normal vector (a, b)
        let dx = line.x2 - line.x1;
        let dy = line.y2 - line.y1;
        let len = Math.hypot(dx, dy);

        // Normal vector (-dy, dx) gives the direction perpendicular to the line
        let a = -dy / len;
        let b = dx / len;

        // c = -(ax + by)
        let c = -(a * line.x1 + b * line.y1);

        m11 += a * a;
        m12 += a * b; // Symmetric matrix m21 = m12
        m22 += b * b;

        k1 += -(a * c);
        k2 += -(b * c);
    });

    // Solve M * P = K using determinant
    const det = m11 * m22 - m12 * m12;

    if (Math.abs(det) < 1e-6) {
        alert("평행한 선이거나 해를 찾을 수 없습니다.");
        return;
    }

    const rx = (k1 * m22 - k2 * m12) / det;
    const ry = (m11 * k2 - m12 * k1) / det;

    radiantPoint = { x: rx, y: ry };

    // Update Analysis Display
    updateAnalysisUI();
    updateButtons();
    redraw();
}

function updateAnalysisUI() {
    if (radiantPoint) {
        analysisResult.classList.remove('hidden');
        analysisPlaceholder.style.display = 'none';

        meteorCountDisplay.textContent = lines.length;
        // Display coordinates relative to image dimensions (not canvas dimensions)
        // Convert canvas scale coordinates to original image coordinates for scientific accuracy?
        // Or just display canvas coordinates for simplicity? Let's do rounded canvas coordinates.
        radiantCoordsDisplay.textContent = `X: ${Math.round(radiantPoint.x)}, Y: ${Math.round(radiantPoint.y)}`;
    } else {
        analysisResult.classList.add('hidden');
        analysisPlaceholder.style.display = 'block';
    }
}

function saveResult() {
    if (!radiantPoint) return;

    // Create a temporary link
    const link = document.createElement('a');
    link.download = 'meteor-radiant-analysis.png';
    link.href = canvas.toDataURL('image/png');

    // Trigger download
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

// Start app
init();
