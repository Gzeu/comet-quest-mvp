// Simplified Comet Quest Integration - No external API dependencies
class SimpleTracker {
    constructor() {
        this.referralCount = parseInt(localStorage.getItem('cometReferralCount') || '0');
        this.visitorsReferred = parseInt(localStorage.getItem('cometVisitorsReferred') || '0');
        this.lastShareTime = localStorage.getItem('cometLastShare') || null;
        
        this.init();
    }
    
    init() {
        // Update UI with stored counts
        document.getElementById('referralCount').textContent = this.referralCount;
        
        // Setup simple share tracking
        const shareBtn = document.getElementById('shareBtn');
        if (shareBtn) {
            shareBtn.addEventListener('click', () => {
                this.handleShare();
            });
        }
        
        // Check for referral parameter (someone came from a shared link)
        this.checkReferralVisit();
        
        // Simple analytics logging
        this.logVisit();
    }
    
    handleShare() {
        // Generate simple share URL with timestamp
        const shareCode = 'comet-' + Date.now().toString(36);
        const shareURL = `${window.location.origin}${window.location.pathname}?ref=${shareCode}`;
        
        // Create LinkedIn share text
        const shareText = encodeURIComponent(
            `🚀 Am primit invitația la Comet Browser de la Perplexity! \n\n` +
            `Joacă Comet Quest și colectează informații pentru a primi și tu accesul la viitorul căutării cu AI. \n\n` +
            `🌌 Explorează galaxia cunoașterii cu Comet Browser!`
        );
        
        const linkedInURL = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareURL)}&summary=${shareText}`;
        
        // Open LinkedIn share
        const popup = window.open(linkedInURL, 'share-comet', 'width=600,height=600,scrollbars=yes,resizable=yes');
        
        // Track the share
        this.trackShare(shareCode);
        
        // Monitor popup close to update count
        const checkClosed = setInterval(() => {
            if (popup.closed) {
                clearInterval(checkClosed);
                this.completeShare();
            }
        }, 1000);
    }
    
    trackShare(shareCode) {
        // Store the share in local tracking
        const shares = JSON.parse(localStorage.getItem('cometShares') || '[]');
        shares.push({
            code: shareCode,
            timestamp: Date.now(),
            url: window.location.href
        });
        localStorage.setItem('cometShares', JSON.stringify(shares));
        
        console.log('📤 Comet invitation shared:', shareCode);
    }
    
    completeShare() {
        // Increment referral count
        this.referralCount++;
        localStorage.setItem('cometReferralCount', this.referralCount.toString());
        document.getElementById('referralCount').textContent = this.referralCount;
        
        // Store last share time
        this.lastShareTime = Date.now();
        localStorage.setItem('cometLastShare', this.lastShareTime.toString());
        
        // Show success message
        this.showNotification('✨ Invitația la Comet Browser a fost distribuită!', 'success');
        
        console.log('📊 Share completed. Total referrals:', this.referralCount);
    }
    
    checkReferralVisit() {
        const urlParams = new URLSearchParams(window.location.search);
        const referralCode = urlParams.get('ref');
        
        if (referralCode && referralCode.startsWith('comet-')) {
            // Someone visited from a referral link
            this.trackReferralVisit(referralCode);
            
            // Clean URL
            window.history.replaceState({}, document.title, window.location.pathname);
        }
    }
    
    trackReferralVisit(referralCode) {
        // Check if this visit was already counted
        const visitKey = `comet-visit-${referralCode}`;
        if (localStorage.getItem(visitKey)) {
            return; // Already counted this visit
        }
        
        // Mark this visit as counted
        localStorage.setItem(visitKey, Date.now().toString());
        
        // Increment global visitor count
        this.visitorsReferred++;
        localStorage.setItem('cometVisitorsReferred', this.visitorsReferred.toString());
        
        // Show welcome message
        this.showNotification('🎯 Bun venit! Ai fost invitat să descoperi Comet Browser!', 'info');
        
        console.log('📈 Referral visit tracked:', referralCode);
    }
    
    logVisit() {
        // Simple visit logging
        const visits = JSON.parse(localStorage.getItem('cometVisits') || '[]');
        visits.push({
            timestamp: Date.now(),
            url: window.location.href,
            userAgent: navigator.userAgent.substring(0, 100)
        });
        
        // Keep only last 50 visits
        if (visits.length > 50) {
            visits.splice(0, visits.length - 50);
        }
        
        localStorage.setItem('cometVisits', JSON.stringify(visits));
        
        console.log('📊 Visit logged. Total visits:', visits.length);
    }
    
    showNotification(message, type = 'info') {
        // Create simple notification
        const notification = document.createElement('div');
        notification.className = `comet-notification comet-${type}`;
        notification.textContent = message;
        
        // Style notification
        Object.assign(notification.style, {
            position: 'fixed',
            top: '20px',
            right: '20px',
            padding: '15px 20px',
            borderRadius: '10px',
            color: 'white',
            fontWeight: '600',
            zIndex: '1000',
            maxWidth: '300px',
            boxShadow: '0 5px 15px rgba(0,0,0,0.3)',
            transform: 'translateX(100%)',
            transition: 'transform 0.3s ease'
        });
        
        // Set colors based on type
        const colors = {
            success: '#10b981',
            info: '#3b82f6',
            warning: '#f59e0b',
            error: '#ef4444'
        };
        notification.style.backgroundColor = colors[type] || colors.info;
        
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
            }, 300);
        }, 4000);
    }
    
    // Get simple stats
    getStats() {
        const visits = JSON.parse(localStorage.getItem('cometVisits') || '[]');
        const shares = JSON.parse(localStorage.getItem('cometShares') || '[]');
        
        return {
            totalVisits: visits.length,
            totalShares: shares.length,
            referralCount: this.referralCount,
            visitorsReferred: this.visitorsReferred,
            lastShareTime: this.lastShareTime,
            recentVisits: visits.slice(-10) // Last 10 visits
        };
    }
}

// Initialize simple tracking when page loads
window.addEventListener('load', () => {
    window.cometTracker = new SimpleTracker();
    
    // Log stats to console for debugging
    console.log('📊 Comet Quest Stats:', window.cometTracker.getStats());
});

// Export for external use
window.CometQuestTracker = SimpleTracker;