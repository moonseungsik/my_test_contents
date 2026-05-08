const fs = require('fs');
const path = require('path');

const assetsDir = path.join(__dirname, 'assets');

function getAllFiles(dirPath, arrayOfFiles) {
    const files = fs.readdirSync(dirPath);
    arrayOfFiles = arrayOfFiles || [];
    files.forEach(function (file) {
        if (fs.statSync(dirPath + "/" + file).isDirectory()) {
            arrayOfFiles = getAllFiles(dirPath + "/" + file, arrayOfFiles);
        } else {
            if (file.endsWith('.svg')) {
                arrayOfFiles.push(path.join(dirPath, file));
            }
        }
    });
    return arrayOfFiles;
}

function getBounds(content) {
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;

    const check = (x, y) => {
        if (isNaN(x) || isNaN(y)) return;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
    };

    // 1. Check <line>
    const lineRegex = /<line[^>]*x1="([^"]+)"[^>]*y1="([^"]+)"[^>]*x2="([^"]+)"[^>]*y2="([^"]+)"/g;
    let match;
    while ((match = lineRegex.exec(content)) !== null) {
        check(parseFloat(match[1]), parseFloat(match[2]));
        check(parseFloat(match[3]), parseFloat(match[4]));
    }

    // 2. Check <circle>
    const circleRegex = /<circle[^>]*cx="([^"]+)"[^>]*cy="([^"]+)"[^>]*r="([^"]+)"/g;
    while ((match = circleRegex.exec(content)) !== null) {
        const cx = parseFloat(match[1]);
        const cy = parseFloat(match[2]);
        const r = parseFloat(match[3]);
        check(cx - r, cy - r);
        check(cx + r, cy + r);
    }

    // 3. Check <polyline> or <polygon> points="..."
    const polyRegex = /points="([^"]+)"/g;
    while ((match = polyRegex.exec(content)) !== null) {
        const points = match[1].trim().split(/\s+|,/);
        for (let i = 0; i < points.length; i += 2) {
            check(parseFloat(points[i]), parseFloat(points[i + 1]));
        }
    }

    // 4. Check <path d="...">
    const pathRegex = / d="([^"]+)"/g;
    while ((match = pathRegex.exec(content)) !== null) {
        const d = match[1];
        const numbers = d.match(/-?\d*\.?\d+/g);
        if (numbers) {
            for (let i = 0; i < numbers.length; i += 2) {
                check(parseFloat(numbers[i]), parseFloat(numbers[i + 1]));
            }
        }
    }

    return { minX, minY, maxX, maxY };
}

const files = getAllFiles(assetsDir);

files.forEach(file => {
    let content = fs.readFileSync(file, 'utf8');

    // Remove existing background rect attributes to avoid duplicates
    // We assume the first rect is the background
    let rectMatch = content.match(/<rect[^>]*>/);
    let bgRect = rectMatch ? rectMatch[0] : null;

    // Calculate bounds of CONTENT (excluding the background rect)
    const bounds = getBounds(content.replace(/<rect[^>]*>/g, ''));

    if (bounds.minX === Infinity) {
        console.log(`Could not find bounds for ${file}`);
        return;
    }

    // Standardize to square
    const width = bounds.maxX - bounds.minX;
    const height = bounds.maxY - bounds.minY;
    const size = Math.max(width, height) + 40; // Add padding

    const centerX = bounds.minX + width / 2;
    const centerY = bounds.minY + height / 2;

    const newMinX = Math.floor(centerX - size / 2);
    const newMinY = Math.floor(centerY - size / 2);

    const newViewBox = `${newMinX} ${newMinY} ${Math.ceil(size)} ${Math.ceil(size)}`;

    // Update viewBox
    content = content.replace(/viewBox="[^"]+"/, `viewBox="${newViewBox}"`);

    // Update background rect
    if (bgRect) {
        // Clean old attributes
        let newRect = bgRect
            .replace(/x="[^"]*"/g, '')
            .replace(/y="[^"]*"/g, '')
            .replace(/width="[^"]*"/g, '')
            .replace(/height="[^"]*"/g, '');

        // Add new attributes
        // Insert before the closing /> or >
        const attrs = ` x="${newMinX}" y="${newMinY}" width="${Math.ceil(size)}" height="${Math.ceil(size)}"`;
        if (newRect.endsWith('/>')) {
            newRect = newRect.replace('/>', `${attrs}/>`);
        } else {
            newRect = newRect.replace('>', `${attrs}>`);
        }

        content = content.replace(bgRect, newRect);
    }

    fs.writeFileSync(file, content);
    console.log(`Updated ${path.basename(file)}: ${newViewBox}`);
});
