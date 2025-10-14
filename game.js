class CometQuest {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.gameRunning = false;
        this.score = 0;
        this.level = 1;
        this.lives = 3;
        this.comets = [];
        this.asteroids = [];
        this.projectiles = [];
        this.explosions = [];
        this.powerUps = [];
        this.player = {
            x: 80,
            y: this.canvas.height / 2 - 20,
            width: 50,
            height: 30,
            speed: 6,
            vx: 0,
            vy: 0,
            angle: 0,
            thrusterIntensity: 0,
            health: 100
        };
        
        this.mouse = { x: 0, y: 0, clicked: false };
        this.keys = {};
        this.stars = [];
        this.particles = [];
        this.animationFrame = 0;
        this.lastShot = 0;
        this.shootCooldown = 150; // ms
        
        // Level progression
        this.levelConfig = {
            1: { cometSpawnRate: 2000, asteroidSpawnRate: 4000, cometSpeed: 1.5, asteroidSpeed: 2 },
            2: { cometSpawnRate: 1800, asteroidSpawnRate: 3500, cometSpeed: 1.8, asteroidSpeed: 2.3 },
            3: { cometSpawnRate: 1500, asteroidSpawnRate: 3000, cometSpeed: 2.1, asteroidSpeed: 2.6 },
            4: { cometSpawnRate: 1200, asteroidSpawnRate: 2500, cometSpeed: 2.4, asteroidSpeed: 2.9 },
            5: { cometSpawnRate: 1000, asteroidSpawnRate: 2000, cometSpeed: 2.7, asteroidSpeed: 3.2 }
        };
        
        this.init();
    }
    
    init() {
        // Create enhanced animated star field
        for (let i = 0; i < 300; i++) {
            this.stars.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                size: Math.random() * 4 + 0.5,
                speed: Math.random() * 4 + 0.5,
                opacity: Math.random() * 0.8 + 0.2,
                twinkle: Math.random() * Math.PI * 2,
                color: Math.random() > 0.8 ? '#fbbf24' : (Math.random() > 0.6 ? '#8b5cf6' : '#ffffff'),
                type: Math.random() > 0.9 ? 'nebula' : 'star'
            });
        }
        
        // Enhanced event listeners
        document.getElementById('playBtn').addEventListener('click', () => {
            this.toggleGame();
        });
        
        // Keyboard controls (backup)
        document.addEventListener('keydown', (e) => {
            this.keys[e.code] = true;
            
            // Shooting with spacebar
            if (e.code === 'Space' && this.gameRunning) {
                e.preventDefault();
                this.shoot();
            }
        });
        
        document.addEventListener('keyup', (e) => {
            this.keys[e.code] = false;
        });
        
        // Enhanced mouse controls
        this.canvas.addEventListener('mousemove', (e) => {
            const rect = this.canvas.getBoundingClientRect();
            this.mouse.x = e.clientX - rect.left;
            this.mouse.y = e.clientY - rect.top;
        });
        
        // Mouse shooting
        this.canvas.addEventListener('mousedown', (e) => {
            if (this.gameRunning) {
                this.mouse.clicked = true;
                this.shoot();
            }
        });
        
        this.canvas.addEventListener('mouseup', (e) => {
            this.mouse.clicked = false;
        });
        
        // Touch support
        this.canvas.addEventListener('touchstart', (e) => {
            e.preventDefault();
            const touch = e.touches[0];
            const rect = this.canvas.getBoundingClientRect();
            this.mouse.x = touch.clientX - rect.left;
            this.mouse.y = touch.clientY - rect.top;
            this.mouse.clicked = true;
            if (this.gameRunning) this.shoot();
        });
        
        this.canvas.addEventListener('touchmove', (e) => {
            e.preventDefault();
            const touch = e.touches[0];
            const rect = this.canvas.getBoundingClientRect();
            this.mouse.x = touch.clientX - rect.left;
            this.mouse.y = touch.clientY - rect.top;
        });
        
        this.canvas.addEventListener('touchend', (e) => {
            e.preventDefault();
            this.mouse.clicked = false;
        });
        
        this.animate();
    }
    
    toggleGame() {
        if (!this.gameRunning) {
            this.startGame();
        } else {
            this.stopGame();
        }
    }
    
    startGame() {
        this.gameRunning = true;
        this.score = 0;
        this.level = 1;
        this.lives = 3;
        this.comets = [];
        this.asteroids = [];
        this.projectiles = [];
        this.explosions = [];
        this.powerUps = [];
        this.particles = [];
        
        // Reset player
        this.player.x = 80;
        this.player.y = this.canvas.height / 2 - 15;
        this.player.vx = 0;
        this.player.vy = 0;
        this.player.angle = 0;
        this.player.health = 100;
        
        document.getElementById('playBtn').textContent = '⏸️ Pause Mission';
        
        // Start spawners
        this.startSpawners();
    }
    
    stopGame() {
        this.gameRunning = false;
        this.clearSpawners();
        document.getElementById('playBtn').textContent = '🚀 Begin Space Mission';
        
        // Update displays
        document.getElementById('playerScore').textContent = this.score;
        
        // Show final stats
        this.showGameOverStats();
    }
    
    startSpawners() {
        this.clearSpawners();
        const config = this.levelConfig[Math.min(this.level, 5)];
        
        // Comet spawner
        this.cometSpawner = setInterval(() => {
            this.spawnComet();
        }, config.cometSpawnRate);
        
        // Asteroid spawner  
        this.asteroidSpawner = setInterval(() => {
            this.spawnAsteroid();
        }, config.asteroidSpawnRate);
        
        // Power-up spawner
        this.powerUpSpawner = setInterval(() => {
            if (Math.random() < 0.3) {
                this.spawnPowerUp();
            }
        }, 8000);
        
        // Level progression
        this.levelTimer = setInterval(() => {
            this.checkLevelUp();
        }, 30000); // Check every 30 seconds
    }
    
    clearSpawners() {
        if (this.cometSpawner) clearInterval(this.cometSpawner);
        if (this.asteroidSpawner) clearInterval(this.asteroidSpawner);
        if (this.powerUpSpawner) clearInterval(this.powerUpSpawner);
        if (this.levelTimer) clearInterval(this.levelTimer);
    }
    
    checkLevelUp() {
        const requiredScore = this.level * 200;
        if (this.score >= requiredScore && this.level < 5) {
            this.level++;
            this.startSpawners(); // Restart with new difficulty
            this.showLevelUpMessage();
        }
    }
    
    handleInput() {
        if (!this.gameRunning) return;
        
        const acceleration = 0.4;
        const maxSpeed = this.player.speed;
        const friction = 0.88;
        
        // Mouse movement (primary control)
        const targetX = this.mouse.x - this.player.width / 2;
        const targetY = this.mouse.y - this.player.height / 2;
        
        const dx = targetX - this.player.x;
        const dy = targetY - this.player.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance > 5) {
            const moveX = (dx / distance) * acceleration * 2;
            const moveY = (dy / distance) * acceleration * 2;
            
            this.player.vx += moveX;
            this.player.vy += moveY;
            this.player.thrusterIntensity = Math.min(distance / 100, 1);
        }
        
        // Keyboard backup controls (WASD + Arrow keys)
        this.player.thrusterIntensity = Math.max(this.player.thrusterIntensity, 0);
        
        if (this.keys['KeyW'] || this.keys['ArrowUp']) {
            this.player.vy -= acceleration;
            this.player.thrusterIntensity = Math.max(this.player.thrusterIntensity, 0.8);
        }
        if (this.keys['KeyS'] || this.keys['ArrowDown']) {
            this.player.vy += acceleration;
            this.player.thrusterIntensity = Math.max(this.player.thrusterIntensity, 0.8);
        }
        if (this.keys['KeyA'] || this.keys['ArrowLeft']) {
            this.player.vx -= acceleration;
            this.player.thrusterIntensity = Math.max(this.player.thrusterIntensity, 0.6);
        }
        if (this.keys['KeyD'] || this.keys['ArrowRight']) {
            this.player.vx += acceleration;
            this.player.thrusterIntensity = Math.max(this.player.thrusterIntensity, 1.0);
        }
        
        // Limit speed
        this.player.vx = Math.max(-maxSpeed, Math.min(maxSpeed, this.player.vx));
        this.player.vy = Math.max(-maxSpeed, Math.min(maxSpeed, this.player.vy));
        
        // Apply friction
        this.player.vx *= friction;
        this.player.vy *= friction;
        
        // Update position
        this.player.x += this.player.vx;
        this.player.y += this.player.vy;
        
        // Calculate angle based on movement
        if (Math.abs(this.player.vx) > 0.1 || Math.abs(this.player.vy) > 0.1) {
            this.player.angle = Math.atan2(this.player.vy, this.player.vx) * 0.1;
        } else {
            this.player.angle *= 0.9;
        }
        
        // Auto-shoot when mouse clicked
        if (this.mouse.clicked && Date.now() - this.lastShot > this.shootCooldown) {
            this.shoot();
        }
    }
    
    shoot() {
        if (Date.now() - this.lastShot < this.shootCooldown) return;
        
        // Projectile from spaceship tip
        const projectile = {
            x: this.player.x + this.player.width,
            y: this.player.y + this.player.height / 2,
            width: 6,
            height: 3,
            speed: 15,
            life: 80,
            color: '#fbbf24',
            damage: 25
        };
        
        this.projectiles.push(projectile);
        this.lastShot = Date.now();
        
        // Enhanced muzzle flash
        this.createMuzzleFlash(projectile.x, projectile.y);
    }
    
    spawnComet() {
        const config = this.levelConfig[Math.min(this.level, 5)];
        const cometTypes = [
            { icon: '☄️', color: '#3b82f6', points: 25, size: 1.0, health: 1 },
            { icon: '💫', color: '#8b5cf6', points: 35, size: 1.1, health: 1 },
            { icon: '✨', color: '#f59e0b', points: 50, size: 1.2, health: 1 },
            { icon: '🌟', color: '#10b981', points: 40, size: 0.9, health: 1 }
        ];
        
        const type = cometTypes[Math.floor(Math.random() * cometTypes.length)];
        
        const comet = {
            x: this.canvas.width + 20,
            y: Math.random() * (this.canvas.height - 80) + 40,
            width: 45 * type.size,
            height: 45 * type.size,
            speed: config.cometSpeed + Math.random() * 0.8,
            icon: type.icon,
            color: type.color,
            points: type.points,
            health: type.health,
            maxHealth: type.health,
            pulse: Math.random() * Math.PI * 2,
            rotation: 0,
            rotationSpeed: (Math.random() - 0.5) * 0.15,
            type: 'comet'
        };
        
        this.comets.push(comet);
    }
    
    spawnAsteroid() {
        const config = this.levelConfig[Math.min(this.level, 5)];
        const asteroidTypes = [
            { icon: '🪨', color: '#64748b', points: 15, size: 0.8, health: 2 },
            { icon: '⚫', color: '#374151', points: 20, size: 1.0, health: 3 },
            { icon: '🌑', color: '#1f2937', points: 30, size: 1.3, health: 4 },
            { icon: '💎', color: '#06b6d4', points: 100, size: 0.7, health: 1 } // Rare gem
        ];
        
        const type = asteroidTypes[Math.floor(Math.random() * asteroidTypes.length)];
        
        const asteroid = {
            x: this.canvas.width + 20,
            y: Math.random() * (this.canvas.height - 100) + 50,
            width: 55 * type.size,
            height: 55 * type.size,
            speed: config.asteroidSpeed + Math.random() * 0.5,
            icon: type.icon,
            color: type.color,
            points: type.points,
            health: type.health,
            maxHealth: type.health,
            rotation: 0,
            rotationSpeed: (Math.random() - 0.5) * 0.2,
            type: 'asteroid',
            dangerous: true
        };
        
        this.asteroids.push(asteroid);
    }
    
    spawnPowerUp() {
        const powerUpTypes = [
            { icon: '❤️', color: '#dc2626', effect: 'heal', value: 25 },
            { icon: '⚡', color: '#fbbf24', effect: 'speed', value: 2000 },
            { icon: '🔫', color: '#8b5cf6', effect: 'rapidFire', value: 3000 },
            { icon: '🛡️', color: '#059669', effect: 'shield', value: 5000 }
        ];
        
        const type = powerUpTypes[Math.floor(Math.random() * powerUpTypes.length)];
        
        const powerUp = {
            x: this.canvas.width + 20,
            y: Math.random() * (this.canvas.height - 60) + 30,
            width: 35,
            height: 35,
            speed: 1.5,
            icon: type.icon,
            color: type.color,
            effect: type.effect,
            value: type.value,
            pulse: 0,
            type: 'powerUp'
        };
        
        this.powerUps.push(powerUp);
    }
    
    checkCollisions() {
        // Player-Comet collisions (collect)
        for (let i = this.comets.length - 1; i >= 0; i--) {
            const comet = this.comets[i];
            
            if (this.isColliding(this.player, comet)) {
                this.collectComet(comet, i);
                continue;
            }
            
            // Projectile-Comet collisions
            for (let j = this.projectiles.length - 1; j >= 0; j--) {
                const projectile = this.projectiles[j];
                if (this.isColliding(projectile, comet)) {
                    this.collectComet(comet, i);
                    this.createProjectileHit(projectile.x, projectile.y);
                    this.projectiles.splice(j, 1);
                    break;
                }
            }
            
            // Remove off-screen comets
            if (comet.x + comet.width < 0) {
                this.comets.splice(i, 1);
            }
        }
        
        // Player-Asteroid collisions (damage)
        for (let i = this.asteroids.length - 1; i >= 0; i--) {
            const asteroid = this.asteroids[i];
            
            if (this.isColliding(this.player, asteroid)) {
                this.playerTakeDamage(20);
                this.createExplosion(asteroid.x + asteroid.width/2, asteroid.y + asteroid.height/2, 'damage');
                this.asteroids.splice(i, 1);
                continue;
            }
            
            // Projectile-Asteroid collisions
            for (let j = this.projectiles.length - 1; j >= 0; j--) {
                const projectile = this.projectiles[j];
                if (this.isColliding(projectile, asteroid)) {
                    asteroid.health -= projectile.damage;
                    this.createProjectileHit(projectile.x, projectile.y);
                    this.projectiles.splice(j, 1);
                    
                    if (asteroid.health <= 0) {
                        this.destroyAsteroid(asteroid, i);
                    }
                    break;
                }
            }
            
            // Remove off-screen asteroids
            if (asteroid.x + asteroid.width < 0) {
                this.asteroids.splice(i, 1);
            }
        }
        
        // Player-PowerUp collisions
        for (let i = this.powerUps.length - 1; i >= 0; i--) {
            const powerUp = this.powerUps[i];
            
            if (this.isColliding(this.player, powerUp)) {
                this.collectPowerUp(powerUp, i);
                continue;
            }
            
            // Remove off-screen power-ups
            if (powerUp.x + powerUp.width < 0) {
                this.powerUps.splice(i, 1);
            }
        }
        
        // Remove off-screen projectiles
        this.projectiles = this.projectiles.filter(p => {
            p.life--;
            return p.x < this.canvas.width && p.life > 0;
        });
    }
    
    collectComet(comet, index) {
        this.score += comet.points;
        this.comets.splice(index, 1);
        
        document.getElementById('playerScore').textContent = this.score;
        
        this.createCollectionExplosion(comet.x + comet.width/2, comet.y + comet.height/2, comet.color);
        this.showFloatingText(comet.x + comet.width/2, comet.y, `+${comet.points}`, comet.color);
    }
    
    destroyAsteroid(asteroid, index) {
        this.score += asteroid.points;
        this.asteroids.splice(index, 1);
        
        document.getElementById('playerScore').textContent = this.score;
        
        this.createExplosion(asteroid.x + asteroid.width/2, asteroid.y + asteroid.height/2, 'destroy');
        this.showFloatingText(asteroid.x + asteroid.width/2, asteroid.y, `+${asteroid.points}`, asteroid.color);
    }
    
    collectPowerUp(powerUp, index) {
        this.powerUps.splice(index, 1);
        
        // Apply power-up effect
        switch (powerUp.effect) {
            case 'heal':
                this.player.health = Math.min(100, this.player.health + powerUp.value);
                this.showNotification('Health restored!', '#dc2626');
                break;
            case 'speed':
                this.player.speed = 8;
                setTimeout(() => { this.player.speed = 6; }, powerUp.value);
                this.showNotification('Speed boost activated!', '#fbbf24');
                break;
            case 'rapidFire':
                this.shootCooldown = 75;
                setTimeout(() => { this.shootCooldown = 150; }, powerUp.value);
                this.showNotification('Rapid fire enabled!', '#8b5cf6');
                break;
            case 'shield':
                // Implement shield logic here if needed
                this.showNotification('Shield activated!', '#059669');
                break;
        }
        
        this.createCollectionExplosion(powerUp.x + powerUp.width/2, powerUp.y + powerUp.height/2, powerUp.color);
    }
    
    playerTakeDamage(damage) {
        this.player.health -= damage;
        
        if (this.player.health <= 0) {
            this.lives--;
            this.player.health = 100;
            
            if (this.lives <= 0) {
                this.stopGame();
                return;
            }
            
            this.showNotification(`Life lost! ${this.lives} remaining`, '#dc2626');
        }
    }
    
    isColliding(rect1, rect2) {
        return rect1.x < rect2.x + rect2.width &&
               rect1.x + rect1.width > rect2.x &&
               rect1.y < rect2.y + rect2.height &&
               rect1.y + rect1.height > rect2.y;
    }
    
    createCollectionExplosion(x, y, color) {
        for (let i = 0; i < 20; i++) {
            this.particles.push({
                x: x,
                y: y,
                vx: (Math.random() - 0.5) * 15,
                vy: (Math.random() - 0.5) * 15,
                life: 45,
                maxLife: 45,
                color: color,
                size: Math.random() * 5 + 2,
                alpha: 1
            });
        }
    }
    
    createExplosion(x, y, type) {
        const colors = type === 'destroy' ? ['#ff4444', '#ff8800', '#ffff00'] : ['#ff0000', '#ff4444'];
        
        for (let i = 0; i < 25; i++) {
            this.particles.push({
                x: x,
                y: y,
                vx: (Math.random() - 0.5) * 20,
                vy: (Math.random() - 0.5) * 20,
                life: 35,
                maxLife: 35,
                color: colors[Math.floor(Math.random() * colors.length)],
                size: Math.random() * 6 + 3,
                alpha: 1
            });
        }
    }
    
    createMuzzleFlash(x, y) {
        for (let i = 0; i < 10; i++) {
            this.particles.push({
                x: x,
                y: y,
                vx: Math.random() * 6 - 3,
                vy: Math.random() * 6 - 3,
                life: 10,
                maxLife: 10,
                color: '#fbbf24',
                size: Math.random() * 4 + 2,
                alpha: 1
            });
        }
    }
    
    createProjectileHit(x, y) {
        for (let i = 0; i < 8; i++) {
            this.particles.push({
                x: x,
                y: y,
                vx: (Math.random() - 0.5) * 8,
                vy: (Math.random() - 0.5) * 8,
                life: 18,
                maxLife: 18,
                color: '#ffffff',
                size: Math.random() * 3 + 1,
                alpha: 1
            });
        }
    }
    
    showFloatingText(x, y, text, color) {
        this.particles.push({
            x: x,
            y: y,
            vx: 0,
            vy: -4,
            life: 70,
            maxLife: 70,
            color: color,
            text: text,
            isText: true,
            alpha: 1,
            size: 18
        });
    }
    
    showLevelUpMessage() {
        this.showFloatingText(this.canvas.width/2, this.canvas.height/2, `LEVEL ${this.level}!`, '#fbbf24');
        this.showNotification(`Level ${this.level} reached! Difficulty increased!`, '#fbbf24');
    }
    
    showNotification(message, color) {
        // Create notification element (you can implement this in HTML)
        console.log(message); // Temporary console log
    }
    
    showGameOverStats() {
        console.log(`Game Over! Final Score: ${this.score}, Level: ${this.level}`);
    }
    
    update() {
        if (!this.gameRunning) return;
        
        this.animationFrame++;
        
        // Handle input
        this.handleInput();
        
        // Keep player in bounds with smooth bouncing
        if (this.player.x < 0) {
            this.player.x = 0;
            this.player.vx *= -0.3;
        }
        if (this.player.x + this.player.width > this.canvas.width) {
            this.player.x = this.canvas.width - this.player.width;
            this.player.vx *= -0.3;
        }
        if (this.player.y < 0) {
            this.player.y = 0;
            this.player.vy *= -0.3;
        }
        if (this.player.y + this.player.height > this.canvas.height) {
            this.player.y = this.canvas.height - this.player.height;
            this.player.vy *= -0.3;
        }
        
        // Update comets
        this.comets.forEach(comet => {
            comet.x -= comet.speed;
            comet.pulse += 0.15;
            comet.rotation += comet.rotationSpeed;
        });
        
        // Update asteroids
        this.asteroids.forEach(asteroid => {
            asteroid.x -= asteroid.speed;
            asteroid.rotation += asteroid.rotationSpeed;
        });
        
        // Update power-ups
        this.powerUps.forEach(powerUp => {
            powerUp.x -= 2;
            powerUp.pulse += 0.12;
        });
        
        // Update projectiles
        this.projectiles.forEach(projectile => {
            projectile.x += projectile.speed;
        });
        
        // Update enhanced stars
        this.stars.forEach(star => {
            star.x -= star.speed;
            star.twinkle += 0.08;
            if (star.x < -15) {
                star.x = this.canvas.width + 15;
                star.y = Math.random() * this.canvas.height;
            }
        });
        
        // Update particles
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const particle = this.particles[i];
            particle.x += particle.vx || 0;
            particle.y += particle.vy || 0;
            particle.life--;
            particle.alpha = particle.life / particle.maxLife;
            
            if (particle.isText) {
                particle.vy *= 0.96;
                particle.size *= 0.995;
            } else {
                // Add gravity to explosion particles
                particle.vy += 0.2;
                particle.vx *= 0.98;
            }
            
            if (particle.life <= 0) {
                this.particles.splice(i, 1);
            }
        }
        
        this.checkCollisions();
    }
    
    draw() {
        // Enhanced animated background
        const time = this.animationFrame * 0.02;
        const gradient = this.ctx.createRadialGradient(
            this.canvas.width/2, this.canvas.height/2, 0,
            this.canvas.width/2, this.canvas.height/2, Math.max(this.canvas.width, this.canvas.height)
        );
        gradient.addColorStop(0, `hsl(${235 + Math.sin(time) * 5}, 65%, 8%)`);
        gradient.addColorStop(0.3, `hsl(${225 + Math.cos(time * 0.7) * 5}, 55%, 12%)`);
        gradient.addColorStop(0.7, `hsl(${245 + Math.sin(time * 0.5) * 5}, 60%, 6%)`);
        gradient.addColorStop(1, `hsl(${220 + Math.sin(time * 0.3) * 5}, 50%, 4%)`);
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Draw enhanced starfield with nebula
        this.stars.forEach(star => {
            this.ctx.save();
            
            if (star.type === 'nebula') {
                // Nebula clouds
                this.ctx.globalAlpha = star.opacity * 0.3 * (0.5 + 0.5 * Math.sin(star.twinkle));
                const nebulaGradient = this.ctx.createRadialGradient(
                    star.x, star.y, 0,
                    star.x, star.y, star.size * 15
                );
                nebulaGradient.addColorStop(0, star.color);
                nebulaGradient.addColorStop(1, 'transparent');
                this.ctx.fillStyle = nebulaGradient;
                this.ctx.beginPath();
                this.ctx.arc(star.x, star.y, star.size * 15, 0, Math.PI * 2);
                this.ctx.fill();
            } else {
                // Regular stars with enhanced twinkling
                this.ctx.globalAlpha = star.opacity * (0.4 + 0.6 * Math.sin(star.twinkle));
                this.ctx.fillStyle = star.color;
                
                const twinkleSize = star.size * (0.7 + 0.6 * Math.sin(star.twinkle));
                this.ctx.shadowColor = star.color;
                this.ctx.shadowBlur = twinkleSize * 2;
                
                this.ctx.beginPath();
                this.ctx.arc(star.x, star.y, twinkleSize, 0, Math.PI * 2);
                this.ctx.fill();
            }
            
            this.ctx.restore();
        });
        
        // Draw comets
        this.comets.forEach(comet => {
            this.drawSpaceObject(comet, true);
        });
        
        // Draw asteroids
        this.asteroids.forEach(asteroid => {
            this.drawSpaceObject(asteroid, false);
        });
        
        // Draw power-ups
        this.powerUps.forEach(powerUp => {
            this.ctx.save();
            
            const pulseFactor = 1 + Math.sin(powerUp.pulse) * 0.2;
            const centerX = powerUp.x + powerUp.width / 2;
            const centerY = powerUp.y + powerUp.height / 2;
            
            this.ctx.translate(centerX, centerY);
            this.ctx.scale(pulseFactor, pulseFactor);
            
            // Glow effect
            this.ctx.shadowColor = powerUp.color;
            this.ctx.shadowBlur = 25;
            this.ctx.fillStyle = powerUp.color;
            this.ctx.globalAlpha = 0.6;
            this.ctx.beginPath();
            this.ctx.arc(0, 0, powerUp.width * 0.7, 0, Math.PI * 2);
            this.ctx.fill();
            
            // Icon
            this.ctx.globalAlpha = 1;
            this.ctx.font = `${powerUp.width * 0.7}px Arial`;
            this.ctx.textAlign = 'center';
            this.ctx.textBaseline = 'middle';
            this.ctx.fillStyle = '#ffffff';
            this.ctx.fillText(powerUp.icon, 0, 0);
            
            this.ctx.restore();
        });
        
        // Draw projectiles with enhanced trails
        this.projectiles.forEach(projectile => {
            this.ctx.save();
            
            // Multiple trail segments for better effect
            for (let i = 0; i < 5; i++) {
                this.ctx.globalAlpha = 0.8 - (i * 0.15);
                this.ctx.strokeStyle = projectile.color;
                this.ctx.lineWidth = 4 - i;
                this.ctx.beginPath();
                this.ctx.moveTo(projectile.x - (i * 5), projectile.y + projectile.height/2);
                this.ctx.lineTo(projectile.x - ((i + 1) * 5), projectile.y + projectile.height/2);
                this.ctx.stroke();
            }
            
            // Projectile core
            this.ctx.globalAlpha = 1;
            this.ctx.fillStyle = projectile.color;
            this.ctx.shadowColor = projectile.color;
            this.ctx.shadowBlur = 15;
            
            // Animated projectile shape
            const pulseSize = 1 + Math.sin(this.animationFrame * 0.3) * 0.2;
            this.ctx.beginPath();
            this.ctx.ellipse(
                projectile.x + projectile.width/2, 
                projectile.y + projectile.height/2, 
                projectile.width * pulseSize, 
                projectile.height, 
                0, 0, Math.PI * 2
            );
            this.ctx.fill();
            
            this.ctx.restore();
        });
        
        // Draw enhanced spaceship
        this.drawSpaceship();
        
        // Draw particles with enhanced effects
        this.particles.forEach(particle => {
            this.ctx.save();
            this.ctx.globalAlpha = particle.alpha;
            
            if (particle.isText) {
                this.ctx.fillStyle = particle.color;
                this.ctx.font = `bold ${particle.size}px Inter`;
                this.ctx.textAlign = 'center';
                this.ctx.textBaseline = 'middle';
                this.ctx.strokeStyle = '#000';
                this.ctx.lineWidth = 3;
                this.ctx.strokeText(particle.text, particle.x, particle.y);
                this.ctx.fillText(particle.text, particle.x, particle.y);
            } else {
                this.ctx.fillStyle = particle.color;
                this.ctx.shadowColor = particle.color;
                this.ctx.shadowBlur = particle.size * 3;
                this.ctx.beginPath();
                this.ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
                this.ctx.fill();
            }
            
            this.ctx.restore();
        });
        
        // Enhanced HUD
        this.drawHUD();
    }
    
    drawSpaceObject(obj, isComet) {
        this.ctx.save();
        
        const centerX = obj.x + obj.width / 2;
        const centerY = obj.y + obj.height / 2;
        
        this.ctx.translate(centerX, centerY);
        this.ctx.rotate(obj.rotation);
        
        if (isComet) {
            // Comet with pulsing glow
            const pulseFactor = 1 + Math.sin(obj.pulse) * 0.2;
            this.ctx.scale(pulseFactor, pulseFactor);
        }
        
        // Outer glow
        this.ctx.shadowColor = obj.color;
        this.ctx.shadowBlur = 25;
        this.ctx.fillStyle = obj.color;
        this.ctx.globalAlpha = 0.5;
        this.ctx.beginPath();
        this.ctx.arc(0, 0, obj.width * 0.6, 0, Math.PI * 2);
        this.ctx.fill();
        
        // Inner core with health indication for asteroids
        if (!isComet && obj.health < obj.maxHealth) {
            // Damage visualization
            this.ctx.globalAlpha = 0.8;
            this.ctx.fillStyle = '#ff4444';
        } else {
            this.ctx.globalAlpha = 0.9;
            this.ctx.fillStyle = obj.color;
        }
        
        this.ctx.beginPath();
        this.ctx.arc(0, 0, obj.width * 0.35, 0, Math.PI * 2);
        this.ctx.fill();
        
        // Icon
        this.ctx.globalAlpha = 1;
        this.ctx.font = `${obj.width * 0.6}px Arial`;
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.fillStyle = '#ffffff';
        this.ctx.fillText(obj.icon, 0, 0);
        
        this.ctx.restore();
    }
    
    drawSpaceship() {
        this.ctx.save();
        
        const centerX = this.player.x + this.player.width / 2;
        const centerY = this.player.y + this.player.height / 2;
        
        this.ctx.translate(centerX, centerY);
        this.ctx.rotate(this.player.angle);
        
        // Health-based color
        const healthPercent = this.player.health / 100;
        const shipHue = healthPercent > 0.6 ? 210 : (healthPercent > 0.3 ? 45 : 0);
        
        // Enhanced spaceship body with gradient
        const shipGradient = this.ctx.createLinearGradient(-25, -15, 25, 15);
        shipGradient.addColorStop(0, `hsl(${shipHue}, 80%, 45%)`);
        shipGradient.addColorStop(0.5, `hsl(${shipHue}, 70%, 60%)`);
        shipGradient.addColorStop(1, `hsl(${shipHue}, 60%, 75%)`);
        
        this.ctx.fillStyle = shipGradient;
        this.ctx.shadowColor = `hsl(${shipHue}, 70%, 60%)`;
        this.ctx.shadowBlur = 20;
        
        // Main body - more detailed shape
        this.ctx.beginPath();
        this.ctx.moveTo(25, 0);
        this.ctx.lineTo(15, -8);
        this.ctx.lineTo(-10, -12);
        this.ctx.lineTo(-25, -8);
        this.ctx.lineTo(-20, 0);
        this.ctx.lineTo(-25, 8);
        this.ctx.lineTo(-10, 12);
        this.ctx.lineTo(15, 8);
        this.ctx.closePath();
        this.ctx.fill();
        
        // Cockpit
        this.ctx.fillStyle = '#fbbf24';
        this.ctx.shadowBlur = 10;
        this.ctx.beginPath();
        this.ctx.ellipse(12, 0, 10, 6, 0, 0, Math.PI * 2);
        this.ctx.fill();
        
        // Wing details
        this.ctx.fillStyle = `hsl(${shipHue}, 50%, 40%)`;
        this.ctx.shadowBlur = 5;
        this.ctx.beginPath();
        this.ctx.ellipse(-5, -10, 8, 3, 0, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.beginPath();
        this.ctx.ellipse(-5, 10, 8, 3, 0, 0, Math.PI * 2);
        this.ctx.fill();
        
        // Enhanced thrusters with multiple flame layers
        if (this.player.thrusterIntensity > 0) {
            const flames = [
                { color: '#fbbf24', intensity: 1.0, size: 1.0 },
                { color: '#f59e0b', intensity: 0.8, size: 0.8 },
                { color: '#dc2626', intensity: 0.6, size: 0.6 },
                { color: '#7c2d12', intensity: 0.4, size: 0.4 }
            ];
            
            flames.forEach((flame, index) => {
                for (let i = 0; i < 4; i++) {
                    this.ctx.globalAlpha = Math.random() * this.player.thrusterIntensity * flame.intensity;
                    const thrusterLength = (20 + Math.random() * 15) * flame.size;
                    const thrusterWidth = (4 + Math.random() * 6) * flame.size;
                    
                    this.ctx.fillStyle = flame.color;
                    this.ctx.beginPath();
                    this.ctx.ellipse(
                        -25 - thrusterLength/2, 
                        (Math.random() * 10 - 5) * flame.size, 
                        thrusterLength, 
                        thrusterWidth, 
                        0, 0, Math.PI * 2
                    );
                    this.ctx.fill();
                }
            });
        }
        
        this.ctx.restore();
    }
    
    drawHUD() {
        if (!this.gameRunning) return;
        
        this.ctx.save();
        
        // HUD Background
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        this.ctx.fillRect(10, 10, 280, 120);
        
        // Border
        this.ctx.strokeStyle = '#3b82f6';
        this.ctx.lineWidth = 2;
        this.ctx.strokeRect(10, 10, 280, 120);
        
        // Score
        this.ctx.fillStyle = '#ffffff';
        this.ctx.font = 'bold 18px Inter';
        this.ctx.textAlign = 'left';
        this.ctx.fillText(`Score: ${this.score}`, 20, 35);
        
        // Level
        this.ctx.fillStyle = '#fbbf24';
        this.ctx.fillText(`Level: ${this.level}`, 20, 55);
        
        // Lives
        this.ctx.fillStyle = '#dc2626';
        this.ctx.fillText(`Lives: ${this.lives}`, 20, 75);
        
        // Health bar
        const healthBarWidth = 100;
        const healthBarHeight = 8;
        const healthPercent = this.player.health / 100;
        
        this.ctx.fillStyle = '#333333';
        this.ctx.fillRect(20, 85, healthBarWidth, healthBarHeight);
        
        this.ctx.fillStyle = healthPercent > 0.6 ? '#10b981' : (healthPercent > 0.3 ? '#f59e0b' : '#dc2626');
        this.ctx.fillRect(20, 85, healthBarWidth * healthPercent, healthBarHeight);
        
        this.ctx.strokeStyle = '#ffffff';
        this.ctx.lineWidth = 1;
        this.ctx.strokeRect(20, 85, healthBarWidth, healthBarHeight);
        
        this.ctx.fillStyle = '#ffffff';
        this.ctx.font = '12px Inter';
        this.ctx.fillText(`Health: ${Math.round(this.player.health)}%`, 20, 105);
        
        // Instructions
        this.ctx.fillStyle = 'rgba(59, 130, 246, 0.8)';
        this.ctx.fillRect(this.canvas.width - 220, 10, 210, 80);
        
        this.ctx.fillStyle = '#ffffff';
        this.ctx.font = '12px Inter';
        this.ctx.textAlign = 'left';
        this.ctx.fillText('🖱️ Mouse: Move & Shoot', this.canvas.width - 210, 30);
        this.ctx.fillText('⌨️ WASD/Arrows: Move', this.canvas.width - 210, 45);
        this.ctx.fillText('🎯 Collect: Blue comets', this.canvas.width - 210, 60);
        this.ctx.fillText('💥 Destroy: Gray asteroids', this.canvas.width - 210, 75);
        
        this.ctx.restore();
    }
    
    animate() {
        this.update();
        this.draw();
        requestAnimationFrame(() => this.animate());
    }
}

// Initialize enhanced game
window.addEventListener('load', () => {
    const game = new CometQuest();
    window.cometGame = game;
});

// Prevent context menu and handle focus
document.getElementById('gameCanvas')?.addEventListener('contextmenu', (e) => {
    e.preventDefault();
});

// Focus canvas for input
document.getElementById('gameCanvas')?.addEventListener('click', () => {
    document.getElementById('gameCanvas').focus();
});