(function (global) {
    class Renderer {
        constructor(canvasId) {
            this.canvas = document.getElementById(canvasId);
            this.ctx = this.canvas.getContext('2d');

            // Camera/View transform
            this.scale = 1;
            this.offsetX = 0;
            this.offsetY = 0;

            this.resize();
            window.addEventListener('resize', () => this.resize());
        }

        resize() {
            const dpr = window.devicePixelRatio || 1;
            const rect = this.canvas.parentElement.getBoundingClientRect();

            this.canvas.width = rect.width * dpr;
            this.canvas.height = rect.height * dpr;

            this.ctx.scale(dpr, dpr);

            this.width = rect.width;
            this.height = rect.height;
            this.offsetX = this.width / 2;
            this.offsetY = this.height / 2;
        }

        clear() {
            this.ctx.clearRect(0, 0, this.width, this.height);
        }

        toScreen(x, y) {
            return {
                x: x * this.scale + this.offsetX,
                y: y * this.scale + this.offsetY
            };
        }

        fromScreen(sx, sy) {
            return {
                x: (sx - this.offsetX) / this.scale,
                y: (sy - this.offsetY) / this.scale
            };
        }

        drawBody(body) {
            const s = this.toScreen(body.pos.x, body.pos.y);

            if (body.path.length > 1) {
                this.ctx.beginPath();
                this.ctx.strokeStyle = body.color;
                this.ctx.lineWidth = 2;
                this.ctx.globalAlpha = 0.4;

                const startIdx = Math.max(0, body.path.length - 300);
                const p0 = this.toScreen(body.path[startIdx].x, body.path[startIdx].y);
                this.ctx.moveTo(p0.x, p0.y);

                for (let i = startIdx + 1; i < body.path.length; i++) {
                    const p = this.toScreen(body.path[i].x, body.path[i].y);
                    this.ctx.lineTo(p.x, p.y);
                }
                this.ctx.stroke();
                this.ctx.globalAlpha = 1.0;
                this.ctx.lineWidth = 1;
            }

            this.ctx.beginPath();
            this.ctx.arc(s.x, s.y, body.radius, 0, Math.PI * 2);
            this.ctx.fillStyle = body.color;
            this.ctx.fill();

            this.ctx.shadowBlur = 10;
            this.ctx.shadowColor = body.color;
            this.ctx.stroke();
            this.ctx.shadowBlur = 0;
        }

        drawStar(x, y, radius, color) {
            const s = this.toScreen(x, y);

            const gradient = this.ctx.createRadialGradient(s.x, s.y, radius * 0.2, s.x, s.y, radius * 3);
            gradient.addColorStop(0, color);
            gradient.addColorStop(0.4, 'rgba(251, 191, 36, 0.2)');
            gradient.addColorStop(1, 'rgba(251, 191, 36, 0)');

            this.ctx.fillStyle = gradient;
            this.ctx.beginPath();
            this.ctx.arc(s.x, s.y, radius * 3, 0, Math.PI * 2);
            this.ctx.fill();

            this.ctx.fillStyle = color;
            this.ctx.beginPath();
            this.ctx.arc(s.x, s.y, radius, 0, Math.PI * 2);
            this.ctx.fill();
        }

        drawFocus(x, y) {
            const s = this.toScreen(x, y);
            this.ctx.strokeStyle = 'rgba(148, 163, 184, 0.8)';
            this.ctx.setLineDash([5, 5]);
            this.ctx.beginPath();
            this.ctx.arc(s.x, s.y, 4, 0, Math.PI * 2);
            this.ctx.stroke();

            this.ctx.fillStyle = 'rgba(148, 163, 184, 0.8)';
            this.ctx.beginPath();
            this.ctx.arc(s.x, s.y, 2, 0, Math.PI * 2);
            this.ctx.fill();

            this.ctx.setLineDash([]);

            this.ctx.fillStyle = 'rgba(148, 163, 184, 0.8)';
            this.ctx.font = '12px "Outfit", sans-serif';
            this.ctx.fillText("Empty Focus", s.x + 8, s.y + 3);
        }

        // New: Draw velocity vector with handle
        drawVector(pos, vel, color, label) {
            const s = this.toScreen(pos.x, pos.y);
            // Scale velocity for visualization (e.g. 1 unit speed = 20 pixels)
            const vScale = 20;
            const endX = s.x + vel.x * vScale;
            const endY = s.y + vel.y * vScale;

            this.ctx.strokeStyle = color;
            this.ctx.lineWidth = 2;
            this.ctx.beginPath();
            this.ctx.moveTo(s.x, s.y);
            this.ctx.lineTo(endX, endY);
            this.ctx.stroke();

            // Arrowhead
            const angle = Math.atan2(vel.y, vel.x);
            const headLen = 8;
            this.ctx.beginPath();
            this.ctx.moveTo(endX, endY);
            this.ctx.lineTo(endX - headLen * Math.cos(angle - Math.PI / 6), endY - headLen * Math.sin(angle - Math.PI / 6));
            this.ctx.lineTo(endX - headLen * Math.cos(angle + Math.PI / 6), endY - headLen * Math.sin(angle + Math.PI / 6));
            this.ctx.fill();

            // Handle (Circle at tip)
            this.ctx.fillStyle = color;
            this.ctx.beginPath();
            this.ctx.arc(endX, endY, 5, 0, Math.PI * 2);
            this.ctx.fill();

            // Label
            if (label) {
                this.ctx.fillStyle = '#fff';
                this.ctx.font = '12px sans-serif';
                this.ctx.fillText(label, endX + 8, endY);
            }

            return { headX: endX, headY: endY }; // Return screen coords of handle
        }
    }

    global.KeplerRenderer = { Renderer };

})(window);
