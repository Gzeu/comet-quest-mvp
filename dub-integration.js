// Dub Analytics Integration for Comet Quest MVP
class DubIntegration {
    constructor() {
        this.dubAPIKey = 'dub_BB6x9L0DYiHFdJs8ggIRELEt'; // Real Dub API key
        this.projectSlug = 'comet-quest';
        this.baseURL = 'https://gzeu.github.io/comet-quest-mvp'; // Fixed base URL
        this.referralCount = parseInt(localStorage.getItem('referralCount') || '0');
        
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
        
        // Setup invite button
        document.getElementById('inviteBtn').addEventListener('click', () => {
            this.generateLinkedInInvite();
        });
        
        // Track page view
        this.trackEvent('page_view', {
            page: 'comet-quest-home',
            timestamp: new Date().toISOString()
        });
        
        // Check for referral parameter
        this.checkReferralCode();
    }
    
    // Generate unique referral link for LinkedIn sharing
    async generateReferralLink() {
        const userId = this.getUserId();
        const referralCode = this.generateReferralCode(userId);
        
        // Create Dub short link
        try {
            const response = await fetch('https://api.dub.co/links', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${this.dubAPIKey}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    url: `${this.baseURL}?ref=${referralCode}`,
                    key: `comet-${referralCode}`,
                    domain: 'dub.sh',
                    title: 'Comet Quest 🚀 - Join the Space Adventure!',
                    description: 'Become a Comet Browser pilot and explore the galaxy of information with Perplexity!'
                })
            });
            
            if (response.ok) {
                const data = await response.json();
                console.log('✅ Dub link created:', data);
                return data.shortLink;
            } else {
                const errorData = await response.json();
                console.error('❌ Dub API error:', errorData);
                throw new Error(`Dub API error: ${response.status}`);
            }
        } catch (error) {
            console.log('⚠️ Using fallback referral link:', error.message);
        }
        
        // Fallback to direct link with referral code
        return `${this.baseURL}?ref=${referralCode}`;
    }
    
    // Generate LinkedIn invitation
    async generateLinkedInInvite() {
        this.showNotification('🔗 Creating your referral link...', 'info');
        
        const referralLink = await this.generateReferralLink();
        
        // LinkedIn sharing parameters
        const linkedInText = encodeURIComponent(
            `🚀 Join me in Comet Quest! \n\n` +
            `Become a Comet Browser pilot and explore the galaxy of information with Perplexity AI! \n\n` +
            `✨ Interactive space game\n` +
            `🏆 Leaderboard competition\n` +
            `💼 Professional networking\n` +
            `🎆 Exclusive badges & rewards\n\n` +
            `Play now and let's explore the cosmos together! 🌌\n\n` +
            `#CometQuest #PerplexityAI #TechInnovation #Gaming`
        );
        
        const linkedInURL = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(referralLink)}&summary=${linkedInText}`;
        
        // Track invite attempt
        this.trackEvent('invite_generated', {
            platform: 'linkedin',
            referral_link: referralLink,
            timestamp: new Date().toISOString()
        });
        
        // Open LinkedIn sharing window
        const popup = window.open(
            linkedInURL,
            'linkedin-share',
            'width=600,height=600,scrollbars=yes,resizable=yes'
        );
        
        // Track successful share (approximate)
        const checkClosed = setInterval(() => {
            if (popup.closed) {
                clearInterval(checkClosed);
                this.handleShareComplete();
            }
        }, 1000);
    }
    
    // Handle share completion
    handleShareComplete() {
        // Increment referral count
        this.referralCount++;
        localStorage.setItem('referralCount', this.referralCount.toString());
        document.getElementById('referralCount').textContent = this.referralCount;
        
        // Show success message
        this.showNotification('✨ Invitation sent! Your referral link is active.', 'success');
        
        // Track successful invite
        this.trackEvent('invite_completed', {
            total_invites: this.referralCount,
            timestamp: new Date().toISOString()
        });
        
        // Update leaderboard position
        this.updateLeaderboard();
    }
    
    // Check if user came from referral
    checkReferralCode() {
        const urlParams = new URLSearchParams(window.location.search);
        const referralCode = urlParams.get('ref');
        
        if (referralCode) {
            // Track referral conversion
            this.trackEvent('referral_conversion', {
                referrer_code: referralCode,
                timestamp: new Date().toISOString()
            });
            
            // Show welcome message
            this.showNotification('🎉 Welcome to Comet Quest! You joined through a friend\'s invitation.', 'info');
            
            // Clean URL
            window.history.replaceState({}, document.title, window.location.pathname);
        }
    }
    
    // Generate unique user ID
    getUserId() {
        let userId = localStorage.getItem('comet_user_id');
        if (!userId) {
            userId = 'pilot_' + Math.random().toString(36).substring(2, 15);
            localStorage.setItem('comet_user_id', userId);
        }
        return userId;
    }
    
    // Generate referral code
    generateReferralCode(userId) {
        return userId.replace('pilot_', '') + Date.now().toString(36).slice(-4);
    }
    
    // Track events with Dub Analytics
    trackEvent(eventName, properties = {}) {
        // Dub Analytics event tracking
        if (typeof window.dub !== 'undefined') {
            window.dub.track(eventName, {
                ...properties,
                user_id: this.getUserId(),
                session_id: this.getSessionId()
            });
        }
        
        // Console logging for development
        console.log(`📡 Event tracked: ${eventName}`, properties);
    }
    
    // Get or create session ID
    getSessionId() {
        let sessionId = sessionStorage.getItem('comet_session_id');
        if (!sessionId) {
            sessionId = 'session_' + Date.now() + '_' + Math.random().toString(36).substring(2, 9);
            sessionStorage.setItem('comet_session_id', sessionId);
        }
        return sessionId;
    }
    
    // Show notification to user
    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        
        // Style notification
        Object.assign(notification.style, {
            position: 'fixed',
            top: '20px',
            right: '20px',
            padding: '15px 20px',
            borderRadius: '8px',
            color: 'white',
            fontWeight: '500',
            zIndex: '1000',
            maxWidth: '300px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
            transform: 'translateX(100%)',
            transition: 'transform 0.3s ease-in-out'
        });
        
        // Set background color based on type
        const colors = {
            success: '#10b981',
            error: '#ef4444',
            info: '#6366f1',
            warning: '#f59e0b'
        };
        notification.style.background = colors[type] || colors.info;
        
        // Add to page
        document.body.appendChild(notification);
        
        // Animate in
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
        }, 100);
        
        // Auto remove after 4 seconds
        setTimeout(() => {
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 4000);
    }
    
    // Update leaderboard with current user
    updateLeaderboard() {
        const leaderboardList = document.getElementById('leaderboardList');
        const userId = this.getUserId();
        const userScore = parseInt(document.getElementById('playerScore').textContent) + (this.referralCount * 50);
        
        // Simple leaderboard update (in real app, this would be server-side)
        const userEntry = document.createElement('div');
        userEntry.className = 'leader-item user-entry';
        userEntry.style.background = 'rgba(99, 102, 241, 0.3)';
        userEntry.innerHTML = `
            <span class="rank">#${this.getRank(userScore)}</span>
            <span class="name">You (🚀)</span>
            <span class="score">${userScore.toLocaleString()}</span>
        `;
        
        // Remove previous user entry
        const existingUserEntry = leaderboardList.querySelector('.user-entry');
        if (existingUserEntry) {
            existingUserEntry.remove();
        }
        
        // Add user entry at appropriate position
        leaderboardList.appendChild(userEntry);
    }
    
    // Calculate user rank (simplified)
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
    
    // Get referral stats for dashboard
    getReferralStats() {
        return {
            referralCount: this.referralCount,
            userId: this.getUserId(),
            totalScore: parseInt(document.getElementById('playerScore').textContent) + (this.referralCount * 50)
        };
    }

    // Test API connection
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
                console.log('✅ Dub API connection successful:', data);
                this.showNotification('✅ Dub API connected successfully!', 'success');
                return true;
            } else {
                console.error('❌ Dub API connection failed:', response.status);
                this.showNotification('❌ Dub API connection failed', 'error');
                return false;
            }
        } catch (error) {
            console.error('❌ API test error:', error);
            this.showNotification('❌ API connection error', 'error');
            return false;
        }
    }
}

// Initialize Dub integration when page loads
window.addEventListener('load', () => {
    window.dubIntegration = new DubIntegration();
    
    // Test API connection on load (for debugging)
    setTimeout(() => {
        window.dubIntegration.testAPIConnection();
    }, 2000);
});

// Export for potential external use
window.CometQuestDub = DubIntegration;