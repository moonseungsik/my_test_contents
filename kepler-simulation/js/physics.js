(function (global) {
    class Vector {
        constructor(x, y) {
            this.x = x;
            this.y = y;
        }

        add(v) { return new Vector(this.x + v.x, this.y + v.y); }
        sub(v) { return new Vector(this.x - v.x, this.y - v.y); }
        mult(s) { return new Vector(this.x * s, this.y * s); }
        div(s) { return new Vector(this.x / s, this.y / s); }
        mag() { return Math.sqrt(this.x * this.x + this.y * this.y); }
        normalize() {
            const m = this.mag();
            return m === 0 ? new Vector(0, 0) : this.div(m);
        }
        dist(v) { return this.sub(v).mag(); }
        cross(v) { return this.x * v.y - this.y * v.x; } // 2D cross product returns scalar z
        dot(v) { return this.x * v.x + this.y * v.y; }
    }

    const G = 1;

    class Body {
        constructor(mass, x, y, vx, vy, color, isStatic = false) {
            this.mass = mass;
            this.pos = new Vector(x, y);
            this.vel = new Vector(vx, vy);
            this.acc = new Vector(0, 0);
            this.color = color;
            this.isStatic = isStatic;
            this.radius = Math.max(5, Math.sqrt(mass) * 2);
            this.path = [];
        }

        update(dt) {
            if (this.isStatic) return;
            this.vel = this.vel.add(this.acc.mult(dt));
            this.pos = this.pos.add(this.vel.mult(dt));
            this.acc = new Vector(0, 0);

            if (this.path.length > 500) this.path.shift();
            // Store simpler object to save memory, or just Vector
            this.path.push({ x: this.pos.x, y: this.pos.y });
        }

        applyForce(force) {
            if (this.isStatic) return;
            const f = force.div(this.mass);
            this.acc = this.acc.add(f);
        }
    }

    function calculateOrbitalElements(pos, vel, M) {
        const r = pos.mag();
        const v = vel.mag();
        const mu = G * M;

        const epsilon = (v * v) / 2 - mu / r;
        const a = -mu / (2 * epsilon);

        // Eccentricity Vector e = ( (v^2 - mu/r)*r - (r.v)*v ) / mu 
        // OR e = (v x h) / mu - r/r
        // Let's use the second one, but in 2D v x h direction is tricky.
        // Vector form: evec = (1/mu) * [ (v^2 - mu/r) * r - (r . v) * v ]
        const term1 = pos.mult(v * v - mu / r);
        const term2 = vel.mult(pos.dot(vel));
        const eVec = term1.sub(term2).div(mu);
        const e = eVec.mag();

        return { a, e, eVec, period: 2 * Math.PI * Math.sqrt(Math.pow(Math.abs(a), 3) / mu) };
    }

    // Expose to global scope
    global.KeplerPhysics = {
        Vector,
        Body,
        G,
        calculateOrbitalElements
    };

})(window);
