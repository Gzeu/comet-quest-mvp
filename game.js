class CometQuest {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.gameRunning = false;
        this.score = 0;
        this.comets = [];
        this.powerups = [];
        this.achievements = [];
        this.player = {
            x: 50,
            y: this.canvas.height / 2,
            width: 40,
            height: 30,
            speed: 5,
            magnetRadius: 0,
            shield: false
        };
        
        this.stars = [];
        this.particles = [];
        this.lastBadge = 'Rookie Pilot';
        this.gameSession = {
            startTime: null,
            cometsCollected: 0,
            powerupsCollected: 0
        };
        
        this.init();
    }
    
    init() {
        // Create background stars
        for (let i = 0; i < 150; i++) {
            this.stars.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                size: Math.random() * 3 + 1,
                speed: Math.random() * 3 + 0.5,
                opacity: Math.random() * 0.8 + 0.2,
                twinkle: Math.random() * Math.PI * 2
            });
        }
        
        // Event listeners
        document.getElementById('playBtn').addEventListener('click', () => {
            this.toggleGame();
        });
        
        // Mouse/touch controls with smooth following
        let targetY = this.player.y;
        this.canvas.addEventListener('mousemove', (e) => {
            if (this.gameRunning) {
                const rect = this.canvas.getBoundingClientRect();
                targetY = e.clientY - rect.top - this.player.height / 2;
            }
        });
        
        // Smooth player movement
        setInterval(() => {
            if (this.gameRunning) {
                const diff = targetY - this.player.y;
                this.player.y += diff * 0.1; // Smooth interpolation
            }
        }, 16);
        
        // Touch controls
        this.canvas.addEventListener('touchmove', (e) => {
            e.preventDefault();
            if (this.gameRunning) {
                const rect = this.canvas.getBoundingClientRect();
                targetY = e.touches[0].clientY - rect.top - this.player.height / 2;
            }
        });
        
        // Click/tap to collect nearby comets
        this.canvas.addEventListener('click', (e) => {
            if (this.gameRunning) {
                this.collectNearbyComets(e);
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
        this.comets = [];
        this.powerups = [];
        this.particles = [];
        this.gameSession = {
            startTime: Date.now(),
            cometsCollected: 0,
            powerupsCollected: 0
        };
        
        document.getElementById('playBtn').textContent = '⏸️ Pause Explorarea';
        
        // Spawn comets periodically
        this.cometSpawner = setInterval(() => {
            this.spawnComet();
        }, 1500);
        
        // Spawn power-ups occasionally
        this.powerupSpawner = setInterval(() => {
            if (Math.random() < 0.3) {
                this.spawnPowerup();
            }
        }, 5000);
    }
    
    stopGame() {
        this.gameRunning = false;
        clearInterval(this.cometSpawner);
        clearInterval(this.powerupSpawner);
        document.getElementById('playBtn').textContent = '🚀 Începe Explorarea';
        
        // Calculate session stats
        const sessionTime = (Date.now() - this.gameSession.startTime) / 1000;
        const efficiency = this.gameSession.cometsCollected / Math.max(sessionTime, 1);
        
        // Update score display
        document.getElementById('playerScore').textContent = this.score;
        
        // Update badge and check for achievements
        this.updateBadge();
        this.checkAchievements(sessionTime, efficiency);
    }
    
    spawnComet() {
        const types = [
            { color: 'hsl(200, 70%, 60%)', points: 10, size: 1 },
            { color: 'hsl(45, 80%, 60%)', points: 25, size: 1.2 },
            { color: 'hsl(280, 70%, 60%)', points: 50, size: 1.5 },
            { color: 'hsl(0, 80%, 60%)', points: 100, size: 0.8 }
        ];
        
        const type = types[Math.floor(Math.random() * types.length)];
        const baseSize = 25;
        
        const comet = {
            x: this.canvas.width,
            y: Math.random() * (this.canvas.height - 60) + 30,
            width: baseSize * type.size + Math.random() * 10,
            height: baseSize * type.size + Math.random() * 10,
            speed: 2 + Math.random() * 2.5,
            color: type.color,
            points: type.points,
            trail: [],
            pulse: Math.random() * Math.PI * 2
        };
        
        this.comets.push(comet);
    }
    
    spawnPowerup() {
        const powerupTypes = [
            { type: 'magnet', icon: '🧢', color: '#f59e0b', duration: 5000 },
            { type: 'shield', icon: '🛡️', color: '#10b981', duration: 3000 },
            { type: 'multiplier', icon: '✨', color: '#8b5cf6', duration: 4000 },
            { type: 'slowmo', icon: '⏱️', color: '#06b6d4', duration: 3000 }
        ];
        
        const type = powerupTypes[Math.floor(Math.random() * powerupTypes.length)];
        
        const powerup = {
            x: this.canvas.width,
            y: Math.random() * (this.canvas.height - 40) + 20,
            width: 30,
            height: 30,
            speed: 1.5,
            type: type.type,
            icon: type.icon,
            color: type.color,
            duration: type.duration,
            pulse: 0,
            collected: false
        };
        
        this.powerups.push(powerup);
    }
    
    collectNearbyComets(event) {
        const rect = this.canvas.getBoundingClientRect();
        const clickX = event.clientX - rect.left;
        const clickY = event.clientY - rect.top;
        const collectRadius = 60;
        
        for (let i = this.comets.length - 1; i >= 0; i--) {
            const comet = this.comets[i];
            const cometCenterX = comet.x + comet.width / 2;
            const cometCenterY = comet.y + comet.height / 2;
            
            const distance = Math.sqrt(
                Math.pow(clickX - cometCenterX, 2) + 
                Math.pow(clickY - cometCenterY, 2)
            );
            
            if (distance <= collectRadius) {
                this.collectComet(comet, i);
                
                // Visual feedback
                this.createCollectParticles(cometCenterX, cometCenterY, comet.color);
                this.createClickEffect(clickX, clickY);
            }
        }
    }
    
    collectComet(comet, index) {
        let points = comet.points;
        
        // Apply multipliers from active powerups
        this.powerups.forEach(powerup => {
            if (powerup.type === 'multiplier' && powerup.active) {
                points *= 2;
            }
        });
        
        this.score += points;
        this.gameSession.cometsCollected++;
        this.comets.splice(index, 1);
        
        // Update real-time score
        document.getElementById('playerScore').textContent = this.score;
        
        // Show points gained
        this.showPointsGained(comet.x + comet.width/2, comet.y, points);
    }
    
    updateBadge() {
        const badges = [
            { min: 0, name: 'Rookie Pilot', icon: '🚀' },
            { min: 100, name: 'Space Cadet', icon: '🌠' },
            { min: 300, name: 'Comet Hunter', icon: '☄️' },
            { min: 500, name: 'Galaxy Explorer', icon: '🌌' },
            { min: 1000, name: 'Cosmic Legend', icon: '⭐' },
            { min: 2000, name: 'Universe Master', icon: '🌟' }
        ];
        
        let currentBadge = badges[0];
        for (let badge of badges) {
            if (this.score >= badge.min) {
                currentBadge = badge;
            }
        }
        
        // Check if badge upgraded
        if (currentBadge.name !== this.lastBadge) {
            this.lastBadge = currentBadge.name;
            document.getElementById('playerBadge').textContent = currentBadge.name;
            
            // Show achievement for badge upgrade
            if (typeof showAchievement === 'function') {
                const isPrize = currentBadge.name === 'Galaxy Explorer' || currentBadge.name === 'Cosmic Legend';
                showAchievement(
                    currentBadge.icon, 
                    currentBadge.name, 
                    `Felicitări! Ai atins rangul de ${currentBadge.name}!`,
                    isPrize
                );
            }
        }
    }
    
    checkAchievements(sessionTime, efficiency) {
        const achievements = [];
        
        // Session-based achievements
        if (this.gameSession.cometsCollected >= 20) {
            achievements.push({ name: 'Comet Collector', icon: '☄️', desc: 'Colectat 20+ comete într-o sesiune!' });
        }
        
        if (efficiency > 2) {
            achievements.push({ name: 'Speed Explorer', icon: '⚡', desc: 'Eficiență de colectare excepțională!' });
        }
        
        if (sessionTime > 60) {
            achievements.push({ name: 'Persistent Explorer', icon: '🕰️', desc: 'Explorat pentru peste 1 minută!' });
        }
        
        if (this.gameSession.powerupsCollected >= 3) {
            achievements.push({ name: 'Power Collector', icon: '🔋', desc: 'Utilizat 3+ power-ups!' });
        }
        
        // Show achievements
        achievements.forEach((achievement, index) => {
            setTimeout(() => {
                if (typeof showAchievement === 'function') {
                    showAchievement(achievement.icon, achievement.name, achievement.desc);
                }
            }, index * 1000);
        });
    }
    
    checkCollisions() {
        // Check comet collisions with magnetic pull
        for (let i = this.comets.length - 1; i >= 0; i--) {
            const comet = this.comets[i];
            
            // Magnetic pull effect
            if (this.player.magnetRadius > 0) {
                const distance = Math.sqrt(
                    Math.pow(comet.x - this.player.x, 2) + 
                    Math.pow(comet.y - this.player.y, 2)
                );
                
                if (distance <= this.player.magnetRadius) {
                    const pullStrength = 0.3;
                    const dx = this.player.x - comet.x;
                    const dy = this.player.y - comet.y;
                    comet.x += dx * pullStrength;
                    comet.y += dy * pullStrength;
                }
            }
            
            // Direct collision
            if (comet.x < this.player.x + this.player.width &&
                comet.x + comet.width > this.player.x &&
                comet.y < this.player.y + this.player.height &&
                comet.y + comet.height > this.player.y) {
                
                this.collectComet(comet, i);
                this.createCollectParticles(comet.x + comet.width/2, comet.y + comet.height/2, comet.color);
            }
            
            // Remove comets that went off screen
            if (comet.x + comet.width < 0) {
                this.comets.splice(i, 1);
            }
        }
        
        // Check powerup collisions
        for (let i = this.powerups.length - 1; i >= 0; i--) {
            const powerup = this.powerups[i];
            
            if (!powerup.collected &&
                powerup.x < this.player.x + this.player.width &&
                powerup.x + powerup.width > this.player.x &&
                powerup.y < this.player.y + this.player.height &&
                powerup.y + powerup.height > this.player.y) {
                
                this.activatePowerup(powerup);
                powerup.collected = true;
                this.gameSession.powerupsCollected++;
                this.createPowerupEffect(powerup.x + powerup.width/2, powerup.y + powerup.height/2);
            }
            
            // Remove powerups that went off screen
            if (powerup.x + powerup.width < 0) {
                this.powerups.splice(i, 1);
            }
        }
    }
    
    activatePowerup(powerup) {
        powerup.active = true;
        powerup.startTime = Date.now();
        
        switch (powerup.type) {
            case 'magnet':
                this.player.magnetRadius = 100;
                break;
            case 'shield':
                this.player.shield = true;
                break;
            case 'multiplier':
                // Handled in collectComet
                break;
            case 'slowmo':
                // Reduce comet speed temporarily
                this.comets.forEach(comet => comet.speed *= 0.5);
                break;
        }
    }
    
    updatePowerups() {
        for (let i = this.powerups.length - 1; i >= 0; i--) {
            const powerup = this.powerups[i];
            
            if (powerup.active) {
                const elapsed = Date.now() - powerup.startTime;
                
                if (elapsed >= powerup.duration) {
                    // Deactivate powerup
                    powerup.active = false;
                    
                    switch (powerup.type) {
                        case 'magnet':
                            this.player.magnetRadius = 0;
                            break;
                        case 'shield':
                            this.player.shield = false;
                            break;
                        case 'slowmo':
                            this.comets.forEach(comet => comet.speed *= 2);
                            break;
                    }
                    
                    this.powerups.splice(i, 1);
                }
            }
        }
    }
    
    createCollectParticles(x, y, color) {
        for (let i = 0; i < 12; i++) {
            this.particles.push({
                x: x,
                y: y,
                vx: (Math.random() - 0.5) * 10,
                vy: (Math.random() - 0.5) * 10,
                life: 40,
                maxLife: 40,
                color: color || `hsl(${Math.random() * 60 + 45}, 80%, 60%)`,
                size: Math.random() * 3 + 2
            });
        }
    }
    
    createClickEffect(x, y) {
        for (let i = 0; i < 6; i++) {
            this.particles.push({
                x: x,
                y: y,
                vx: Math.cos(i * Math.PI / 3) * 5,
                vy: Math.sin(i * Math.PI / 3) * 5,
                life: 20,
                maxLife: 20,
                color: '#6366f1',
                size: 4
            });
        }
    }
    
    createPowerupEffect(x, y) {
        for (let i = 0; i < 15; i++) {
            this.particles.push({
                x: x,
                y: y,
                vx: (Math.random() - 0.5) * 12,
                vy: (Math.random() - 0.5) * 12,
                life: 30,
                maxLife: 30,
                color: '#fbbf24',
                size: Math.random() * 4 + 2
            });
        }
    }
    
    showPointsGained(x, y, points) {
        this.particles.push({
            x: x,
            y: y,
            vx: 0,
            vy: -2,
            life: 60,
            maxLife: 60,
            color: '#fbbf24',
            size: 1,
            text: `+${points}`,
            isText: true
        });
    }
    
    update() {
        if (!this.gameRunning) return;
        
        // Update comets
        this.comets.forEach(comet => {
            comet.x -= comet.speed;
            comet.pulse += 0.1;
            
            // Add to trail
            comet.trail.push({ x: comet.x + comet.width/2, y: comet.y + comet.height/2 });
            if (comet.trail.length > 15) {
                comet.trail.shift();
            }
        });
        
        // Update powerups
        this.powerups.forEach(powerup => {
            if (!powerup.collected) {
                powerup.x -= powerup.speed;
                powerup.pulse += 0.15;
            }
        });
        
        this.updatePowerups();
        
        // Update stars with twinkling
        this.stars.forEach(star => {
            star.x -= star.speed;
            star.twinkle += 0.05;
            if (star.x < 0) {
                star.x = this.canvas.width;
                star.y = Math.random() * this.canvas.height;
            }
        });
        
        // Update particles
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const particle = this.particles[i];
            particle.x += particle.vx;
            particle.y += particle.vy;
            particle.life--;
            
            if (particle.isText) {
                particle.vy *= 0.98; // Slow down text movement
            }
            
            if (particle.life <= 0) {
                this.particles.splice(i, 1);
            }
        }
        
        // Keep player in bounds
        if (this.player.y < 0) this.player.y = 0;
        if (this.player.y + this.player.height > this.canvas.height) {
            this.player.y = this.canvas.height - this.player.height;
        }
        
        this.checkCollisions();
    }
    
    draw() {
        // Clear canvas with animated gradient background
        const time = Date.now() * 0.001;
        const gradient = this.ctx.createLinearGradient(0, 0, this.canvas.width, this.canvas.height);
        gradient.addColorStop(0, `hsl(${220 + Math.sin(time) * 10}, 70%, 8%)`);
        gradient.addColorStop(1, `hsl(${240 + Math.cos(time * 0.7) * 10}, 60%, 12%)`);
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Draw twinkling stars
        this.stars.forEach(star => {
            this.ctx.save();
            this.ctx.globalAlpha = star.opacity * (0.5 + 0.5 * Math.sin(star.twinkle));
            this.ctx.fillStyle = '#ffffff';
            this.ctx.beginPath();
            this.ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.restore();
        });
        
        // Draw comet trails with enhanced effects
        this.comets.forEach(comet => {
            if (comet.trail.length > 1) {
                this.ctx.save();
                this.ctx.strokeStyle = comet.color;
                this.ctx.lineWidth = 4;
                this.ctx.shadowColor = comet.color;
                this.ctx.shadowBlur = 10;
                
                this.ctx.beginPath();
                for (let i = 0; i < comet.trail.length; i++) {
                    const point = comet.trail[i];
                    this.ctx.globalAlpha = (i / comet.trail.length) * 0.7;
                    if (i === 0) {
                        this.ctx.moveTo(point.x, point.y);
                    } else {
                        this.ctx.lineTo(point.x, point.y);
                    }
                }
                this.ctx.stroke();
                this.ctx.restore();
            }
        });
        
        // Draw pulsing comets
        this.comets.forEach(comet => {
            this.ctx.save();
            
            const pulseFactor = 1 + Math.sin(comet.pulse) * 0.2;
            const glowRadius = (comet.width + comet.height) / 4 * pulseFactor;
            
            // Outer glow
            this.ctx.shadowColor = comet.color;
            this.ctx.shadowBlur = 20;
            this.ctx.fillStyle = comet.color;
            this.ctx.globalAlpha = 0.6;
            
            this.ctx.beginPath();
            this.ctx.ellipse(comet.x + comet.width/2, comet.y + comet.height/2, 
                           glowRadius, glowRadius, 0, 0, Math.PI * 2);
            this.ctx.fill();
            
            // Inner core
            this.ctx.globalAlpha = 1;
            this.ctx.fillStyle = '#ffffff';
            this.ctx.beginPath();
            this.ctx.ellipse(comet.x + comet.width/2, comet.y + comet.height/2, 
                           glowRadius * 0.3, glowRadius * 0.3, 0, 0, Math.PI * 2);
            this.ctx.fill();
            
            this.ctx.restore();
        });
        
        // Draw powerups
        this.powerups.forEach(powerup => {
            if (!powerup.collected) {
                this.ctx.save();
                
                const pulseFactor = 1 + Math.sin(powerup.pulse) * 0.3;
                
                // Glow effect
                this.ctx.shadowColor = powerup.color;
                this.ctx.shadowBlur = 15;
                
                // Background
                this.ctx.fillStyle = powerup.color;
                this.ctx.globalAlpha = 0.3;
                this.ctx.fillRect(
                    powerup.x - 5 * pulseFactor, 
                    powerup.y - 5 * pulseFactor, 
                    powerup.width + 10 * pulseFactor, 
                    powerup.height + 10 * pulseFactor
                );
                
                // Icon
                this.ctx.globalAlpha = 1;
                this.ctx.font = `${24 * pulseFactor}px Arial`;
                this.ctx.textAlign = 'center';
                this.ctx.fillText(
                    powerup.icon, 
                    powerup.x + powerup.width/2, 
                    powerup.y + powerup.height/2 + 8
                );
                
                this.ctx.restore();
            }
        });
        
        // Draw enhanced player spaceship
        this.ctx.save();
        
        // Shield effect
        if (this.player.shield) {
            this.ctx.strokeStyle = '#10b981';
            this.ctx.lineWidth = 3;
            this.ctx.globalAlpha = 0.7;
            this.ctx.beginPath();
            this.ctx.arc(
                this.player.x + this.player.width/2, 
                this.player.y + this.player.height/2, 
                30, 0, Math.PI * 2
            );
            this.ctx.stroke();
        }
        
        // Magnetic field visualization
        if (this.player.magnetRadius > 0) {
            this.ctx.strokeStyle = '#f59e0b';
            this.ctx.lineWidth = 2;
            this.ctx.globalAlpha = 0.3;
            this.ctx.setLineDash([5, 5]);
            this.ctx.beginPath();
            this.ctx.arc(
                this.player.x + this.player.width/2, 
                this.player.y + this.player.height/2, 
                this.player.magnetRadius, 0, Math.PI * 2
            );
            this.ctx.stroke();
            this.ctx.setLineDash([]);
        }
        
        this.ctx.globalAlpha = 1;
        this.ctx.fillStyle = '#6366f1';
        this.ctx.shadowColor = '#6366f1';
        this.ctx.shadowBlur = 15;
        
        // Enhanced spaceship design
        this.ctx.beginPath();
        this.ctx.moveTo(this.player.x, this.player.y + this.player.height/2);
        this.ctx.lineTo(this.player.x + this.player.width * 0.7, this.player.y);
        this.ctx.lineTo(this.player.x + this.player.width, this.player.y + this.player.height/2);
        this.ctx.lineTo(this.player.x + this.player.width * 0.7, this.player.y + this.player.height);
        this.ctx.closePath();
        this.ctx.fill();
        
        // Thruster effect
        if (this.gameRunning) {
            this.ctx.fillStyle = '#fbbf24';
            for (let i = 0; i < 3; i++) {
                this.ctx.globalAlpha = Math.random() * 0.8 + 0.2;
                this.ctx.beginPath();
                this.ctx.ellipse(
                    this.player.x - 8 - Math.random() * 5, 
                    this.player.y + this.player.height/2 + (Math.random() - 0.5) * 10, 
                    6 + Math.random() * 4, 3 + Math.random() * 2, 0, 0, Math.PI * 2
                );
                this.ctx.fill();
            }
        }
        
        this.ctx.restore();
        
        // Draw enhanced particles
        this.particles.forEach(particle => {
            this.ctx.save();
            this.ctx.globalAlpha = particle.life / particle.maxLife;
            
            if (particle.isText) {
                this.ctx.fillStyle = particle.color;
                this.ctx.font = 'bold 16px Inter';
                this.ctx.textAlign = 'center';
                this.ctx.strokeStyle = '#000';
                this.ctx.lineWidth = 2;
                this.ctx.strokeText(particle.text, particle.x, particle.y);
                this.ctx.fillText(particle.text, particle.x, particle.y);
            } else {
                this.ctx.fillStyle = particle.color;
                this.ctx.shadowColor = particle.color;
                this.ctx.shadowBlur = 5;
                this.ctx.beginPath();
                this.ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
                this.ctx.fill();
            }
            
            this.ctx.restore();
        });
        
        // Enhanced HUD
        if (this.gameRunning) {
            this.ctx.save();
            this.ctx.fillStyle = '#ffffff';
            this.ctx.font = 'bold 20px Inter';
            this.ctx.shadowColor = '#000';
            this.ctx.shadowBlur = 3;
            
            // Score display with glow
            this.ctx.fillText(`Puncte Cosmic: ${this.score}`, 20, 35);
            
            // Session stats
            this.ctx.font = '14px Inter';
            this.ctx.fillStyle = '#fbbf24';
            this.ctx.fillText(`Comete: ${this.gameSession.cometsCollected}`, 20, 60);
            this.ctx.fillText(`Power-ups: ${this.gameSession.powerupsCollected}`, 20, 80);
            
            // Active powerup indicators
            let powerupY = 20;
            this.powerups.forEach(powerup => {
                if (powerup.active) {
                    this.ctx.font = '20px Arial';
                    this.ctx.fillStyle = powerup.color;
                    this.ctx.fillText(powerup.icon, this.canvas.width - 40, powerupY);
                    powerupY += 30;
                }
            });
            
            this.ctx.restore();
        }
    }
    
    animate() {
        this.update();
        this.draw();
        requestAnimationFrame(() => this.animate());
    }
}

// Initialize game when page loads
window.addEventListener('load', () => {
    new CometQuest();
});

// Prevent context menu on canvas
document.getElementById('gameCanvas').addEventListener('contextmenu', (e) => {
    e.preventDefault();
});