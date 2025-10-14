/**
 * 🤖 Groq AI Assistant pentru Comet Quest MVP
 * Integrare completă cu API Groq pentru GitHub Pages
 * Fără backend necesar - funcționează direct în browser
 */

class GroqAIAssistant {
    constructor() {
        this.apiKey = null; // User va introduce key-ul
        this.baseURL = 'https://api.groq.com/openai/v1';
        this.isActive = false;
        this.conversationHistory = [];
        this.rateLimitTracker = {
            requests: 0,
            tokens: 0,
            lastReset: Date.now(),
            dailyLimit: 1000, // Conversativ pentru free tier
            minuteTokenLimit: 6000
        };
        
        this.initializeInterface();
        this.loadSettings();
    }
    
    /**
     * Inițializare interface premium pentru AI Assistant
     */
    initializeInterface() {
        this.createAIInterface();
        this.setupEventListeners();
        this.createWelcomeMessage();
    }
    
    /**
     * Creează interfața premium AI cu design modern
     */
    createAIInterface() {
        const aiContainer = document.createElement('div');
        aiContainer.id = 'ai-assistant-container';
        aiContainer.innerHTML = `
            <!-- AI Assistant Toggle Button -->
            <button id="ai-toggle-btn" class="ai-toggle-btn">
                <div class="ai-btn-content">
                    <span class="ai-icon">🤖</span>
                    <span class="ai-btn-text">AI Assistant</span>
                    <div class="ai-status-indicator" id="ai-status"></div>
                </div>
                <div class="ai-btn-glow"></div>
            </button>
            
            <!-- AI Assistant Panel -->
            <div id="ai-panel" class="ai-panel">
                <div class="ai-header">
                    <div class="ai-header-left">
                        <div class="ai-avatar">
                            <span class="ai-avatar-icon">🚀</span>
                            <div class="ai-avatar-pulse"></div>
                        </div>
                        <div class="ai-header-info">
                            <h3 class="ai-title">Comet AI Assistant</h3>
                            <p class="ai-subtitle" id="ai-status-text">Powered by Groq</p>
                        </div>
                    </div>
                    <div class="ai-header-right">
                        <button id="ai-settings-btn" class="ai-icon-btn" title="Settings">
                            ⚙️
                        </button>
                        <button id="ai-close-btn" class="ai-icon-btn" title="Close">
                            ✕
                        </button>
                    </div>
                </div>
                
                <!-- API Key Setup -->
                <div id="ai-setup" class="ai-setup">
                    <div class="setup-content">
                        <div class="setup-icon">🔑</div>
                        <h4>Configurare Groq AI</h4>
                        <p>Pentru a activa asistentul AI, introdu cheia API Groq:</p>
                        
                        <div class="api-input-group">
                            <input type="password" 
                                   id="groq-api-key" 
                                   class="api-input" 
                                   placeholder="Introdu Groq API Key">
                            <button id="save-api-key" class="api-save-btn">
                                <span class="btn-text">Salvează</span>
                                <span class="btn-icon">✨</span>
                            </button>
                        </div>
                        
                        <div class="api-help">
                            <p>📝 <strong>Cum obții API Key gratuit:</strong></p>
                            <ol>
                                <li>Vizitează <a href="https://console.groq.com" target="_blank">console.groq.com</a></li>
                                <li>Creează cont gratuit</li>
                                <li>Generează API Key din Settings</li>
                                <li>Introdu key-ul mai sus</li>
                            </ol>
                            <div class="rate-limits-info">
                                <p>📊 <strong>Free Tier Limits:</strong></p>
                                <p>• 14,400 requests/day • 6,000 tokens/minute</p>
                            </div>
                        </div>
                    </div>
                </div>
                
                <!-- Chat Interface -->
                <div id="ai-chat" class="ai-chat" style="display: none;">
                    <div id="ai-messages" class="ai-messages">
                        <!-- Messages will be populated here -->
                    </div>
                    
                    <div class="ai-input-area">
                        <div class="ai-suggestions" id="ai-suggestions">
                            <button class="suggestion-chip" data-prompt="Cum funcționează Comet Browser?">
                                🚀 Despre Comet Browser
                            </button>
                            <button class="suggestion-chip" data-prompt="Care sunt beneficiile AI în căutare?">
                                🧠 Beneficii AI
                            </button>
                            <button class="suggestion-chip" data-prompt="Cum îmbunătățesc jocul?">
                                🎮 Tips Gaming
                            </button>
                        </div>
                        
                        <div class="ai-input-container">
                            <div class="input-wrapper">
                                <textarea id="ai-input" 
                                         class="ai-input-field" 
                                         placeholder="Întreabă-mă orice despre Comet Browser sau joc..."
                                         rows="1"></textarea>
                                <button id="ai-send" class="ai-send-btn" disabled>
                                    <span class="send-icon">🚀</span>
                                </button>
                            </div>
                            
                            <div class="ai-footer-info">
                                <div class="usage-info" id="usage-info">
                                    <span class="usage-item">
                                        <span class="usage-icon">📊</span>
                                        <span id="requests-used">0</span>/1000 requests today
                                    </span>
                                </div>
                                <div class="model-info">
                                    <select id="model-select" class="model-select">
                                        <option value="llama-3.1-8b-instant">Llama 3.1 8B (Fast)</option>
                                        <option value="llama-3.3-70b-versatile">Llama 3.3 70B (Smart)</option>
                                    </select>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                
                <!-- Loading State -->
                <div id="ai-loading" class="ai-loading" style="display: none;">
                    <div class="loading-animation">
                        <div class="loading-dots">
                            <span></span><span></span><span></span>
                        </div>
                        <p>Gândesc cu ajutorul AI...</p>
                    </div>
                </div>
            </div>
        `;
        
        document.body.appendChild(aiContainer);
    }
    
