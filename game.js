class CometQuest {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.gameRunning = false;
        this.score = 0;
        this.comets = [];
        this.player = {
            x: 50,
            y: this.canvas.height / 2,
            width: 40,
            height: 30,
            speed: 5
        };
        
        this.stars = [];
        this.particles = [];
        
        this.init();
    }
    
    init() {
        // Create background stars
        for (let i = 0; i < 100; i++) {
            this.stars.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                size: Math.random() * 2 + 1,
                speed: Math.random() * 2 + 0.5,
                opacity: Math.random() * 0.8 + 0.2
            });
        }
        
        // Event listeners
        document.getElementById('playBtn').addEventListener('click', () => {
            this.toggleGame();
        });
        
        // Mouse/touch controls
        this.canvas.addEventListener('mousemove', (e) => {
            if (this.gameRunning) {
                const rect = this.canvas.getBoundingClientRect();
                this.player.y = e.clientY - rect.top - this.player.height / 2;
            }
        });
        
        // Touch controls
        this.canvas.addEventListener('touchmove', (e) => {
            e.preventDefault();
            if (this.gameRunning) {
                const rect = this.canvas.getBoundingClientRect();
                this.player.y = e.touches[0].clientY - rect.top - this.player.height / 2;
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
        this.particles = [];
        document.getElementById('playBtn').textContent = '⏸️ Pause Mission';
        
        // Spawn comets periodically
        this.cometSpawner = setInterval(() => {
            this.spawnComet();
        }, 2000);
    }
    
    stopGame() {
        this.gameRunning = false;
        clearInterval(this.cometSpawner);
        document.getElementById('playBtn').textContent = '🎮 Start Mission';
        
        // Update score display
        document.getElementById('playerScore').textContent = this.score;
        
        // Update badge based on score
        this.updateBadge();
    }
    
    spawnComet() {
        const comet = {
            x: this.canvas.width,
            y: Math.random() * (this.canvas.height - 40) + 20,
            width: 30 + Math.random() * 20,
            height: 30 + Math.random() * 20,
            speed: 2 + Math.random() * 3,
            color: `hsl(${Math.random() * 60 + 180}, 70%, 60%)`,
            trail: []
        };
        
        this.comets.push(comet);
    }
    
    updateBadge() {
        const badges = [
            { min: 0, name: 'Rookie Pilot' },
            { min: 100, name: 'Space Cadet' },
            { min: 300, name: 'Comet Hunter' },
            { min: 500, name: 'Galaxy Explorer' },
            { min: 1000, name: 'Cosmic Legend' },
            { min: 2000, name: 'Universe Master' }
        ];
        
        let currentBadge = badges[0].name;
        for (let badge of badges) {
            if (this.score >= badge.min) {
                currentBadge = badge.name;
            }
        }
        
        document.getElementById('playerBadge').textContent = currentBadge;
    }
    
    checkCollisions() {
        for (let i = this.comets.length - 1; i >= 0; i--) {
            const comet = this.comets[i];
            
            // Check if comet is clicked/collected
            if (comet.x < this.player.x + this.player.width &&
                comet.x + comet.width > this.player.x &&
                comet.y < this.player.y + this.player.height &&
                comet.y + comet.height > this.player.y) {
                
                // Comet collected!
                this.score += 10;
                this.createCollectParticles(comet.x + comet.width/2, comet.y + comet.height/2);
                this.comets.splice(i, 1);
            }
            
            // Remove comets that went off screen
            if (comet.x + comet.width < 0) {
                this.comets.splice(i, 1);
            }
        }
    }
    
    createCollectParticles(x, y) {
        for (let i = 0; i < 8; i++) {
            this.particles.push({
                x: x,
                y: y,
                vx: (Math.random() - 0.5) * 8,
                vy: (Math.random() - 0.5) * 8,
                life: 30,
                maxLife: 30,
                color: `hsl(${Math.random() * 60 + 45}, 80%, 60%)`
            });
        }
    }
    
    update() {
        if (!this.gameRunning) return;
        
        // Update comets
        this.comets.forEach(comet => {
            comet.x -= comet.speed;
            
            // Add to trail
            comet.trail.push({ x: comet.x + comet.width/2, y: comet.y + comet.height/2 });
            if (comet.trail.length > 10) {
                comet.trail.shift();
            }
        });
        
        // Update stars
        this.stars.forEach(star => {
            star.x -= star.speed;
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
        // Clear canvas with gradient background
        const gradient = this.ctx.createLinearGradient(0, 0, this.canvas.width, this.canvas.height);
        gradient.addColorStop(0, '#0f172a');
        gradient.addColorStop(1, '#1e1b4b');
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Draw stars
        this.stars.forEach(star => {
            this.ctx.save();
            this.ctx.globalAlpha = star.opacity;
            this.ctx.fillStyle = '#ffffff';
            this.ctx.beginPath();
            this.ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.restore();
        });
        
        // Draw comet trails
        this.comets.forEach(comet => {
            if (comet.trail.length > 1) {
                this.ctx.strokeStyle = comet.color;
                this.ctx.lineWidth = 3;
                this.ctx.beginPath();
                for (let i = 0; i < comet.trail.length; i++) {
                    const point = comet.trail[i];
                    this.ctx.globalAlpha = i / comet.trail.length * 0.5;
                    if (i === 0) {
                        this.ctx.moveTo(point.x, point.y);
                    } else {
                        this.ctx.lineTo(point.x, point.y);
                    }
                }
                this.ctx.stroke();
                this.ctx.globalAlpha = 1;
            }
        });
        
        // Draw comets
        this.comets.forEach(comet => {
            this.ctx.save();
            
            // Comet glow effect
            this.ctx.shadowColor = comet.color;
            this.ctx.shadowBlur = 15;
            
            this.ctx.fillStyle = comet.color;
            this.ctx.beginPath();
            this.ctx.ellipse(comet.x + comet.width/2, comet.y + comet.height/2, 
                           comet.width/2, comet.height/2, 0, 0, Math.PI * 2);
            this.ctx.fill();
            
            // Comet core
            this.ctx.fillStyle = '#ffffff';
            this.ctx.beginPath();
            this.ctx.ellipse(comet.x + comet.width/2, comet.y + comet.height/2, 
                           comet.width/4, comet.height/4, 0, 0, Math.PI * 2);
            this.ctx.fill();
            
            this.ctx.restore();
        });
        
        // Draw player (spaceship)
        this.ctx.save();
        this.ctx.fillStyle = '#6366f1';
        this.ctx.shadowColor = '#6366f1';
        this.ctx.shadowBlur = 10;
        
        // Spaceship body
        this.ctx.beginPath();
        this.ctx.moveTo(this.player.x, this.player.y + this.player.height/2);
        this.ctx.lineTo(this.player.x + this.player.width * 0.7, this.player.y);
        this.ctx.lineTo(this.player.x + this.player.width, this.player.y + this.player.height/2);
        this.ctx.lineTo(this.player.x + this.player.width * 0.7, this.player.y + this.player.height);
        this.ctx.closePath();
        this.ctx.fill();
        
        // Spaceship thruster
        if (this.gameRunning) {
            this.ctx.fillStyle = '#f59e0b';
            this.ctx.beginPath();
            this.ctx.ellipse(this.player.x - 5, this.player.y + this.player.height/2, 
                           8, 4, 0, 0, Math.PI * 2);
            this.ctx.fill();
        }
        
        this.ctx.restore();
        
        // Draw particles
        this.particles.forEach(particle => {
            this.ctx.save();
            this.ctx.globalAlpha = particle.life / particle.maxLife;
            this.ctx.fillStyle = particle.color;
            this.ctx.beginPath();
            this.ctx.arc(particle.x, particle.y, 3, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.restore();
        });
        
        // Draw HUD
        if (this.gameRunning) {
            this.ctx.fillStyle = '#ffffff';
            this.ctx.font = 'bold 18px Inter';
            this.ctx.fillText(`Score: ${this.score}`, 20, 30);
            
            // Crosshair at mouse position
            this.ctx.strokeStyle = '#6366f1';
            this.ctx.lineWidth = 2;
            this.ctx.beginPath();
            this.ctx.moveTo(this.player.x + this.player.width + 10, this.player.y + this.player.height/2 - 10);
            this.ctx.lineTo(this.player.x + this.player.width + 10, this.player.y + this.player.height/2 + 10);
            this.ctx.moveTo(this.player.x + this.player.width + 5, this.player.y + this.player.height/2);
            this.ctx.lineTo(this.player.x + this.player.width + 15, this.player.y + this.player.height/2);
            this.ctx.stroke();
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