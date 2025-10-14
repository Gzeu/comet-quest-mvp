// Dub Analytics Integration for Comet Quest MVP - Comet Browser Prize Focus
class DubIntegration {
    constructor() {
        this.dubAPIKey = 'dub_i9qAEcHQuuKKBdEPRrVyTamx'; // Real Dub API key
        this.projectSlug = 'comet-quest';
        this.baseURL = 'https://gzeu.github.io/comet-quest-mvp';
        this.referralCount = parseInt(localStorage.getItem('referralCount') || '0');
        this.cometInviteEarned = localStorage.getItem('cometInviteEarned') === 'true';
        
        this.init();
    }
    
    init() {
        // Initialize Dub Analytics
        if (typeof window.dub !== 'undefined') {
            window.dub.init({
                token: this.dubAPIKey,
                cookieless: true // GDPR compliant
            });
        }
        
        // Update UI with stored referral count
        document.getElementById('referralCount').textContent = this.referralCount;
        
        // Setup enhanced invite buttons
        const inviteBtn = document.getElementById('inviteBtn');
        const shareBtn = document.getElementById('shareBtn');
        
        if (inviteBtn) {
            inviteBtn.addEventListener('click', () => {
                this.generateCometInvitation();
            });
        }
        
        if (shareBtn) {
            shareBtn.addEventListener('click', () => {
                this.shareAchievement();
            });
        }
        
        // Track page view with Comet focus
        this.trackEvent('comet_quest_visit', {
            page: 'comet-browser-invitation-game',
            user_goal: 'earn_comet_browser_access',
            timestamp: new Date().toISOString()
        });
        
        // Check for referral parameter
        this.checkReferralCode();
        
        // Initialize UI state
        this.updateUIState();
    }
    
