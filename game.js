class CometQuest {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.gameRunning = false;
        this.score = 0;
        this.infoBits = []; // Renamed from comets to infoBits
        this.player = {
            x: 50,
            y: this.canvas.height / 2,
            width: 40,
            height: 30,
            speed: 5
        };
        
        this.stars = [];
        this.particles = [];
        this.targetY = this.player.y;
        
        this.init();
    }
    
    init() {
        // Create more stars for space effect
        for (let i = 0; i < 120; i++) {
            this.stars.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                size: Math.random() * 2 + 0.5,
                speed: Math.random() * 2 + 0.3,
                opacity: Math.random() * 0.8 + 0.2,
                twinkle: Math.random() * Math.PI * 2
            });
        }
        
        // Event listeners
        document.getElementById('playBtn').addEventListener('click', () => {
            this.toggleGame();
        });
        
        // Smooth mouse control
        this.canvas.addEventListener('mousemove', (e) => {
            if (this.gameRunning) {
                const rect = this.canvas.getBoundingClientRect();
                this.targetY = e.clientY - rect.top - this.player.height / 2;
            }
        });
        
        // Touch control
        this.canvas.addEventListener('touchmove', (e) => {
            e.preventDefault();
            if (this.gameRunning) {
                const rect = this.canvas.getBoundingClientRect();
                this.targetY = e.touches[0].clientY - rect.top - this.player.height / 2;
            }
        });
        
        // Click to collect nearby info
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
        this.particles = [];
        document.getElementById('playBtn').textContent = '⏸️ Pauză';
        
        // Spawn information bits
        this.infoSpawner = setInterval(() => {
            this.spawnInfoBit();
        }, 2000);
    }
    
    stopGame() {
        this.gameRunning = false;
        clearInterval(this.infoSpawner);
        document.getElementById('playBtn').textContent = '🚀 Începe Colectarea';
        
        // Update score display
        document.getElementById('playerScore').textContent = this.score;
    }
    
    spawnInfoBit() {
        const infoTypes = [
            { icon: '📊', color: '#3b82f6', points: 10, name: 'Date' },
            { icon: '🔍', color: '#10b981', points: 15, name: 'Cercetare' },
            { icon: '🧠', color: '#8b5cf6', points: 20, name: 'Cunoaștere' },
            { icon: '✨', color: '#f59e0b', points: 25, name: 'Informație Premium' }
        ];
        
        const type = infoTypes[Math.floor(Math.random() * infoTypes.length)];
        
        const infoBit = {
            x: this.canvas.width,
            y: Math.random() * (this.canvas.height - 60) + 30,
            width: 35,
            height: 35,
            speed: 1.5 + Math.random() * 2,
            icon: type.icon,
            color: type.color,
            points: type.points,
            name: type.name,
            pulse: Math.random() * Math.PI * 2
        };
        
        this.infoBits.push(infoBit);
    }
    
    collectNearbyInfo(event) {
        const rect = this.canvas.getBoundingClientRect();
        const clickX = event.clientX - rect.left;
        const clickY = event.clientY - rect.top;
        const collectRadius = 50;
        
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
                this.createCollectEffect(infoCenterX, infoCenterY, info.color);
            }
        }
    }
    
    collectInfo(info, index) {
        this.score += info.points;
        this.infoBits.splice(index, 1);
        
        // Update score in real time
        document.getElementById('playerScore').textContent = this.score;
        
        // Show points gained
        this.showPointsText(info.x + info.width/2, info.y, `+${info.points}`, info.color);
    }
    
    checkCollisions() {
        for (let i = this.infoBits.length - 1; i >= 0; i--) {
            const info = this.infoBits[i];
            
            // Check rocket collision with info
            if (info.x < this.player.x + this.player.width &&
                info.x + info.width > this.player.x &&
                info.y < this.player.y + this.player.height &&
                info.y + info.height > this.player.y) {
                
                this.collectInfo(info, i);
                this.createCollectEffect(info.x + info.width/2, info.y + info.height/2, info.color);
            }
            
            // Remove info bits that went off screen
            if (info.x + info.width < 0) {
                this.infoBits.splice(i, 1);
            }
        }
    }
    
    createCollectEffect(x, y, color) {
        for (let i = 0; i < 8; i++) {
            this.particles.push({
                x: x,
                y: y,
                vx: (Math.random() - 0.5) * 8,
                vy: (Math.random() - 0.5) * 8,
                life: 30,
                maxLife: 30,
                color: color,
                size: Math.random() * 3 + 2
            });
        }
    }
    
    showPointsText(x, y, text, color) {
        this.particles.push({
            x: x,
            y: y,
            vx: 0,
            vy: -2,
            life: 40,
            maxLife: 40,
            color: color,
            text: text,
            isText: true
        });
    }
    
    update() {
        if (!this.gameRunning) return;
        
        // Smooth player movement
        const diff = this.targetY - this.player.y;
        this.player.y += diff * 0.1;
        
        // Update info bits
        this.infoBits.forEach(info => {
            info.x -= info.speed;
            info.pulse += 0.1;
        });
        
        // Update twinkling stars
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
            particle.x += particle.vx || 0;
            particle.y += particle.vy || 0;
            particle.life--;
            
            if (particle.isText) {
                particle.vy *= 0.98;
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
        // Animated space background
        const time = Date.now() * 0.001;
        const gradient = this.ctx.createLinearGradient(0, 0, this.canvas.width, this.canvas.height);
        gradient.addColorStop(0, `hsl(${220 + Math.sin(time) * 5}, 60%, 8%)`);
        gradient.addColorStop(1, `hsl(${240 + Math.cos(time * 0.5) * 5}, 50%, 12%)`);
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Draw twinkling stars
        this.stars.forEach(star => {
            this.ctx.save();
            this.ctx.globalAlpha = star.opacity * (0.3 + 0.7 * Math.sin(star.twinkle));
            this.ctx.fillStyle = '#ffffff';
            this.ctx.beginPath();
            this.ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.restore();
        });
        
        // Draw info bits
        this.infoBits.forEach(info => {
            this.ctx.save();
            
            const pulseFactor = 1 + Math.sin(info.pulse) * 0.2;
            
            // Glow effect
            this.ctx.shadowColor = info.color;
            this.ctx.shadowBlur = 15;
            
            // Background circle
            this.ctx.fillStyle = info.color;
            this.ctx.globalAlpha = 0.3;
            this.ctx.beginPath();
            this.ctx.arc(
                info.x + info.width/2, 
                info.y + info.height/2, 
                (info.width/2 + 5) * pulseFactor, 
                0, Math.PI * 2
            );
            this.ctx.fill();
            
            // Icon
            this.ctx.globalAlpha = 1;
            this.ctx.font = `${20 * pulseFactor}px Arial`;
            this.ctx.textAlign = 'center';
            this.ctx.textBaseline = 'middle';
            this.ctx.fillStyle = '#ffffff';
            this.ctx.fillText(
                info.icon, 
                info.x + info.width/2, 
                info.y + info.height/2
            );
            
            this.ctx.restore();
        });
        
        // Draw rocket
        this.ctx.save();
        this.ctx.fillStyle = '#6366f1';
        this.ctx.shadowColor = '#6366f1';
        this.ctx.shadowBlur = 10;
        
        // Rocket body (more rocket-like shape)
        this.ctx.beginPath();
        this.ctx.moveTo(this.player.x, this.player.y + this.player.height/2);
        this.ctx.lineTo(this.player.x + this.player.width * 0.6, this.player.y + 5);
        this.ctx.lineTo(this.player.x + this.player.width, this.player.y + this.player.height/2);
        this.ctx.lineTo(this.player.x + this.player.width * 0.6, this.player.y + this.player.height - 5);
        this.ctx.closePath();
        this.ctx.fill();
        
        // Rocket thruster
        if (this.gameRunning) {
            this.ctx.fillStyle = '#fbbf24';
            for (let i = 0; i < 3; i++) {
                this.ctx.globalAlpha = Math.random() * 0.8 + 0.2;
                this.ctx.beginPath();
                this.ctx.ellipse(
                    this.player.x - 6 - Math.random() * 4, 
                    this.player.y + this.player.height/2 + (Math.random() - 0.5) * 8, 
                    5 + Math.random() * 3, 
                    3 + Math.random() * 2, 
                    0, 0, Math.PI * 2
                );
                this.ctx.fill();
            }
        }
        
        this.ctx.restore();
        
        // Draw particles
        this.particles.forEach(particle => {
            this.ctx.save();
            this.ctx.globalAlpha = particle.life / particle.maxLife;
            
            if (particle.isText) {
                this.ctx.fillStyle = particle.color;
                this.ctx.font = 'bold 14px Inter';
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
                this.ctx.arc(particle.x, particle.y, particle.size || 2, 0, Math.PI * 2);
                this.ctx.fill();
            }
            
            this.ctx.restore();
        });
        
        // HUD
        if (this.gameRunning) {
            this.ctx.save();
            this.ctx.fillStyle = '#ffffff';
            this.ctx.font = 'bold 16px Inter';
            this.ctx.shadowColor = '#000';
            this.ctx.shadowBlur = 3;
            this.ctx.fillText(`Informații: ${this.score}`, 20, 30);
            
            // Instructions
            this.ctx.font = '12px Inter';
            this.ctx.fillStyle = '#fbbf24';
            this.ctx.fillText('Mișcă mouse-ul să controlezi racheta', 20, 50);
            this.ctx.fillText('Click pe informații să le colectezi', 20, 65);
            
            this.ctx.restore();
        }
    }
    
    animate() {
        this.update();
        this.draw();
        requestAnimationFrame(() => this.animate());
    }
}

// Initialize game
window.addEventListener('load', () => {
    new CometQuest();
});

// Prevent context menu
document.getElementById('gameCanvas')?.addEventListener('contextmenu', (e) => {
    e.preventDefault();
});