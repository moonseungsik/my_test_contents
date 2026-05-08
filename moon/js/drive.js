// Moon Buggy Logic (Phaser.js)
// Version 4.0: Parallax, Stages, Enhanced UI

(function () {
    console.log("Drive: Script Loading... (Version 4.0 - Parallax & Stages)");

    let game;
    let isInitialized = false;

    const DriveGame = {
        init: function () {
            const container = document.getElementById('drive-game-container');
            if (!container) return;

            // Cleanup old instance
            if (game) {
                try {
                    game.destroy(true);
                    game = null;
                } catch (e) { console.error(e); }
            }

            // Size Detection
            let width = container.clientWidth || window.innerWidth;
            let height = container.clientHeight || window.innerHeight;
            if (width < 200) width = 800;
            if (height < 200) height = 600;

            const config = {
                type: Phaser.CANVAS,
                width: width,
                height: height,
                parent: container,
                backgroundColor: '#050510', // Deep Space Blue
                transparent: false,
                physics: {
                    default: 'arcade',
                    arcade: {
                        gravity: { y: 300 },
                        debug: false
                    }
                },
                scale: {
                    mode: Phaser.Scale.RESIZE,
                    autoCenter: Phaser.Scale.CENTER_BOTH
                },
                scene: MainScene
            };

            try {
                if (typeof Phaser === 'undefined') throw new Error("Phaser library not loaded");
                game = new Phaser.Game(config);
                isInitialized = true;

                // Hook up UI buttons
                document.getElementById('btn-drive-action').onclick = () => {
                    const scene = game.scene.scenes[0];
                    if (scene) scene.nextStageOrRetry();
                };

                window.addEventListener('resize', () => this.handleResize());
            } catch (e) {
                console.error("Phaser Boot Failed:", e);
                alert("게임 실행 실패: " + e.message);
            }
        },

        resume: function () {
            if (game && game.scene.scenes[0]) {
                game.scene.scenes[0].scene.resume();
                this.handleResize();
            }
        },

        pause: function () {
            if (game && game.scene.scenes[0]) {
                game.scene.scenes[0].scene.pause();
            }
        },

        handleResize: function () {
            if (!game) return;
            const container = document.getElementById('drive-game-container');
            if (container && container.clientWidth > 0 && container.clientHeight > 0) {
                game.scale.resize(container.clientWidth, container.clientHeight);
            }
        }
    };

    class MainScene extends Phaser.Scene {
        constructor() {
            super('MainScene');

            // Game State
            this.stage = 1;
            this.isGameOver = false;
            this.finishLineX = 3000;

            // Entities
            this.player = null;
            this.cursors = null;
            this.groundGroup = null;
            this.starGroup = null;
            this.obstacleGroup = null;
            this.dustEmitter = null;

            // Backgrounds
            this.bgStars = null;
            this.bgMountains = null;
            this.bgEarth = null;

            // Stats
            this.fuel = 100;
            this.score = 0;
        }

        preload() {
            try {
                // Programmatic Textures
                this.makeBuggyTexture();
                this.makeGroundTexture();
                this.makeStarTexture();
                this.makeMountainTexture();
                this.makeEarthTexture();
                this.makeFlagTexture();
                this.makeRockTexture(); // Added
                this.makeDustTexture(); // Added
            } catch (e) {
                console.error("Preload Error:", e);
                alert("텍스처 생성 중 오류: " + e.message);
            }
        }

        create() {
            try {
                this.isGameOver = false;
                this.fuel = 100;

                this.startStage(this.stage);

                this.cameras.main.setBackgroundColor('#050510'); // Force BG Color

                this.createBackgrounds();
                this.createWorld();
                this.createPlayer();
                this.createCollectibles();
                this.createObstacles(); // Added
                this.createParticles(); // Added

                // Inputs
                this.cursors = this.input.keyboard.createCursorKeys();
                this.pointer = this.input.activePointer;

                // Camera
                this.cameras.main.startFollow(this.player, true, 0.1, 0.1);
                this.cameras.main.setFollowOffset(-200, 0);
                this.cameras.main.setBounds(0, 0, this.finishLineX + 1000, 600);
                this.physics.world.setBounds(0, 0, this.finishLineX + 1000, 600);

                // Hide UI Modal
                const modal = document.getElementById('drive-result-modal');
                if (modal) modal.classList.add('hidden');
                this.updateUI();
            } catch (e) {
                console.error("Create Error:", e);
                alert("게임 생성 중 오류: " + e.message);
            }
        }

        startStage(stageNum) {
            // Difficulty scaling
            this.finishLineX = 3000 + (stageNum - 1) * 2000; // 3000, 5000, 7000...
            console.log(`Starting Stage ${stageNum}, Distance: ${this.finishLineX}`);
        }

        createBackgrounds() {
            const width = this.scale.width;
            const height = this.scale.height;

            // 1. Far Stars (Scroll Factor 0)
            if (this.textures.exists('star_bg')) {
                this.bgStars = this.add.tileSprite(0, 0, width, height, 'star_bg').setOrigin(0).setScrollFactor(0);
            } else {
                // Fallback if texture missing
                this.cameras.main.setBackgroundColor('#050510');
            }

            // 2. Earth (Fixed in sky, moves very slowly)
            this.bgEarth = this.add.image(width * 0.8, 100, 'earth').setScrollFactor(0.02).setDepth(0);

            // 3. Mountains (Parallax)
            // We use tileSprite for repeating background
            this.bgMountains = this.add.tileSprite(0, height - 100, width * 2, 200, 'mountain').setOrigin(0, 1).setScrollFactor(0.2).setDepth(1);
        }

        createWorld() {
            this.groundGroup = this.physics.add.staticGroup();

            // Generate Terrain up to finish line + buffer
            let x = 0;
            const segmentWidth = 50;
            while (x < this.finishLineX + 500) {
                let y = 500;
                // Roughness increases with stage
                const roughness = (this.stage === 1) ? 20 : 40;

                if (Math.floor(x / 500) % 2 === 0) {
                    // Crater zone
                    y = 500 + Math.sin(x * 0.02) * roughness;
                } else {
                    y = 500; // Flat
                }

                const ground = this.groundGroup.create(x, y, 'ground');
                ground.setDisplaySize(segmentWidth, 600 - y + 50); // Extend to bottom
                ground.setTint(0x888888); // Moon Grey
                ground.refreshBody();
                x += segmentWidth;
            }

            // Finish Line Flag
            const flag = this.physics.add.sprite(this.finishLineX, 450, 'flag');
            flag.setBodySize(10, 200).setOffset(15, 0);
            flag.body.allowGravity = false;
            flag.setImmovable(true);
            this.finishFlag = flag; // Store ref
        }

        createPlayer() {
            this.player = this.physics.add.sprite(100, 300, 'buggy');
            this.player.setCollideWorldBounds(true);
            this.player.setBounce(0.1); // Less bouncy
            this.player.setDepth(10);

            // Physics Body Tuning (Prevent Floating)
            this.player.body.setSize(60, 40);
            this.player.body.setOffset(10, 10);

            this.physics.add.collider(this.player, this.groundGroup);
            this.physics.add.overlap(this.player, this.finishFlag, this.reachFinishLine, null, this);
        }

        createCollectibles() {
            this.starGroup = this.physics.add.group();
            // Spawn stars randomly
            for (let i = 0; i < this.finishLineX / 100; i++) {
                const x = Phaser.Math.Between(300, this.finishLineX - 100);
                const y = Phaser.Math.Between(350, 450);
                const star = this.starGroup.create(x, y, 'star');
                star.body.allowGravity = false;
            }
            this.physics.add.overlap(this.player, this.starGroup, this.collectStar, null, this);
        }

        createObstacles() {
            this.obstacleGroup = this.physics.add.group();
            // Spawn rocks every ~800px approx
            for (let i = 0; i < this.finishLineX / 600; i++) {
                const x = Phaser.Math.Between(600, this.finishLineX - 300);
                const y = 480; // Ground level approx
                const rock = this.obstacleGroup.create(x, y, 'rock');
                rock.setImmovable(true);
                rock.body.allowGravity = true;
                rock.setFriction(1);
                // Randomize size
                const scale = Phaser.Math.FloatBetween(0.8, 1.5);
                rock.setScale(scale);
            }
            this.physics.add.collider(this.obstacleGroup, this.groundGroup);
            this.physics.add.collider(this.player, this.obstacleGroup, this.hitObstacle, null, this);
        }

        createParticles() {
            // New Phaser 3.60+ Syntax: make the emitter directly
            this.dustEmitter = this.add.particles(0, 0, 'dust', {
                speed: { min: -50, max: 0 },
                angle: { min: 180, max: 270 },
                scale: { start: 0.5, end: 1.5 },
                alpha: { start: 0.6, end: 0 },
                lifespan: 600,
                emitting: false // 'on' is replaced by 'emitting' in some vs, but 'emitting: false' is safe start state
            });
            this.dustEmitter.startFollow(this.player, -20, 15); // Behind wheels
        }

        hitObstacle(player, rock) {
            if (player.body.velocity.x > 100) {
                // Impact
                player.setVelocityX(player.body.velocity.x * 0.5); // Slow down
                player.setVelocityY(-150); // Bounce up slightly
                this.consumeFuel(5.0); // Damage
                this.cameras.main.shake(100, 0.01); // Shake

                // Show damage text
                const txt = this.add.text(player.x, player.y - 50, "-5 FUEL", {
                    fontSize: '20px', fill: '#ff0000', fontStyle: 'bold'
                }).setOrigin(0.5);
                this.tweens.add({
                    targets: txt, y: player.y - 100, alpha: 0, duration: 800,
                    onComplete: () => txt.destroy()
                });
            }
        }

        update() {
            if (this.isGameOver) return;

            // Parallax Update
            if (this.bgStars) this.bgStars.tilePositionX = this.cameras.main.scrollX * 0.1;

            // Controls
            const cursors = this.cursors;
            if (!this.input.activePointer) return; // Safety
            const isTouching = this.input.activePointer.isDown;
            const touchX = this.input.activePointer.x;
            const isRightTouch = isTouching && touchX > this.scale.width / 2;
            const isLeftTouch = isTouching && touchX < this.scale.width / 2;

            let isMoving = false;

            if (cursors.right.isDown || isRightTouch) {
                this.player.setVelocityX(300); // Faster speed
                this.consumeFuel(0.15); // Burn fuel
                this.player.setFlipX(false);
                isMoving = true;
                if (this.dustEmitter) this.dustEmitter.followOffset.x = -20;
            } else if (cursors.left.isDown) {
                this.player.setVelocityX(-200); // Backwards is slower
                this.player.setFlipX(true);
                isMoving = true;
                if (this.dustEmitter) this.dustEmitter.followOffset.x = 20;
            } else {
                this.player.setVelocityX(this.player.body.velocity.x * 0.95);
            }

            if ((cursors.space.isDown || isLeftTouch || cursors.up.isDown) && this.player.body.touching.down) {
                this.player.setVelocityY(-400); // Strong Jump
                this.consumeFuel(2.0);
            }

            // Particle Emission
            if (this.dustEmitter) {
                if (isMoving && this.player.body.touching.down) {
                    this.dustEmitter.start();
                } else {
                    this.dustEmitter.stop();
                }
            }

            // Game Over Checks
            if (this.player.y > this.scale.height + 200) {
                this.gameOver(false); // Fell off world
            }

            if (this.fuel <= 0 && Math.abs(this.player.body.velocity.x) < 10) {
                this.gameOver(false); // Out of fuel
            }

            // Distance Check for Overlap (Backup)
            if (this.player.x >= this.finishLineX) {
                this.reachFinishLine();
            }

            this.updateUI();
        }

        collectStar(player, star) {
            star.disableBody(true, true);
            this.score += 50;
            this.fuel = Math.min(this.fuel + 10, 100);

            // Visual Pop
            this.tweens.add({
                targets: player,
                scaleX: 1.3,
                scaleY: 1.3,
                duration: 50,
                yoyo: true
            });
        }

        consumeFuel(amount) {
            this.fuel -= amount * 0.1;
            if (this.fuel < 0) this.fuel = 0;
        }

        updateUI() {
            // Score
            const elScore = document.getElementById('drive-score');
            if (elScore) elScore.textContent = Math.floor(this.score);

            // Fuel Bar
            const elFuelBar = document.getElementById('drive-fuel-bar');
            if (elFuelBar) {
                elFuelBar.style.width = `${Math.max(0, this.fuel)}%`;
                if (this.fuel < 20) elFuelBar.classList.add('critical');
                else elFuelBar.classList.remove('critical');
            }

            // Distance Bar
            const elDistBar = document.getElementById('drive-distance-bar');
            if (elDistBar && this.player) {
                const progress = Math.min(100, Math.max(0, (this.player.x / this.finishLineX) * 100));
                elDistBar.style.width = `${progress}%`;
            }
        }

        reachFinishLine() {
            if (this.isGameOver) return; // Already finished
            this.isGameOver = true;
            this.player.setVelocity(0, 0);

            // Show Success Modal
            this.showResultModal(true);
        }

        gameOver(success) {
            if (this.isGameOver) return;
            this.isGameOver = true;

            // Show Fail Modal
            this.showResultModal(false);
        }

        showResultModal(isSuccess) {
            const modal = document.getElementById('drive-result-modal');
            const title = document.getElementById('drive-result-title');
            const desc = document.getElementById('drive-result-desc');
            const btn = document.getElementById('btn-drive-action');
            const finalScore = document.getElementById('drive-final-score');

            modal.classList.remove('hidden');
            finalScore.textContent = Math.floor(this.score);

            if (isSuccess) {
                title.textContent = `STAGE ${this.stage} CLEAR!`;
                title.style.color = '#ffca28';
                desc.textContent = "훌륭합니다! 다음 기지로 이동합니다.";
                btn.textContent = "다음 스테이지 🚀";
                btn.onclick = () => this.nextStageOrRetry(true);

                // Bonus Score
                this.score += 1000;
            } else {
                title.textContent = "MISSION FAILED";
                title.style.color = '#ef5350';
                desc.textContent = "연료가 부족하거나 사고가 발생했습니다.";
                btn.textContent = "다시 시도 🔄";
                btn.onclick = () => this.nextStageOrRetry(false);
            }
        }

        nextStageOrRetry(isSuccess) {
            if (isSuccess) {
                this.stage++;
            } else {
                this.score = 0; // Reset score on fail?
            }
            this.scene.restart();
        }

        // --- Texture Generators ---

        makeBuggyTexture() {
            if (this.textures.exists('buggy')) return;
            const g = this.make.graphics();

            // 1. Antennas (Back)
            g.lineStyle(2, 0x888888);
            g.beginPath();
            g.moveTo(20, 15);
            g.lineTo(10, 5);
            g.strokePath();
            g.fillStyle(0xff0000);
            g.fillCircle(10, 5, 2); // Blinking light (static for now)

            // 2. Chassis (Main Body) - Futuristic White/Grey
            g.fillStyle(0xe0e0e0);
            g.fillRect(10, 15, 60, 20); // Main Box

            // 3. Cockpit (Glass)
            g.fillStyle(0x00b0ff); // Cyan Glass
            g.fillCircle(40, 15, 12); // Bubble Dome
            g.fillStyle(0xffffff, 0.5); // Glare
            g.fillCircle(45, 12, 4);

            // 4. Details (Stripes)
            g.fillStyle(0xff9800); // Orange Stripe
            g.fillRect(15, 25, 50, 4);

            // 5. Wheels (Big & Chunky)
            g.fillStyle(0x222222); // Treads
            g.fillCircle(20, 35, 12); // Rear
            g.fillCircle(60, 35, 12); // Front

            // Wheel Rims
            g.fillStyle(0x555555);
            g.fillCircle(20, 35, 6);
            g.fillCircle(60, 35, 6);
            g.fillStyle(0xcccccc); // Lug nuts
            g.fillCircle(20, 35, 2);
            g.fillCircle(60, 35, 2);

            g.generateTexture('buggy', 80, 50);
        }

        makeGroundTexture() {
            if (this.textures.exists('ground')) return;
            const g = this.make.graphics();

            g.fillStyle(0x666677);
            g.fillRect(0, 0, 32, 32);

            // Texture details (Craters/Noise)
            g.fillStyle(0x555566);
            g.fillCircle(8, 8, 4);
            g.fillCircle(24, 20, 6);
            g.fillStyle(0x777788); // Highlights
            g.fillCircle(15, 15, 2);
            g.fillCircle(28, 5, 2);

            g.generateTexture('ground', 32, 32);
        }

        makeStarTexture() {
            if (this.textures.exists('star')) return;
            const g = this.make.graphics();

            // Glowing Energy Orb
            g.fillStyle(0xffff00, 1);
            g.fillCircle(10, 10, 6);
            g.fillStyle(0xffffaa, 0.5);
            g.fillCircle(10, 10, 9);

            g.generateTexture('star', 20, 20);
        }

        makeMountainTexture() {
            if (this.textures.exists('mountain')) return;
            const g = this.make.graphics();
            g.fillStyle(0x333344); // Darker silhouette
            g.beginPath();
            g.moveTo(0, 200);
            // Jagged Peaks
            g.lineTo(40, 120);
            g.lineTo(80, 160);
            g.lineTo(120, 50); // High Peak
            g.lineTo(160, 140);
            g.lineTo(200, 200);
            g.fillPath();
            g.generateTexture('mountain', 200, 200);
        }

        makeEarthTexture() {
            if (this.textures.exists('earth')) return;
            const g = this.make.graphics();

            // Atmosphere Glow
            g.fillStyle(0x4fc3f7, 0.3);
            g.fillCircle(64, 64, 62);

            // Ocean
            g.fillStyle(0x1565c0);
            g.fillCircle(64, 64, 60);

            // Continents (Simplified to simple circles/blobs)
            g.fillStyle(0x4caf50);
            g.fillCircle(40, 50, 15); // N. America ish
            g.fillCircle(80, 40, 10); // Europe ish
            g.fillCircle(70, 80, 12); // Africa ish
            g.fillCircle(30, 90, 10); // S. America ish

            // Clouds (White swirls)
            g.fillStyle(0xffffff, 0.8);
            g.fillCircle(40, 45, 8);
            g.fillCircle(80, 75, 12);
            g.fillCircle(90, 40, 6);

            // Shadow (Phase) - Using Arc instead of Bezier
            g.fillStyle(0x000000, 0.6);
            g.beginPath();
            // Draw a dark semi-circle shadow
            g.arc(64, 64, 60, -Math.PI * 0.25, Math.PI * 0.75, false);
            g.fillPath();

            g.generateTexture('earth', 128, 128);
        }

        makeFlagTexture() {
            if (this.textures.exists('flag')) return;
            const g = this.make.graphics();
            g.fillStyle(0xffffff); // Pole
            g.fillRect(0, 0, 5, 60);
            g.fillStyle(0xff0000); // Flag
            g.fillTriangle(5, 0, 5, 30, 40, 15);
            g.generateTexture('flag', 40, 60);
        }

        makeRockTexture() {
            if (this.textures.exists('rock')) return;
            const g = this.make.graphics();
            g.fillStyle(0x555555);
            // Simplified Rock (Polygon)
            g.fillTriangle(0, 40, 25, 0, 50, 40);
            // Highlight
            g.fillStyle(0x777777);
            g.fillTriangle(10, 40, 25, 10, 40, 40);
            g.generateTexture('rock', 50, 40);
        }

        makeDustTexture() {
            if (this.textures.exists('dust')) return;
            const g = this.make.graphics();
            g.fillStyle(0xdddddd, 0.8);
            g.fillCircle(5, 5, 5);
            g.generateTexture('dust', 10, 10);
        }
    }

    // Expose to Global
    window.MoonGame.Drive = DriveGame;

})();