    // Generate Comet Browser invitation link
    async generateCometInvitation() {
        const userId = this.getUserId();
        const referralCode = this.generateReferralCode(userId);
        
        this.showNotification('🎯 Creez invitația ta pentru Comet Browser...', 'info');
        
        // Create Dub short link focused on Comet Browser
        try {
            const response = await fetch('https://api.dub.co/links', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${this.dubAPIKey}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    url: `${this.baseURL}?ref=${referralCode}&source=comet-invite`,
                    key: `comet-browser-${referralCode}`,
                    domain: 'dub.sh',
                    title: '🎯 Câștigă Invitația la Comet Browser - Comet Quest',
                    description: 'Joacă Comet Quest, devino Explorator Cosmic și câștigă accesul timpuriu la Comet Browser de la Perplexity!'
                })
            });
            
            if (response.ok) {
                const data = await response.json();
                console.log('✅ Comet invitation link created:', data);
                return data.shortLink;
            } else {
                const errorData = await response.json();
                console.error('❌ Dub API error:', errorData);
                throw new Error(`Dub API error: ${response.status}`);
            }
        } catch (error) {
            console.log('⚠️ Using fallback invitation link:', error.message);
        }
        
        // Fallback to direct link
        return `${this.baseURL}?ref=${referralCode}&source=comet-invite`;
    }
    
    // Enhanced LinkedIn invitation for Comet Browser
    async generateLinkedInInvite() {
        const referralLink = await this.generateCometInvitation();
        
        // Comet Browser focused LinkedIn message
        const linkedInText = encodeURIComponent(
            `🎯 INVITAȚIE SPECIALĂ: Câștigă Accesul la Comet Browser! \n\n` +
            `🚀 Joacă Comet Quest și devino Explorator Cosmic pentru a câștiga invitația exclusivă la Comet Browser de la Perplexity! \n\n` +
            `🎆 Ce poți câștiga:\n` +
            `• 🎯 Acces timpuriu la Comet Browser\n` +
            `• 🏆 Badge-uri exclusive de Explorator Cosmic\n` +
            `• 🌌 Explorarea viitorului căutării cu AI\n\n` +
            `Hai să explorăm galaxia cunoașterii împreună! 🌌\n\n` +
            `#CometBrowser #PerplexityAI #CometQuest #AISearch #Innovation`
        );
        
        const linkedInURL = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(referralLink)}&summary=${linkedInText}`;
        
        // Track Comet invitation attempt
        this.trackEvent('comet_invitation_generated', {
            platform: 'linkedin',
            referral_link: referralLink,
            invitation_type: 'comet_browser_access',
            timestamp: new Date().toISOString()
        });
        
        // Open LinkedIn sharing window
        const popup = window.open(
            linkedInURL,
            'comet-invite-linkedin',
            'width=600,height=700,scrollbars=yes,resizable=yes'
        );
        
        // Track successful share
        const checkClosed = setInterval(() => {
            if (popup.closed) {
                clearInterval(checkClosed);
                this.handleCometInviteComplete();
            }
        }, 1000);
    }
    
    // Share achievement on social media
    async shareAchievement() {
        const score = parseInt(document.getElementById('playerScore').textContent || '0');
        const badge = document.getElementById('playerBadge').textContent;
        const referralLink = await this.generateCometInvitation();
        
        const shareText = encodeURIComponent(
            `🎉 AM CÂȘTIGAT INVITAȚIA LA COMET BROWSER! \n\n` +
            `🏆 Rang: ${badge}\n` +
            `🚀 Puncte Cosmic: ${score}\n` +
            `🎯 Status: Explorator Cosmic Certificat\n\n` +
            `🌌 Acum am acces timpuriu la Comet Browser de la Perplexity! \n\n` +
            `Vrei să câștigi și tu? Joacă Comet Quest!\n\n` +
            `#CometBrowser #Achievement #PerplexityAI #CometQuest`
        );
        
        const shareURL = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(referralLink)}&summary=${shareText}`;
        
        window.open(shareURL, 'share-achievement', 'width=600,height=600');
        
        this.trackEvent('achievement_shared', {
            achievement_type: 'comet_browser_access',
            user_score: score,
            user_badge: badge,
            timestamp: new Date().toISOString()
        });
        
        this.showNotification('📢 Realizeaza ta a fost distribuită!', 'success');
    }
    
    // Handle Comet invitation completion
    handleCometInviteComplete() {
        // Increment referral count
        this.referralCount++;
        localStorage.setItem('referralCount', this.referralCount.toString());
        document.getElementById('referralCount').textContent = this.referralCount;
        
        // Check if user earned Comet Browser access
        const score = parseInt(document.getElementById('playerScore').textContent || '0');
        if (score >= 500 && this.referralCount >= 3) {
            this.awardCometBrowserAccess();
        }
        
        // Show success message
        this.showNotification(
            '✨ Invitația pentru Comet Browser a fost trimisă! Link-ul tău de referral este activ.', 
            'success'
        );
        
        // Track successful Comet invite
        this.trackEvent('comet_invitation_completed', {
            total_invites: this.referralCount,
            user_score: score,
            comet_access_earned: score >= 500 && this.referralCount >= 3,
            timestamp: new Date().toISOString()
        });
        
        // Update leaderboard and UI
        this.updateLeaderboard();
        this.updateUIState();
    }
    
    // Award Comet Browser access
    awardCometBrowserAccess() {
        if (!this.cometInviteEarned) {
            this.cometInviteEarned = true;
            localStorage.setItem('cometInviteEarned', 'true');
            
            // Show special achievement for Comet Browser access
            if (typeof showAchievement === 'function') {
                showAchievement(
                    '🎯', 
                    'COMET BROWSER ACCESS', 
                    'FELICITĂRI! Ai câștigat invitația la Comet Browser de la Perplexity!',
                    true // This is the main prize
                );
            }
            
            // Track major achievement
            this.trackEvent('comet_browser_access_earned', {
                user_score: parseInt(document.getElementById('playerScore').textContent || '0'),
                total_referrals: this.referralCount,
                achievement_unlocked: true,
                timestamp: new Date().toISOString()
            });
            
            // Show prize status in UI
            const prizeStatus = document.getElementById('prizeStatus');
            if (prizeStatus) {
                prizeStatus.style.display = 'block';
            }
        }
    }
    
    // Check if user came from Comet invitation referral
    checkReferralCode() {
        const urlParams = new URLSearchParams(window.location.search);
        const referralCode = urlParams.get('ref');
        const source = urlParams.get('source');
        
        if (referralCode) {
            // Track Comet referral conversion
            this.trackEvent('comet_referral_conversion', {
                referrer_code: referralCode,
                source: source || 'unknown',
                is_comet_invite: source === 'comet-invite',
                timestamp: new Date().toISOString()
            });
            
            // Show appropriate welcome message
            const welcomeMessage = source === 'comet-invite' 
                ? '🎯 Bun venit la Comet Quest! Ai fost invitat să câștigi accesul la Comet Browser!'
                : '🎉 Bun venit la Comet Quest! Ai fost invitat de un Explorator Cosmic!';
            
            this.showNotification(welcomeMessage, 'info');
            
            // Clean URL
            window.history.replaceState({}, document.title, window.location.pathname);
        }
    }
    
    // Update UI state based on progress
    updateUIState() {
        const score = parseInt(document.getElementById('playerScore').textContent || '0');
        const inviteBtn = document.getElementById('inviteBtn');
        const shareBtn = document.getElementById('shareBtn');
        
        // Show appropriate buttons based on progress
        if (this.cometInviteEarned) {
            if (inviteBtn) inviteBtn.style.display = 'none';
            if (shareBtn) shareBtn.style.display = 'inline-block';
        } else if (score >= 100) {
            if (inviteBtn) {
                inviteBtn.style.display = 'inline-block';
                inviteBtn.onclick = () => this.generateLinkedInInvite();
            }
        }
        
        // Update qualification indicators
        this.updateQualificationStatus();
    }
    
    // Update qualification status indicators
    updateQualificationStatus() {
        const score = parseInt(document.getElementById('playerScore').textContent || '0');
        const scoreQual = document.getElementById('scoreQual');
        const inviteQual = document.getElementById('inviteQual');
        
        if (scoreQual) {
            scoreQual.textContent = score >= 500 ? '✅' : '⭕';
        }
        
        if (inviteQual) {
            inviteQual.textContent = this.referralCount >= 3 ? '✅' : '⭕';
        }
        
        // Update mission progress
        const progress = Math.min((score / 500) * 50 + (this.referralCount / 3) * 50, 100);
        const progressBar = document.getElementById('missionProgress');
        if (progressBar) {
            progressBar.style.width = progress + '%';
        }
    }
    
    // Generate unique user ID
    getUserId() {
        let userId = localStorage.getItem('comet_explorer_id');
        if (!userId) {
            userId = 'explorer_' + Math.random().toString(36).substring(2, 15);
            localStorage.setItem('comet_explorer_id', userId);
        }
        return userId;
    }
    
    // Generate Comet-focused referral code
    generateReferralCode(userId) {
        return userId.replace('explorer_', 'comet') + Date.now().toString(36).slice(-4);
    }
    
    // Enhanced event tracking with Comet focus
    trackEvent(eventName, properties = {}) {
        const enhancedProperties = {
            ...properties,
            user_id: this.getUserId(),
            session_id: this.getSessionId(),
            game_version: 'comet-browser-focused',
            prize_target: 'comet_browser_access',
            user_progress: {
                score: parseInt(document.getElementById('playerScore')?.textContent || '0'),
                referrals: this.referralCount,
                comet_access: this.cometInviteEarned
            }
        };
        
        // Dub Analytics event tracking
        if (typeof window.dub !== 'undefined') {
            window.dub.track(eventName, enhancedProperties);
        }
        
        // Enhanced console logging
        console.log(`🎯 Comet Event: ${eventName}`, enhancedProperties);
    }
    
    // Get or create session ID
    getSessionId() {
        let sessionId = sessionStorage.getItem('comet_session_id');
        if (!sessionId) {
            sessionId = 'comet_session_' + Date.now() + '_' + Math.random().toString(36).substring(2, 9);
            sessionStorage.setItem('comet_session_id', sessionId);
        }
        return sessionId;
    }
    
    // Enhanced notification system
    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `comet-notification comet-notification-${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <div class="notification-icon">${this.getNotificationIcon(type)}</div>
                <div class="notification-text">${message}</div>
            </div>
        `;
        
        // Enhanced styling
        Object.assign(notification.style, {
            position: 'fixed',
            top: '20px',
            right: '20px',
            padding: '15px 20px',
            borderRadius: '12px',
            color: 'white',
            fontWeight: '600',
            zIndex: '1000',
            maxWidth: '350px',
            boxShadow: '0 8px 25px rgba(0,0,0,0.3)',
            transform: 'translateX(100%)',
            transition: 'all 0.4s ease-in-out',
            border: '1px solid rgba(255,255,255,0.2)',
            backdropFilter: 'blur(10px)'
        });
        
        // Set background based on type
        const colors = {
            success: 'linear-gradient(135deg, #10b981, #059669)',
            error: 'linear-gradient(135deg, #ef4444, #dc2626)',
            info: 'linear-gradient(135deg, #fbbf24, #f59e0b)',
            warning: 'linear-gradient(135deg, #f59e0b, #d97706)'
        };
        notification.style.background = colors[type] || colors.info;
        
        // Add to page
        document.body.appendChild(notification);
        
        // Animate in
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
        }, 100);
        
        // Auto remove
        setTimeout(() => {
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 400);
        }, 5000);
    }
    
    getNotificationIcon(type) {
        const icons = {
            success: '✅',
            error: '❌',
            info: '🎯',
            warning: '⚠️'
        };
        return icons[type] || '🎯';
    }
    
    // Update leaderboard with Comet focus
    updateLeaderboard() {
        const leaderboardList = document.getElementById('leaderboardList');
        const userId = this.getUserId();
        const userScore = parseInt(document.getElementById('playerScore').textContent) + (this.referralCount * 50);
        
        // Remove previous user entry
        const existingUserEntry = leaderboardList?.querySelector('.user-entry');
        if (existingUserEntry) {
            existingUserEntry.remove();
        }
        
        if (leaderboardList && userScore > 0) {
            // Create enhanced user entry
            const userEntry = document.createElement('div');
            userEntry.className = 'leader-item user-entry';
            userEntry.style.background = this.cometInviteEarned 
                ? 'linear-gradient(135deg, rgba(251, 191, 36, 0.3), rgba(245, 158, 11, 0.2))'
                : 'rgba(99, 102, 241, 0.3)';
            
            const status = this.cometInviteEarned ? '🎯 Comet Access' : '🏆 Explorer';
            
            userEntry.innerHTML = `
                <span class="rank">#${this.getRank(userScore)}</span>
                <span class="name">Tu (🚀)</span>
                <span class="score">${userScore.toLocaleString()}</span>
                <span class="status">${status}</span>
            `;
            
            // Add user entry at appropriate position
            leaderboardList.appendChild(userEntry);
        }
    }
    
    // Calculate user rank
    getRank(score) {
        const scores = [2450, 1890, 1420]; // Example leaderboard scores
        let rank = scores.length + 1;
        
        for (let i = 0; i < scores.length; i++) {
            if (score > scores[i]) {
                rank = i + 1;
                break;
            }
        }
        
        return rank;
    }
    
    // Get comprehensive stats for Comet Browser qualification
    getCometQualificationStats() {
        return {
            score: parseInt(document.getElementById('playerScore')?.textContent || '0'),
            referralCount: this.referralCount,
            cometAccessEarned: this.cometInviteEarned,
            userId: this.getUserId(),
            qualificationProgress: {
                scoreQualified: parseInt(document.getElementById('playerScore')?.textContent || '0') >= 500,
                referralQualified: this.referralCount >= 3,
                fullyQualified: this.cometInviteEarned
            },
            totalScore: parseInt(document.getElementById('playerScore')?.textContent || '0') + (this.referralCount * 50)
        };
    }

    // Test API connection with Comet focus
    async testAPIConnection() {
        try {
            const response = await fetch('https://api.dub.co/workspaces', {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${this.dubAPIKey}`,
                    'Content-Type': 'application/json'
                }
            });
            
            if (response.ok) {
                const data = await response.json();
                console.log('✅ Comet Quest Dub API connection successful:', data);
                this.showNotification('✅ Sistem de invitații Comet Browser activ!', 'success');
                return true;
            } else {
                console.error('❌ Comet Quest API connection failed:', response.status);
                this.showNotification('❌ Sistem de invitații temporar indisponibil', 'error');
                return false;
            }
        } catch (error) {
            console.error('❌ Comet API test error:', error);
            this.showNotification('❌ Eroare la conectarea sistemului de invitații', 'error');
            return false;
        }
    }
}

// Initialize Comet Quest Dub integration when page loads
window.addEventListener('load', () => {
    window.cometDubIntegration = new DubIntegration();
    
    // Test API connection with Comet branding
    setTimeout(() => {
        window.cometDubIntegration.testAPIConnection();
    }, 2000);
    
    // Update UI state periodically
    setInterval(() => {
        if (window.cometDubIntegration) {
            window.cometDubIntegration.updateQualificationStatus();
        }
    }, 2000);
});

// Export for external use with Comet branding
window.CometBrowserIntegration = DubIntegration;