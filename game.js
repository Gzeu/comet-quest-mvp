class CometQuest {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.gameRunning = false;
        this.score = 0;
        this.infoBits = [];
        this.projectiles = [];
        this.explosions = [];
        this.player = {
            x: 80,
            y: this.canvas.height / 2 - 20,
            width: 50,
            height: 30,
            speed: 6,
            vx: 0,
            vy: 0,
            angle: 0,
            thrusterIntensity: 0
        };
        
        this.keys = {};
        this.stars = [];
        this.particles = [];
        this.animationFrame = 0;
        
        this.init();
    }
    
    init() {
        // Create animated star field
        for (let i = 0; i < 200; i++) {
            this.stars.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                size: Math.random() * 3 + 0.5,
                speed: Math.random() * 3 + 0.5,
                opacity: Math.random() * 0.8 + 0.2,
                twinkle: Math.random() * Math.PI * 2,
                color: Math.random() > 0.7 ? '#fbbf24' : '#ffffff'
            });
        }
        
        // Enhanced event listeners
        document.getElementById('playBtn').addEventListener('click', () => {
            this.toggleGame();
        });
        
        // Keyboard controls for WASD + Arrow keys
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
        
        // Mouse controls (backup)
        this.canvas.addEventListener('mousemove', (e) => {
            if (this.gameRunning) {
                const rect = this.canvas.getBoundingClientRect();
                this.mouseX = e.clientX - rect.left;
                this.mouseY = e.clientY - rect.top;
            }
        });
        
        // Click to collect
        this.canvas.addEventListener('click', (e) => {
            if (this.gameRunning) {
                this.collectNearbyInfo(e);
            }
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
        this.infoBits = [];
        this.projectiles = [];
        this.explosions = [];
        this.particles = [];
        
        // Reset player position
        this.player.x = 80;
        this.player.y = this.canvas.height / 2 - 15;
        this.player.vx = 0;
        this.player.vy = 0;
        this.player.angle = 0;
        
        document.getElementById('playBtn').textContent = '⏸️ Pause Mission';
        
        // Spawn information bits
        this.infoSpawner = setInterval(() => {
            this.spawnInfoBit();
        }, 1800);
        
        // Spawn special events
        this.eventSpawner = setInterval(() => {
            if (Math.random() < 0.3) {
                this.spawnSpecialEvent();
            }
        }, 5000);
    }
    
    stopGame() {
        this.gameRunning = false;
        clearInterval(this.infoSpawner);
        clearInterval(this.eventSpawner);
        document.getElementById('playBtn').textContent = '🚀 Begin Space Mission';
        
        // Update score display
        document.getElementById('playerScore').textContent = this.score;
    }
    
    handleInput() {
        if (!this.gameRunning) return;
        
        const acceleration = 0.5;
        const maxSpeed = this.player.speed;
        const friction = 0.85;
        
        // Reset thruster intensity
        this.player.thrusterIntensity = 0;
        
        // WASD + Arrow key movement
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
            this.player.angle *= 0.9; // Smooth return to normal
        }
    }
    
    shoot() {
        // Projectile from spaceship tip
        const projectile = {
            x: this.player.x + this.player.width,
            y: this.player.y + this.player.height / 2,
            width: 4,
            height: 2,
            speed: 12,
            life: 60,
            color: '#fbbf24'
        };
        
        this.projectiles.push(projectile);
        
        // Muzzle flash effect
        this.createMuzzleFlash(projectile.x, projectile.y);
    }
    
    spawnInfoBit() {
        const infoTypes = [
            { icon: '📊', color: '#3b82f6', points: 15, name: 'Analytics Data', size: 1.0 },
            { icon: '🔍', color: '#10b981', points: 20, name: 'Search Insights', size: 1.1 },
            { icon: '🧠', color: '#8b5cf6', points: 30, name: 'AI Knowledge', size: 1.2 },
            { icon: '✨', color: '#f59e0b', points: 40, name: 'Premium Intelligence', size: 0.9 },
            { icon: '📰', color: '#06b6d4', points: 25, name: 'News Feed', size: 1.0 }
        ];
        
        const type = infoTypes[Math.floor(Math.random() * infoTypes.length)];
        
        const infoBit = {
            x: this.canvas.width + 20,
            y: Math.random() * (this.canvas.height - 80) + 40,
            width: 40 * type.size,
            height: 40 * type.size,
            speed: 1.2 + Math.random() * 2,
            icon: type.icon,
            color: type.color,
            points: type.points,
            name: type.name,
            pulse: Math.random() * Math.PI * 2,
            rotationSpeed: (Math.random() - 0.5) * 0.1,
            rotation: 0
        };
        
        this.infoBits.push(infoBit);
    }
    
    spawnSpecialEvent() {
        // Spawn a wave of information
        for (let i = 0; i < 3; i++) {
            setTimeout(() => {
                this.spawnInfoBit();
            }, i * 300);
        }
    }
    
    collectNearbyInfo(event) {
        const rect = this.canvas.getBoundingClientRect();
        const clickX = event.clientX - rect.left;
        const clickY = event.clientY - rect.top;
        const collectRadius = 60;
        
        for (let i = this.infoBits.length - 1; i >= 0; i--) {
            const info = this.infoBits[i];
            const infoCenterX = info.x + info.width / 2;
            const infoCenterY = info.y + info.height / 2;
            
            const distance = Math.sqrt(
                Math.pow(clickX - infoCenterX, 2) + 
                Math.pow(clickY - infoCenterY, 2)
            );
            
            if (distance <= collectRadius) {
                this.collectInfo(info, i);
            }
        }
    }
    
    collectInfo(info, index) {
        this.score += info.points;
        this.infoBits.splice(index, 1);
        
        // Real-time score update
        document.getElementById('playerScore').textContent = this.score;
        
        // Enhanced collection effects
        this.createCollectionExplosion(info.x + info.width/2, info.y + info.height/2, info.color);
        this.showFloatingText(info.x + info.width/2, info.y, `+${info.points}`, info.color);
    }
    
    checkCollisions() {
        // Player-InfoBit collisions
        for (let i = this.infoBits.length - 1; i >= 0; i--) {
            const info = this.infoBits[i];
            
            // Player collision
            if (this.isColliding(this.player, info)) {
                this.collectInfo(info, i);
            }
            
            // Projectile collisions
            for (let j = this.projectiles.length - 1; j >= 0; j--) {
                const projectile = this.projectiles[j];
                if (this.isColliding(projectile, info)) {
                    this.collectInfo(info, i);
                    this.createProjectileHit(projectile.x, projectile.y);
                    this.projectiles.splice(j, 1);
                    break;
                }
            }
            
            // Remove off-screen info
            if (info.x + info.width < 0) {
                this.infoBits.splice(i, 1);
            }
        }
        
        // Remove off-screen projectiles
        this.projectiles = this.projectiles.filter(p => {
            p.life--;
            return p.x < this.canvas.width && p.life > 0;
        });
    }
    
    isColliding(rect1, rect2) {
        return rect1.x < rect2.x + rect2.width &&
               rect1.x + rect1.width > rect2.x &&
               rect1.y < rect2.y + rect2.height &&
               rect1.y + rect1.height > rect2.y;
    }
    
    createCollectionExplosion(x, y, color) {
        for (let i = 0; i < 15; i++) {
            this.particles.push({
                x: x,
                y: y,
                vx: (Math.random() - 0.5) * 12,
                vy: (Math.random() - 0.5) * 12,
                life: 40,
                maxLife: 40,
                color: color,
                size: Math.random() * 4 + 2,
                alpha: 1
            });
        }
    }
    
    createMuzzleFlash(x, y) {
        for (let i = 0; i < 8; i++) {
            this.particles.push({
                x: x,
                y: y,
                vx: Math.random() * 4 - 2,
                vy: Math.random() * 4 - 2,
                life: 8,
                maxLife: 8,
                color: '#fbbf24',
                size: Math.random() * 3 + 1,
                alpha: 1
            });
        }
    }
    
    createProjectileHit(x, y) {
        for (let i = 0; i < 6; i++) {
            this.particles.push({
                x: x,
                y: y,
                vx: (Math.random() - 0.5) * 6,
                vy: (Math.random() - 0.5) * 6,
                life: 15,
                maxLife: 15,
                color: '#ffffff',
                size: Math.random() * 2 + 1,
                alpha: 1
            });
        }
    }
    
    showFloatingText(x, y, text, color) {
        this.particles.push({
            x: x,
            y: y,
            vx: 0,
            vy: -3,
            life: 60,
            maxLife: 60,
            color: color,
            text: text,
            isText: true,
            alpha: 1,
            size: 16
        });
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
        
        // Update info bits
        this.infoBits.forEach(info => {
            info.x -= info.speed;
            info.pulse += 0.12;
            info.rotation += info.rotationSpeed;
        });
        
        // Update projectiles
        this.projectiles.forEach(projectile => {
            projectile.x += projectile.speed;
        });
        
        // Update stars
        this.stars.forEach(star => {
            star.x -= star.speed;
            star.twinkle += 0.06;
            if (star.x < -10) {
                star.x = this.canvas.width + 10;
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
                particle.vy *= 0.95;
                particle.size *= 0.99;
            }
            
            if (particle.life <= 0) {
                this.particles.splice(i, 1);
            }
        }
        
        this.checkCollisions();
    }
    
    draw() {
        // Clear with animated background
        const time = this.animationFrame * 0.02;
        const gradient = this.ctx.createLinearGradient(0, 0, this.canvas.width, this.canvas.height);
        gradient.addColorStop(0, `hsl(${220 + Math.sin(time) * 3}, 55%, 8%)`);
        gradient.addColorStop(0.5, `hsl(${235 + Math.cos(time * 0.7) * 3}, 45%, 12%)`);
        gradient.addColorStop(1, `hsl(${210 + Math.sin(time * 0.5) * 3}, 50%, 6%)`);
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Draw animated starfield
        this.stars.forEach(star => {
            this.ctx.save();
            this.ctx.globalAlpha = star.opacity * (0.4 + 0.6 * Math.sin(star.twinkle));
            this.ctx.fillStyle = star.color;
            
            // Twinkling effect
            const twinkleSize = star.size * (0.8 + 0.4 * Math.sin(star.twinkle));
            this.ctx.beginPath();
            this.ctx.arc(star.x, star.y, twinkleSize, 0, Math.PI * 2);
            this.ctx.fill();
            
            // Star glow
            if (star.color === '#fbbf24') {
                this.ctx.shadowColor = star.color;
                this.ctx.shadowBlur = 8;
                this.ctx.beginPath();
                this.ctx.arc(star.x, star.y, twinkleSize * 0.5, 0, Math.PI * 2);
                this.ctx.fill();
            }
            
            this.ctx.restore();
        });
        
        // Draw enhanced info bits
        this.infoBits.forEach(info => {
            this.ctx.save();
            
            const pulseFactor = 1 + Math.sin(info.pulse) * 0.15;
            const centerX = info.x + info.width / 2;
            const centerY = info.y + info.height / 2;
            
            // Rotation and scaling
            this.ctx.translate(centerX, centerY);
            this.ctx.rotate(info.rotation);
            this.ctx.scale(pulseFactor, pulseFactor);
            
            // Outer glow
            this.ctx.shadowColor = info.color;
            this.ctx.shadowBlur = 20;
            this.ctx.fillStyle = info.color;
            this.ctx.globalAlpha = 0.4;
            this.ctx.beginPath();
            this.ctx.arc(0, 0, info.width * 0.6, 0, Math.PI * 2);
            this.ctx.fill();
            
            // Inner core
            this.ctx.globalAlpha = 0.8;
            this.ctx.fillStyle = info.color;
            this.ctx.beginPath();
            this.ctx.arc(0, 0, info.width * 0.3, 0, Math.PI * 2);
            this.ctx.fill();
            
            // Icon
            this.ctx.globalAlpha = 1;
            this.ctx.font = `${info.width * 0.5}px Arial`;
            this.ctx.textAlign = 'center';
            this.ctx.textBaseline = 'middle';
            this.ctx.fillStyle = '#ffffff';
            this.ctx.fillText(info.icon, 0, 0);
            
            this.ctx.restore();
        });
        
        // Draw projectiles with trails
        this.projectiles.forEach(projectile => {
            this.ctx.save();
            
            // Projectile trail
            this.ctx.strokeStyle = projectile.color;
            this.ctx.lineWidth = 3;
            this.ctx.globalAlpha = 0.6;
            this.ctx.beginPath();
            this.ctx.moveTo(projectile.x - 15, projectile.y + projectile.height/2);
            this.ctx.lineTo(projectile.x, projectile.y + projectile.height/2);
            this.ctx.stroke();
            
            // Projectile
            this.ctx.globalAlpha = 1;
            this.ctx.fillStyle = projectile.color;
            this.ctx.shadowColor = projectile.color;
            this.ctx.shadowBlur = 10;
            this.ctx.fillRect(projectile.x, projectile.y, projectile.width, projectile.height);
            
            this.ctx.restore();
        });
        
        // Draw enhanced spaceship
        this.ctx.save();
        
        const centerX = this.player.x + this.player.width / 2;
        const centerY = this.player.y + this.player.height / 2;
        
        this.ctx.translate(centerX, centerY);
        this.ctx.rotate(this.player.angle);
        
        // Spaceship body with gradient
        const shipGradient = this.ctx.createLinearGradient(-25, -15, 25, 15);
        shipGradient.addColorStop(0, '#1e40af');
        shipGradient.addColorStop(0.5, '#3b82f6');
        shipGradient.addColorStop(1, '#60a5fa');
        
        this.ctx.fillStyle = shipGradient;
        this.ctx.shadowColor = '#3b82f6';
        this.ctx.shadowBlur = 15;
        
        // Main body
        this.ctx.beginPath();
        this.ctx.moveTo(25, 0);
        this.ctx.lineTo(-15, -12);
        this.ctx.lineTo(-25, -8);
        this.ctx.lineTo(-25, 8);
        this.ctx.lineTo(-15, 12);
        this.ctx.closePath();
        this.ctx.fill();
        
        // Cockpit
        this.ctx.fillStyle = '#fbbf24';
        this.ctx.beginPath();
        this.ctx.ellipse(10, 0, 8, 5, 0, 0, Math.PI * 2);
        this.ctx.fill();
        
        // Enhanced thrusters
        if (this.player.thrusterIntensity > 0) {
            for (let i = 0; i < 3; i++) {
                this.ctx.globalAlpha = Math.random() * this.player.thrusterIntensity;
                const thrusterLength = 15 + Math.random() * 10;
                const thrusterWidth = 3 + Math.random() * 4;
                
                this.ctx.fillStyle = i === 0 ? '#fbbf24' : (i === 1 ? '#f59e0b' : '#dc2626');
                this.ctx.beginPath();
                this.ctx.ellipse(-25 - thrusterLength/2, Math.random() * 8 - 4, thrusterLength, thrusterWidth, 0, 0, Math.PI * 2);
                this.ctx.fill();
            }
        }
        
        this.ctx.restore();
        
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
                this.ctx.lineWidth = 2;
                this.ctx.strokeText(particle.text, particle.x, particle.y);
                this.ctx.fillText(particle.text, particle.x, particle.y);
            } else {
                this.ctx.fillStyle = particle.color;
                this.ctx.shadowColor = particle.color;
                this.ctx.shadowBlur = particle.size * 2;
                this.ctx.beginPath();
                this.ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
                this.ctx.fill();
            }
            
            this.ctx.restore();
        });
        
        // Enhanced HUD
        if (this.gameRunning) {
            this.ctx.save();
            
            // Score display
            this.ctx.fillStyle = '#ffffff';
            this.ctx.font = 'bold 18px Inter';
            this.ctx.textAlign = 'left';
            this.ctx.shadowColor = '#000';
            this.ctx.shadowBlur = 4;
            this.ctx.fillText(`Information Collected: ${this.score}`, 20, 35);
            
            // Speed indicator
            const speed = Math.sqrt(this.player.vx * this.player.vx + this.player.vy * this.player.vy);
            this.ctx.font = '14px Inter';
            this.ctx.fillStyle = '#fbbf24';
            this.ctx.fillText(`Speed: ${speed.toFixed(1)}`, 20, 60);
            
            // Ammo indicator (visual only)
            this.ctx.fillText('Weapon: ∞ Energy Blasts', 20, 80);
            
            this.ctx.restore();
        }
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

// Focus canvas for keyboard input
document.getElementById('gameCanvas')?.addEventListener('click', () => {
    document.getElementById('gameCanvas').focus();
});