/**
 * Vector class for handling 2D vector operations.
 */
class Vector {
    constructor(x, y) {
        this.x = x;
        this.y = y;
    }

    // Add another vector to this one
    add(v) {
        return new Vector(this.x + v.x, this.y + v.y);
    }

    // Subtract another vector from this one
    sub(v) {
        return new Vector(this.x - v.x, this.y - v.y);
    }

    // Multiply this vector by a scalar
    mult(n) {
        return new Vector(this.x * n, this.y * n);
    }

    // Get the magnitude (length) of the vector
    mag() {
        return Math.sqrt(this.x * this.x + this.y * this.y);
    }

    // Calculate distance to another vector
    dist(v) {
        return this.sub(v).mag();
    }

    // Normalize the vector (scale to length 1)
    normalize() {
        const m = this.mag();
        if (m !== 0) {
            return this.mult(1 / m);
        }
        return new Vector(0, 0);
    }

    // Get angle in radians
    heading() {
        return Math.atan2(this.y, this.x);
    }

    // Create a copy of the vector
    copy() {
        return new Vector(this.x, this.y);
    }

    toString() {
        return `(${this.x.toFixed(2)}, ${this.y.toFixed(2)})`;
    }
}