    /**
     * Setup event listeners pentru interacțiunea cu AI
     */
    setupEventListeners() {
        // Toggle AI Panel
        document.getElementById('ai-toggle-btn').addEventListener('click', () => {
            this.togglePanel();
        });
        
        // Close Panel
        document.getElementById('ai-close-btn').addEventListener('click', () => {
            this.closePanel();
        });
        
        // Save API Key
        document.getElementById('save-api-key').addEventListener('click', () => {
            this.saveAPIKey();
        });
        
        // API Key input enter
        document.getElementById('groq-api-key').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.saveAPIKey();
            }
        });
        
        // Send message
        document.getElementById('ai-send').addEventListener('click', () => {
            this.sendMessage();
        });
        
        // Input enter (Ctrl+Enter pentru multi-line)
        document.getElementById('ai-input').addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                this.sendMessage();
            }
        });
        
        // Auto-resize textarea
        document.getElementById('ai-input').addEventListener('input', (e) => {
            this.autoResizeTextarea(e.target);
            this.toggleSendButton();
        });
        
        // Suggestion chips
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('suggestion-chip')) {
                const prompt = e.target.getAttribute('data-prompt');
                document.getElementById('ai-input').value = prompt;
                this.toggleSendButton();
            }
        });
        
        // Model selection
        document.getElementById('model-select').addEventListener('change', () => {
            this.saveSettings();
        });
    }
    
    /**
     * Toggle AI panel visibility cu animație smooth
     */
    togglePanel() {
        const panel = document.getElementById('ai-panel');
        const btn = document.getElementById('ai-toggle-btn');
        
        if (panel.classList.contains('ai-panel-open')) {
            this.closePanel();
        } else {
            panel.classList.add('ai-panel-open');
            btn.classList.add('ai-btn-active');
            
            // Focus pe input după deschidere
            setTimeout(() => {
                if (this.isActive) {
                    document.getElementById('ai-input')?.focus();
                } else {
                    document.getElementById('groq-api-key')?.focus();
                }
            }, 300);
        }
    }
    
    /**
     * Close AI panel
     */
    closePanel() {
        const panel = document.getElementById('ai-panel');
        const btn = document.getElementById('ai-toggle-btn');
        
        panel.classList.remove('ai-panel-open');
        btn.classList.remove('ai-btn-active');
    }
    
    /**
     * Salvează API Key și activează asistentul
     */
    async saveAPIKey() {
        const keyInput = document.getElementById('groq-api-key');
        const apiKey = keyInput.value.trim();
        
        if (!apiKey) {
            this.showNotification('Te rog introdu API Key-ul Groq', 'warning');
            return;
        }
        
        // Test API Key
        const saveBtn = document.getElementById('save-api-key');
        const originalText = saveBtn.innerHTML;
        saveBtn.innerHTML = '<span class="btn-text">Testez...</span><span class="spinner"></span>';
        saveBtn.disabled = true;
        
        try {
            const isValid = await this.testAPIKey(apiKey);
            
            if (isValid) {
                this.apiKey = apiKey;
                this.isActive = true;
                
                // Salvează în localStorage (encrypted basic)
                localStorage.setItem('groq_api_key', btoa(apiKey));
                
                // Switch la chat interface
                document.getElementById('ai-setup').style.display = 'none';
                document.getElementById('ai-chat').style.display = 'block';
                
                this.updateStatus('active');
                this.showNotification('🎉 AI Assistant activat cu succes!', 'success');
                
                // Focus pe input
                setTimeout(() => {
                    document.getElementById('ai-input').focus();
                }, 300);
                
            } else {
                throw new Error('Invalid API Key');
            }
            
        } catch (error) {
            console.error('API Key validation failed:', error);
            this.showNotification('❌ API Key invalid. Verifică key-ul și încearcă din nou.', 'error');
        } finally {
            saveBtn.innerHTML = originalText;
            saveBtn.disabled = false;
        }
    }
    
    /**
     * Testează validitatea API Key-ului
     */
    async testAPIKey(apiKey) {
        try {
            const response = await fetch(`${this.baseURL}/chat/completions`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${apiKey}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    model: 'llama-3.1-8b-instant',
                    messages: [{ role: 'user', content: 'Test' }],
                    max_tokens: 10
                })
            });
            
            return response.ok;
        } catch (error) {
            return false;
        }
    }
    
    /**
     * Trimite mesaj către Groq AI
     */
    async sendMessage() {
        const input = document.getElementById('ai-input');
        const message = input.value.trim();
        
        if (!message || !this.isActive) return;
        
        // Check rate limits
        if (!this.checkRateLimit()) {
            this.showNotification('⚠️ Rate limit atins. Încearcă mai târziu.', 'warning');
            return;
        }
        
        // Add user message
        this.addMessage(message, 'user');
        input.value = '';
        this.autoResizeTextarea(input);
        this.toggleSendButton();
        this.hideSuggestions();
        
        // Show loading
        this.showLoading(true);
        
        try {
            const response = await this.callGroqAPI(message);
            this.addMessage(response, 'assistant');
            
            // Update usage
            this.updateUsage();
            
        } catch (error) {
            console.error('AI Error:', error);
            this.addMessage(
                '❌ Scuze, am întâmpinat o problemă. Te rog încearcă din nou sau verifică API key-ul.', 
                'assistant', 
                'error'
            );
        } finally {
            this.showLoading(false);
        }
    }
    
    /**
     * Apel către Groq API cu context despre Comet Browser
     */
    async callGroqAPI(userMessage) {
        const model = document.getElementById('model-select').value;
        
        // System prompt cu context despre Comet Quest și Perplexity
        const systemPrompt = `Tu ești asistentul AI pentru Comet Quest, o experiență interactivă care demonstrează puterea Comet Browser de la Perplexity AI.

Context important:
- Comet Browser este browserul revoluționar cu AI integrat de la Perplexity
- Oferă căutări inteligente cu răspunsuri contextuale și surse verificate
- Perplexity AI este lider în tehnologia de căutare cu AI
- Comet Quest este un joc spațial interactiv cu 5 nivele
- Utilizatorii pot obține acces exclusiv la Comet Browser

Răspunde în română, fii prietenos și entuziasmant. Ajută utilizatorii să înțeleagă beneficiile Comet Browser și să se bucure de experiența de gaming.`;
        
        const messages = [
            { role: 'system', content: systemPrompt },
            ...this.conversationHistory.slice(-6), // Ultimele 6 mesaje pentru context
            { role: 'user', content: userMessage }
        ];
        
        const response = await fetch(`${this.baseURL}/chat/completions`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${this.apiKey}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                model: model,
                messages: messages,
                max_tokens: 500,
                temperature: 0.7,
                stream: false
            })
        });
        
        if (!response.ok) {
            throw new Error(`API Error: ${response.status}`);
        }
        
        const data = await response.json();
        const aiResponse = data.choices[0].message.content;
        
        // Save to conversation history
        this.conversationHistory.push(
            { role: 'user', content: userMessage },
            { role: 'assistant', content: aiResponse }
        );
        
        // Keep only last 10 exchanges
        if (this.conversationHistory.length > 20) {
            this.conversationHistory = this.conversationHistory.slice(-20);
        }
        
        return aiResponse;
    }
    
    /**
     * Adaugă mesaj în chat cu animație
     */
    addMessage(content, role, type = 'normal') {
        const messagesContainer = document.getElementById('ai-messages');
        const messageDiv = document.createElement('div');
        messageDiv.className = `ai-message ai-message-${role} ai-message-${type}`;
        
        const timestamp = new Date().toLocaleTimeString('ro-RO', { 
            hour: '2-digit', 
            minute: '2-digit' 
        });
        
        messageDiv.innerHTML = `
            <div class="message-avatar">
                ${role === 'user' ? '👤' : '🤖'}
            </div>
            <div class="message-content">
                <div class="message-text">${this.formatMessage(content)}</div>
                <div class="message-time">${timestamp}</div>
            </div>
        `;
        
        messagesContainer.appendChild(messageDiv);
        
        // Smooth scroll to bottom
        setTimeout(() => {
            messagesContainer.scrollTop = messagesContainer.scrollHeight;
        }, 100);
        
        // Animation
        setTimeout(() => {
            messageDiv.classList.add('ai-message-visible');
        }, 50);
    }
    
    /**
     * Formatează mesajul cu markdown simplu și emojis
     */
    formatMessage(text) {
        return text
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\*(.*?)\*/g, '<em>$1</em>')
            .replace(/`(.*?)`/g, '<code>$1</code>')
            .replace(/\n/g, '<br>')
            .replace(/🚀/g, '<span class="emoji-highlight">🚀</span>')
            .replace(/🤖/g, '<span class="emoji-highlight">🤖</span>')
            .replace(/✨/g, '<span class="emoji-highlight">✨</span>');
    }
    
    /**
     * Toggle send button based on input
     */
    toggleSendButton() {
        const input = document.getElementById('ai-input');
        const sendBtn = document.getElementById('ai-send');
        
        sendBtn.disabled = !input.value.trim() || !this.isActive;
    }
    
    /**
     * Auto-resize textarea
     */
    autoResizeTextarea(textarea) {
        textarea.style.height = 'auto';
        textarea.style.height = Math.min(textarea.scrollHeight, 120) + 'px';
    }
    
    /**
     * Show/hide loading animation
     */
    showLoading(show) {
        const loading = document.getElementById('ai-loading');
        const chat = document.getElementById('ai-chat');
        
        if (show) {
            loading.style.display = 'flex';
            chat.style.opacity = '0.7';
        } else {
            loading.style.display = 'none';
            chat.style.opacity = '1';
        }
    }
    
    /**
     * Hide suggestions after first message
     */
    hideSuggestions() {
        const suggestions = document.getElementById('ai-suggestions');
        if (this.conversationHistory.length >= 2) {
            suggestions.style.display = 'none';
        }
    }
    
    /**
     * Check rate limits
     */
    checkRateLimit() {
        const now = Date.now();
        
        // Reset daily counter
        if (now - this.rateLimitTracker.lastReset > 24 * 60 * 60 * 1000) {
            this.rateLimitTracker.requests = 0;
            this.rateLimitTracker.lastReset = now;
        }
        
        return this.rateLimitTracker.requests < this.rateLimitTracker.dailyLimit;
    }
    
    /**
     * Update usage display
     */
    updateUsage() {
        this.rateLimitTracker.requests++;
        document.getElementById('requests-used').textContent = this.rateLimitTracker.requests;
        
        // Save to localStorage
        localStorage.setItem('groq_usage', JSON.stringify(this.rateLimitTracker));
    }
    
    /**
     * Update status indicator
     */
    updateStatus(status) {
        const statusIndicator = document.getElementById('ai-status');
        const statusText = document.getElementById('ai-status-text');
        
        statusIndicator.className = `ai-status-indicator ai-status-${status}`;
        
        switch(status) {
            case 'active':
                statusText.textContent = 'Online • Groq AI';
                break;
            case 'inactive':
                statusText.textContent = 'Offline • Setup required';
                break;
            case 'error':
                statusText.textContent = 'Error • Check API key';
                break;
        }
    }
    
    /**
     * Show notification
     */
    showNotification(message, type = 'info') {
        if (window.localTracking) {
            window.localTracking.showNotification(message, type);
        }
    }
    
    /**
     * Create welcome message
     */
    createWelcomeMessage() {
        // Va fi populat după activarea AI-ului
    }
    
    /**
     * Load saved settings
     */
    loadSettings() {
        try {
            // Load API key
            const savedKey = localStorage.getItem('groq_api_key');
            if (savedKey) {
                this.apiKey = atob(savedKey);
                this.isActive = true;
                
                // Switch to chat mode
                setTimeout(() => {
                    document.getElementById('ai-setup').style.display = 'none';
                    document.getElementById('ai-chat').style.display = 'block';
                    this.updateStatus('active');
                }, 100);
            }
            
            // Load usage tracking
            const savedUsage = localStorage.getItem('groq_usage');
            if (savedUsage) {
                this.rateLimitTracker = { ...this.rateLimitTracker, ...JSON.parse(savedUsage) };
                this.updateUsage();
            }
            
        } catch (error) {
            console.error('Error loading settings:', error);
        }
    }
    
    /**
     * Save current settings
     */
    saveSettings() {
        const modelSelect = document.getElementById('model-select');
        localStorage.setItem('groq_model', modelSelect.value);
    }
}

// Initialize AI Assistant when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
    window.groqAssistant = new GroqAIAssistant();
    
    // Integration cu game pentru context
    if (window.cometGame) {
        window.cometGame.aiAssistant = window.groqAssistant;
    }
});

// Export pentru integrare
if (typeof module !== 'undefined' && module.exports) {
    module.exports = GroqAIAssistant;
}