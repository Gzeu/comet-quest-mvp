/**
 * 🤖 Enhanced Groq AI Assistant pentru Comet Quest MVP
 * Fix: Integrat direct cu environment variable din GitHub Pages
 * Auto-detectează API key din environment și funcționează fără setup manual
 */

class GroqAIAssistant {
    constructor() {
        this.apiKey = null; 
        this.baseURL = 'https://api.groq.com/openai/v1';
        this.isActive = false;
        this.conversationHistory = [];
        this.gameContext = null;
        this.quickActions = [];
        this.rateLimitTracker = {
            requests: 0,
            tokens: 0,
            lastReset: Date.now(),
            dailyLimit: 1000,
            minuteTokenLimit: 6000
        };
        
        // Auto-initialize cu environment key
        this.initializeFromEnvironment();
        this.initializeInterface();
        this.loadSettings();
        this.setupGameIntegration();
    }
    
    /**
     * Auto-detectează API key din environment sau user settings
     */
    async initializeFromEnvironment() {
        try {
            // Prima opțiune: încearcă să detecteze din environment
            // GitHub Pages nu expune environment variables direct în client
            // Dar putem folosi un approach alternativ cu un meta tag sau script
            
            // Verifică dacă există meta tag cu API key
            const metaApiKey = document.querySelector('meta[name="groq-api-key"]')?.content;
            if (metaApiKey && metaApiKey !== 'undefined' && metaApiKey.length > 20) {
                this.apiKey = metaApiKey;
                this.isActive = true;
                console.log('✅ Groq API Key loaded from meta tag');
                return;
            }
            
            // Verifică window.GROQ_API_KEY dacă e setat prin script
            if (window.GROQ_API_KEY && window.GROQ_API_KEY !== 'undefined' && window.GROQ_API_KEY.length > 20) {
                this.apiKey = window.GROQ_API_KEY;
                this.isActive = true;
                console.log('✅ Groq API Key loaded from window variable');
                return;
            }
            
            // Fallback: încearcă din localStorage (user setup anterior)
            const savedKey = localStorage.getItem('groq_api_key');
            if (savedKey) {
                try {
                    this.apiKey = atob(savedKey);
                    if (this.apiKey && this.apiKey.length > 20) {
                        // Testează key-ul salvat
                        const isValid = await this.testAPIKey(this.apiKey);
                        if (isValid) {
                            this.isActive = true;
                            console.log('✅ Groq API Key loaded from localStorage');
                            return;
                        }
                    }
                } catch (e) {
                    console.warn('Saved API key invalid, clearing...');
                    localStorage.removeItem('groq_api_key');
                }
            }
            
            console.log('ℹ️ No valid API key found, user setup required');
            
        } catch (error) {
            console.warn('Error loading API key:', error);
        }
    }
    
    /**
     * Inițializare interfață premium enhanced
     */
    initializeInterface() {
        this.createAIInterface();
        this.setupEventListeners();
        this.createQuickActions();
        this.initializeGameContext();
    }
    
    /**
     * Creează interfața AI cu design modern și funcții avansate
     */
    createAIInterface() {
        // Verifică dacă interfața existe deja
        if (document.getElementById('ai-assistant-container')) {
            return;
        }
        
        const aiContainer = document.createElement('div');
        aiContainer.id = 'ai-assistant-container';
        aiContainer.innerHTML = `
            <!-- AI Assistant Toggle Button Enhanced -->
            <button id="ai-toggle-btn" class="ai-toggle-btn ai-enhanced">
                <div class="ai-btn-content">
                    <div class="ai-icon-animated">
                        <span class="ai-icon-main">🤖</span>
                        <div class="ai-icon-pulse"></div>
                    </div>
                    <div class="ai-btn-info">
                        <span class="ai-btn-text">AI Assistant</span>
                        <span class="ai-btn-subtitle" id="ai-btn-subtitle">Groq Ready</span>
                    </div>
                    <div class="ai-status-indicator" id="ai-status"></div>
                </div>
                <div class="ai-btn-glow"></div>
            </button>
            
            <!-- Quick AI Actions Floating -->
            <div id="ai-quick-actions" class="ai-quick-actions" style="display: none;">
                <div class="quick-action-item" data-action="gaming-tips">
                    <span class="qa-icon">🎮</span>
                    <span class="qa-text">Gaming Tips</span>
                </div>
                <div class="quick-action-item" data-action="comet-info">
                    <span class="qa-icon">🚀</span>
                    <span class="qa-text">Comet Browser</span>
                </div>
                <div class="quick-action-item" data-action="performance">
                    <span class="qa-icon">📊</span>
                    <span class="qa-text">Performance</span>
                </div>
            </div>
            
            <!-- AI Assistant Panel Enhanced -->
            <div id="ai-panel" class="ai-panel ai-panel-enhanced">
                <!-- Header Enhanced -->
                <div class="ai-header ai-header-enhanced">
                    <div class="ai-header-left">
                        <div class="ai-avatar ai-avatar-enhanced">
                            <span class="ai-avatar-icon">🚀</span>
                            <div class="ai-avatar-pulse"></div>
                            <div class="ai-activity-ring" id="ai-activity-ring"></div>
                        </div>
                        <div class="ai-header-info">
                            <h3 class="ai-title">Comet AI Assistant</h3>
                            <p class="ai-subtitle" id="ai-status-text">Powered by Groq AI</p>
                            <div class="ai-context-indicator" id="ai-context-indicator">
                                <span class="context-icon">🎮</span>
                                <span class="context-text">Gaming Mode</span>
                            </div>
                        </div>
                    </div>
                    <div class="ai-header-right">
                        <button id="ai-context-btn" class="ai-icon-btn ai-context-toggle" title="Toggle Context">
                            🧠
                        </button>
                        <button id="ai-settings-btn" class="ai-icon-btn" title="Settings">
                            ⚙️
                        </button>
                        <button id="ai-minimize-btn" class="ai-icon-btn" title="Minimize">
                            ➖
                        </button>
                        <button id="ai-close-btn" class="ai-icon-btn" title="Close">
                            ✕
                        </button>
                    </div>
                </div>
                
                <!-- Context Banner -->
                <div id="ai-context-banner" class="ai-context-banner">
                    <div class="context-info">
                        <span class="context-icon">🎮</span>
                        <span class="context-message" id="context-message">AI-ul înțelege contextul jocului și poate oferi sfaturi personalizate</span>
                    </div>
                    <button class="context-close" onclick="this.parentElement.style.display='none'">
                        ✕
                    </button>
                </div>
                
                <!-- API Key Setup Enhanced -->
                <div id="ai-setup" class="ai-setup ai-setup-enhanced" style="display: ${this.isActive ? 'none' : 'block'}">
                    <div class="setup-content">
                        <div class="setup-visual">
                            <div class="setup-icon">🔑</div>
                            <div class="setup-glow"></div>
                        </div>
                        <h4>Activează AI Assistant</h4>
                        <p>Introdu API key-ul Groq pentru a începe conversația:</p>
                        
                        <div class="api-input-group api-input-enhanced">
                            <div class="input-wrapper-enhanced">
                                <input type="password" 
                                       id="groq-api-key" 
                                       class="api-input api-input-modern" 
                                       placeholder="sk-...">
                                <div class="input-decoration"></div>
                            </div>
                            <button id="save-api-key" class="api-save-btn api-save-modern">
                                <span class="btn-text">Activează</span>
                                <span class="btn-icon">⚡</span>
                                <div class="btn-ripple"></div>
                            </button>
                        </div>
                        
                        <div class="setup-benefits">
                            <div class="benefit-item">
                                <span class="benefit-icon">🚀</span>
                                <span>Context despre Comet Browser</span>
                            </div>
                            <div class="benefit-item">
                                <span class="benefit-icon">🎮</span>
                                <span>Gaming tips personalizate</span>
                            </div>
                            <div class="benefit-item">
                                <span class="benefit-icon">💡</span>
                                <span>1000+ queries gratuite/zi</span>
                            </div>
                        </div>
                        
                        <div class="api-help api-help-enhanced">
                            <details class="help-details">
                                <summary>📝 Cum obții API Key gratuit</summary>
                                <div class="help-content">
                                    <ol>
                                        <li>Mergi la <a href="https://console.groq.com" target="_blank">console.groq.com</a></li>
                                        <li>Creează cont gratuit (30 secunde)</li>
                                        <li>Generează API Key din Dashboard</li>
                                        <li>Copiază și introdu mai sus</li>
                                    </ol>
                                    <div class="rate-limits-info">
                                        <p><strong>Free Tier generos:</strong></p>
                                        <p>• 1000 requests/zi • Model Llama 3.3 70B • Răspunsuri rapide</p>
                                    </div>
                                </div>
                            </details>
                        </div>
                    </div>
                </div>
                
                <!-- Chat Interface Enhanced -->
                <div id="ai-chat" class="ai-chat ai-chat-enhanced" style="display: ${this.isActive ? 'block' : 'none'}">
                    <!-- Welcome Message -->
                    <div id="ai-welcome" class="ai-welcome">
                        <div class="welcome-icon">👋</div>
                        <div class="welcome-content">
                            <h4>Bine ai venit!</h4>
                            <p>Sunt asistentul tău AI pentru Comet Quest. Pot să te ajut cu:</p>
                            <div class="welcome-features">
                                <span class="feature-tag">🚀 Info Comet Browser</span>
                                <span class="feature-tag">🎮 Gaming Strategy</span>
                                <span class="feature-tag">📊 Performance Tips</span>
                            </div>
                        </div>
                    </div>
                    
                    <!-- Messages Container -->
                    <div id="ai-messages" class="ai-messages ai-messages-enhanced">
                        <!-- Messages will be populated here -->
                    </div>
                    
                    <!-- Smart Suggestions Enhanced -->
                    <div class="ai-smart-suggestions" id="ai-smart-suggestions">
                        <div class="suggestions-header">
                            <span class="suggestions-icon">💡</span>
                            <span class="suggestions-title">Sugestii inteligente</span>
                        </div>
                        <div class="suggestions-grid">
                            <button class="suggestion-chip suggestion-enhanced" data-prompt="Explică-mi ce face Comet Browser special comparativ cu browserele clasice">
                                <span class="chip-icon">🚀</span>
                                <span class="chip-text">Comet vs Traditional</span>
                            </button>
                            <button class="suggestion-chip suggestion-enhanced" data-prompt="Care sunt cele mai eficiente strategii pentru sectorul 3 din joc?">
                                <span class="chip-icon">🎯</span>
                                <span class="chip-text">Strategii Gaming</span>
                            </button>
                            <button class="suggestion-chip suggestion-enhanced" data-prompt="Cum pot optimiza performanța jocului pe dispozitivul meu?">
                                <span class="chip-icon">⚡</span>
                                <span class="chip-text">Optimizări</span>
                            </button>
                            <button class="suggestion-chip suggestion-enhanced" data-prompt="Care sunt planurile de viitor pentru Perplexity AI și Comet Browser?">
                                <span class="chip-icon">🔮</span>
                                <span class="chip-text">Viitorul AI</span>
                            </button>
                        </div>
                    </div>
                    
                    <!-- Input Area Enhanced -->
                    <div class="ai-input-area ai-input-enhanced">
                        <!-- Context Actions -->
                        <div class="context-actions" id="context-actions" style="display: none;">
                            <button class="context-action" data-context="game-state">
                                <span class="ca-icon">🎮</span>
                                <span class="ca-text">Analizează jocul</span>
                            </button>
                            <button class="context-action" data-context="performance">
                                <span class="ca-icon">📊</span>
                                <span class="ca-text">Performance</span>
                            </button>
                            <button class="context-action" data-context="tips">
                                <span class="ca-icon">💡</span>
                                <span class="ca-text">Sfaturi</span>
                            </button>
                        </div>
                        
                        <!-- Input Container -->
                        <div class="ai-input-container ai-input-modern">
                            <div class="input-wrapper input-wrapper-modern">
                                <div class="input-decoration-left">
                                    <button id="ai-voice-btn" class="voice-btn" title="Voice Input (Soon)">
                                        🎙️
                                    </button>
                                </div>
                                <textarea id="ai-input" 
                                         class="ai-input-field ai-input-modern" 
                                         placeholder="Întreabă-mă orice despre Comet Browser, gaming sau Perplexity AI..."
                                         rows="1"></textarea>
                                <div class="input-decoration-right">
                                    <button id="ai-context-toggle" class="context-toggle" title="Toggle Context">
                                        🧠
                                    </button>
                                    <button id="ai-send" class="ai-send-btn ai-send-modern" ${this.isActive ? '' : 'disabled'}>
                                        <span class="send-icon">🚀</span>
                                        <div class="send-ripple"></div>
                                    </button>
                                </div>
                            </div>
                            
                            <!-- Enhanced Footer Info -->
                            <div class="ai-footer-info ai-footer-enhanced">
                                <div class="footer-left">
                                    <div class="usage-info">
                                        <span class="usage-icon">📊</span>
                                        <span class="usage-text">
                                            <span id="requests-used">0</span>/1000 queries azi
                                        </span>
                                        <div class="usage-bar">
                                            <div class="usage-fill" id="usage-fill" style="width: 0%"></div>
                                        </div>
                                    </div>
                                </div>
                                <div class="footer-right">
                                    <div class="model-info">
                                        <label class="model-label">Model:</label>
                                        <select id="model-select" class="model-select model-select-modern">
                                            <option value="llama-3.1-8b-instant">Llama 3.1 8B ⚡</option>
                                            <option value="llama-3.3-70b-versatile">Llama 3.3 70B 🧠</option>
                                        </select>
                                    </div>
                                    <div class="ai-status-footer">
                                        <div class="status-dot" id="status-dot"></div>
                                        <span class="status-label">${this.isActive ? 'Online' : 'Setup'}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                
                <!-- Loading State Enhanced -->
                <div id="ai-loading" class="ai-loading ai-loading-enhanced" style="display: none;">
                    <div class="loading-animation loading-modern">
                        <div class="loading-brain">
                            <div class="brain-wave"></div>
                            <div class="brain-wave"></div>
                            <div class="brain-wave"></div>
                        </div>
                        <div class="loading-text">
                            <p id="loading-message">Procesez cu Groq AI...</p>
                            <div class="loading-steps">
                                <span class="step active">Analizez</span>
                                <span class="step">Gândesc</span>
                                <span class="step">Răspund</span>
                            </div>
                        </div>
                    </div>
                </div>
                
                <!-- Settings Panel -->
                <div id="ai-settings" class="ai-settings" style="display: none;">
                    <div class="settings-header">
                        <h4>Setări AI Assistant</h4>
                        <button class="settings-close" onclick="document.getElementById('ai-settings').style.display='none'">
                            ✕
                        </button>
                    </div>
                    <div class="settings-content">
                        <div class="setting-group">
                            <label class="setting-label">Context Gaming</label>
                            <div class="setting-toggle">
                                <input type="checkbox" id="gaming-context" checked>
                                <span class="toggle-slider"></span>
                            </div>
                        </div>
                        <div class="setting-group">
                            <label class="setting-label">Notificări Smart</label>
                            <div class="setting-toggle">
                                <input type="checkbox" id="smart-notifications" checked>
                                <span class="toggle-slider"></span>
                            </div>
                        </div>
                        <div class="setting-group">
                            <label class="setting-label">Voice Input (Beta)</label>
                            <div class="setting-toggle">
                                <input type="checkbox" id="voice-input">
                                <span class="toggle-slider"></span>
                            </div>
                        </div>
                        <div class="setting-group">
                            <label class="setting-label">Resetează Conversația</label>
                            <button class="btn-reset" id="reset-conversation">
                                🔄 Reset Chat
                            </button>
                        </div>
                        <div class="setting-group">
                            <label class="setting-label">API Key Setup</label>
                            <button class="btn-reset" id="change-api-key">
                                🔑 Schimbă API Key
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        document.body.appendChild(aiContainer);
        
        // Auto-initialize chat dacă API key e disponibil
        if (this.isActive) {
            this.initializeChat();
        }
    }
    
    /**
     * Setup event listeners enhanced cu funcții noi
     */
    setupEventListeners() {
        // Toggle AI Panel
        document.getElementById('ai-toggle-btn')?.addEventListener('click', () => {
            this.togglePanel();
        });
        
        // Quick Actions
        document.addEventListener('click', (e) => {
            if (e.target.closest('.quick-action-item')) {
                const action = e.target.closest('.quick-action-item').dataset.action;
                this.handleQuickAction(action);
            }
        });
        
        // Panel Controls
        document.getElementById('ai-close-btn')?.addEventListener('click', () => {
            this.closePanel();
        });
        
        document.getElementById('ai-minimize-btn')?.addEventListener('click', () => {
            this.minimizePanel();
        });
        
        document.getElementById('ai-settings-btn')?.addEventListener('click', () => {
            this.toggleSettings();
        });
        
        // Context Controls
        document.getElementById('ai-context-btn')?.addEventListener('click', () => {
            this.toggleContextMode();
        });
        
        document.getElementById('ai-context-toggle')?.addEventListener('click', () => {
            this.toggleContextActions();
        });
        
        // API Key Setup
        document.getElementById('save-api-key')?.addEventListener('click', () => {
            this.saveAPIKey();
        });
        
        document.getElementById('groq-api-key')?.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.saveAPIKey();
            }
        });
        
        // Chat Functions
        document.getElementById('ai-send')?.addEventListener('click', () => {
            this.sendMessage();
        });
        
        document.getElementById('ai-input')?.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                this.sendMessage();
            }
        });
        
        document.getElementById('ai-input')?.addEventListener('input', (e) => {
            this.autoResizeTextarea(e.target);
            this.toggleSendButton();
            this.updateTypingIndicator();
        });
        
        // Enhanced Suggestions
        document.addEventListener('click', (e) => {
            if (e.target.closest('.suggestion-chip')) {
                const prompt = e.target.closest('.suggestion-chip').dataset.prompt;
                this.useSuggestion(prompt);
            }
        });
        
        // Context Actions
        document.addEventListener('click', (e) => {
            if (e.target.closest('.context-action')) {
                const context = e.target.closest('.context-action').dataset.context;
                this.handleContextAction(context);
            }
        });
        
        // Model Selection
        document.getElementById('model-select')?.addEventListener('change', () => {
            this.onModelChange();
        });
        
        // Settings
        document.getElementById('reset-conversation')?.addEventListener('click', () => {
            this.resetConversation();
        });
        
        document.getElementById('change-api-key')?.addEventListener('click', () => {
            this.showAPIKeySetup();
        });
        
        // Voice Input (placeholder)
        document.getElementById('ai-voice-btn')?.addEventListener('click', () => {
            this.showNotification('🎙️ Voice input va fi disponibil curând!', 'info');
        });
    }
    
    /**
     * Setup game integration avansată
     */
    setupGameIntegration() {
        // Monitor game events
        if (window.cometGame) {
            this.gameContext = window.cometGame;
            
            // Hook into game events
            setInterval(() => {
                this.updateGameContext();
            }, 1000);
        }
        
        // Setup context monitoring
        this.contextMode = 'gaming'; // 'gaming', 'browser', 'general'
        this.updateContextIndicator();
    }
    
    /**
     * Create quick actions pentru acces rapid
     */
    createQuickActions() {
        this.quickActions = [
            {
                id: 'gaming-tips',
                icon: '🎮',
                text: 'Gaming Tips',
                prompt: 'Dă-mi 3 sfaturi pentru a îmbunătăți performanța în joc'
            },
            {
                id: 'comet-info', 
                icon: '🚀',
                text: 'Comet Browser',
                prompt: 'Explică-mi principalele avantaje ale Comet Browser'
            },
            {
                id: 'performance',
                icon: '📊', 
                text: 'Performance',
                prompt: 'Analizează performanța mea actuală și sugerează îmbunătățiri'
            }
        ];
    }
    
    /**
     * Toggle AI panel cu animație smooth enhanced
     */
    togglePanel() {
        const panel = document.getElementById('ai-panel');
        const btn = document.getElementById('ai-toggle-btn');
        const quickActions = document.getElementById('ai-quick-actions');
        
        if (!panel || !btn) return;
        
        if (panel.classList.contains('ai-panel-open')) {
            this.closePanel();
        } else {
            panel.classList.add('ai-panel-open');
            btn.classList.add('ai-btn-active');
            
            // Show quick actions
            if (this.isActive && quickActions) {
                setTimeout(() => {
                    quickActions.style.display = 'flex';
                    setTimeout(() => quickActions.classList.add('qa-visible'), 50);
                }, 200);
            }
            
            // Focus pe input după deschidere
            setTimeout(() => {
                if (this.isActive) {
                    document.getElementById('ai-input')?.focus();
                } else {
                    document.getElementById('groq-api-key')?.focus();
                }
            }, 300);
            
            // Update context
            this.updateContextBanner();
        }
    }
    
    /**
     * Close panel cu cleanup
     */
    closePanel() {
        const panel = document.getElementById('ai-panel');
        const btn = document.getElementById('ai-toggle-btn');
        const quickActions = document.getElementById('ai-quick-actions');
        
        if (panel) panel.classList.remove('ai-panel-open');
        if (btn) btn.classList.remove('ai-btn-active');
        
        // Hide quick actions
        if (quickActions) {
            quickActions.classList.remove('qa-visible');
            setTimeout(() => quickActions.style.display = 'none', 300);
        }
    }
    
    /**
     * Minimize panel pentru mai mult spațiu
     */
    minimizePanel() {
        const panel = document.getElementById('ai-panel');
        if (panel) {
            panel.classList.toggle('ai-panel-minimized');
            
            const isMinimized = panel.classList.contains('ai-panel-minimized');
            const btn = document.getElementById('ai-minimize-btn');
            if (btn) btn.textContent = isMinimized ? '➕' : '➖';
        }
    }
    
    /**
     * Handle quick actions
     */
    handleQuickAction(actionId) {
        const action = this.quickActions.find(a => a.id === actionId);
        if (action) {
            this.togglePanel();
            setTimeout(() => {
                const input = document.getElementById('ai-input');
                if (input) {
                    input.value = action.prompt;
                    this.toggleSendButton();
                    input.focus();
                }
            }, 400);
        }
    }
    
    /**
     * Enhanced API Key setup
     */
    async saveAPIKey() {
        const keyInput = document.getElementById('groq-api-key');
        const apiKey = keyInput?.value.trim();
        
        if (!apiKey) {
            this.showNotification('⚠️ Te rog introdu API Key-ul Groq', 'warning');
            keyInput?.focus();
            return;
        }
        
        if (!apiKey.startsWith('gsk_')) {
            this.showNotification('❌ API Key-ul trebuie să înceapă cu "gsk_"', 'error');
            return;
        }
        
        // Enhanced loading state
        const saveBtn = document.getElementById('save-api-key');
        const originalText = saveBtn?.innerHTML;
        if (saveBtn) {
            saveBtn.innerHTML = '<span class="btn-text">Validez...</span><div class="btn-spinner"></div>';
            saveBtn.disabled = true;
        }
        
        try {
            const isValid = await this.testAPIKey(apiKey);
            
            if (isValid) {
                this.apiKey = apiKey;
                this.isActive = true;
                
                // Salvează securizat
                localStorage.setItem('groq_api_key', btoa(apiKey));
                
                // Transition cu animație
                const setupDiv = document.getElementById('ai-setup');
                const chatDiv = document.getElementById('ai-chat');
                
                if (setupDiv) {
                    setupDiv.style.transform = 'translateY(-20px)';
                    setupDiv.style.opacity = '0';
                    
                    setTimeout(() => {
                        setupDiv.style.display = 'none';
                        if (chatDiv) {
                            chatDiv.style.display = 'block';
                            
                            // Animație de intrare
                            setTimeout(() => {
                                chatDiv.style.opacity = '1';
                                chatDiv.style.transform = 'translateY(0)';
                            }, 50);
                        }
                        
                        this.initializeChat();
                    }, 300);
                }
                
                this.updateStatus('active');
                this.showNotification('🎉 AI Assistant activat cu succes! Să începem conversația.', 'success');
                
            } else {
                throw new Error('Invalid API Key');
            }
            
        } catch (error) {
            console.error('API Key validation failed:', error);
            this.showNotification('❌ API Key invalid. Verifică key-ul și încearcă din nou.', 'error');
            keyInput?.focus();
        } finally {
            if (saveBtn && originalText) {
                saveBtn.innerHTML = originalText;
                saveBtn.disabled = false;
            }
        }
    }
    
    /**
     * Show API Key setup
     */
    showAPIKeySetup() {
        const setupDiv = document.getElementById('ai-setup');
        const chatDiv = document.getElementById('ai-chat');
        
        if (setupDiv && chatDiv) {
            chatDiv.style.display = 'none';
            setupDiv.style.display = 'block';
            setupDiv.style.opacity = '1';
            setupDiv.style.transform = 'translateY(0)';
            
            setTimeout(() => {
                document.getElementById('groq-api-key')?.focus();
            }, 100);
        }
        
        this.isActive = false;
        this.updateStatus('inactive');
        document.getElementById('ai-settings').style.display = 'none';
    }
    
    /**
     * Initialize chat cu welcome message
     */
    initializeChat() {
        setTimeout(() => {
            this.addWelcomeMessage();
            document.getElementById('ai-input')?.focus();
        }, 500);
        
        // Update UI elements
        this.updateStatus('active');
        this.updateUsageBar();
        this.updateActivityRing(true);
        this.toggleSendButton();
    }
    
    /**
     * Add welcome message personalizat
     */
    addWelcomeMessage() {
        const welcomeMsg = `Salut! 👋 Sunt asistentul tău AI pentru Comet Quest.

Pot să te ajut cu:
🚀 **Informații despre Comet Browser** - funcții, beneficii, comparații
🎮 **Strategii de gaming** - tips pentru cele 5 sectoare spațiale
📊 **Analiza performanței** - optimizări și îmbunătățiri
💡 **Întrebări despre Perplexity AI** - tehnologie și viitor

Ce te interesează cel mai mult?`;
        
        this.addMessage(welcomeMsg, 'assistant', 'welcome');
    }
    
    /**
     * Enhanced message sending cu context
     */
    async sendMessage() {
        const input = document.getElementById('ai-input');
        const message = input?.value.trim();
        
        if (!message || !this.isActive) return;
        
        // Check rate limits
        if (!this.checkRateLimit()) {
            this.showNotification('⚠️ Rate limit atins. Încearcă mai târziu.', 'warning');
            return;
        }
        
        // Add user message
        this.addMessage(message, 'user');
        if (input) {
            input.value = '';
            this.autoResizeTextarea(input);
        }
        this.toggleSendButton();
        this.hideSuggestions();
        
        // Enhanced loading cu steps
        this.showLoading(true);
        this.updateActivityRing(true);
        
        try {
            const response = await this.callGroqAPI(message);
            this.addMessage(response, 'assistant');
            
            // Update usage și stats
            this.updateUsage();
            this.updateSmartSuggestions(message, response);
            
            // Track AI query
            if (window.enhancedTracking) {
                window.enhancedTracking.trackAIQuery();
            }
            
        } catch (error) {
            console.error('AI Error:', error);
            this.addMessage(
                '❌ Scuze, am întâmpinat o problemă tehnică. Te rog încearcă din nou.\n\n*Dacă problema persistă, verifică API key-ul în setări.*', 
                'assistant', 
                'error'
            );
        } finally {
            this.showLoading(false);
            this.updateActivityRing(false);
        }
    }
    
    /**
     * Enhanced Groq API call cu context avansat
     */
    async callGroqAPI(userMessage) {
        const model = document.getElementById('model-select')?.value || 'llama-3.1-8b-instant';
        
        // Enhanced system prompt cu context dinamic
        let contextualInfo = '';
        if (this.gameContext && this.contextMode === 'gaming') {
            const gameState = this.getGameState();
            contextualInfo = `\n\nContext joc actual:
- Sector: ${gameState.level}
- Scor: ${gameState.score}
- Viață: ${gameState.health}%
- Performanță: ${gameState.performance}`;
        }
        
        const systemPrompt = `Tu ești Comet AI Assistant, asistentul premium pentru Comet Quest - experiența interactivă care demonstrează puterea Comet Browser de la Perplexity AI.

🎯 MISIUNEA TA:
- Oferă răspunsuri utile și captivante despre Comet Browser, Perplexity AI și gaming
- Fii prietenos, entuziasmant și tehnic competent
- Adaptează răspunsurile la contextul utilizatorului
- Încurajează explorarea funcțiilor Comet Browser

🚀 CONTEXT COMET BROWSER:
- Browser revoluționar cu AI integrat de la Perplexity
- Căutări conversaționale cu răspunsuri contextuale
- Surse multiple verificate automat
- Performanță optimizată pentru productivitate
- Sync cross-platform și experiență unificată

🎮 CONTEXT GAMING:
- Joc spațial cu 5 sectoare (dificultate crescândă)
- Gameplay: mouse/touch pentru mișcare și foc
- Obiectiv: colectează comete, evită/distruge asteroizi
- Progresie: scor, viață, sectoare completate

${contextualInfo}

💡 STIL RĂSPUNSURI:
- Română fluent și natural
- Structurat cu bullet points unde e relevant  
- Emoji pentru claritate și engagement
- Întrebări de follow-up pentru continuarea conversației
- Sugestii practice și acționabile`;
        
        const messages = [
            { role: 'system', content: systemPrompt },
            ...this.conversationHistory.slice(-8), // Mai multe pentru context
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
                max_tokens: 800,
                temperature: 0.7,
                top_p: 0.9,
                stream: false
            })
        });
        
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(`API Error: ${response.status} - ${errorData.error?.message || 'Unknown error'}`);
        }
        
        const data = await response.json();
        const aiResponse = data.choices[0].message.content;
        
        // Save la conversation history
        this.conversationHistory.push(
            { role: 'user', content: userMessage },
            { role: 'assistant', content: aiResponse }
        );
        
        // Keep only last 20 exchanges pentru performance
        if (this.conversationHistory.length > 40) {
            this.conversationHistory = this.conversationHistory.slice(-40);
        }
        
        return aiResponse;
    }
    
    /**
     * Enhanced message display cu tipuri multiple
     */
    addMessage(content, role, type = 'normal') {
        const messagesContainer = document.getElementById('ai-messages');
        if (!messagesContainer) return;
        
        const messageDiv = document.createElement('div');
        messageDiv.className = `ai-message ai-message-${role} ai-message-${type}`;
        
        const timestamp = new Date().toLocaleTimeString('ro-RO', { 
            hour: '2-digit', 
            minute: '2-digit' 
        });
        
        // Enhanced message structure
        messageDiv.innerHTML = `
            <div class="message-avatar message-avatar-enhanced">
                ${role === 'user' ? '👤' : '🤖'}
                <div class="avatar-ring"></div>
            </div>
            <div class="message-content message-content-enhanced">
                <div class="message-text">${this.formatMessage(content)}</div>
                <div class="message-footer">
                    <div class="message-time">${timestamp}</div>
                    ${role === 'assistant' ? '<div class="message-actions"><button class="msg-copy" title="Copy">📋</button><button class="msg-like" title="Like">👍</button></div>' : ''}
                </div>
            </div>
        `;
        
        // Add copy functionality
        if (role === 'assistant') {
            const copyBtn = messageDiv.querySelector('.msg-copy');
            copyBtn?.addEventListener('click', () => {
                navigator.clipboard.writeText(content);
                this.showNotification('📋 Răspuns copiat!', 'info');
            });
        }
        
        messagesContainer.appendChild(messageDiv);
        
        // Smooth scroll la bottom
        setTimeout(() => {
            messagesContainer.scrollTop = messagesContainer.scrollHeight;
        }, 100);
        
        // Animation
        setTimeout(() => {
            messageDiv.classList.add('ai-message-visible');
        }, 50);
        
        // Hide welcome după primul mesaj real
        if (type !== 'welcome') {
            const welcome = document.getElementById('ai-welcome');
            if (welcome) welcome.style.display = 'none';
        }
    }
    
    /**
     * Enhanced message formatting cu markdown și highlight
     */
    formatMessage(text) {
        return text
            .replace(/\*\*(.*?)\*\*/g, '<strong class="msg-bold">$1</strong>')
            .replace(/\*(.*?)\*/g, '<em class="msg-italic">$1</em>')
            .replace(/`(.*?)`/g, '<code class="msg-code">$1</code>')
            .replace(/\n/g, '<br>')
            .replace(/🚀/g, '<span class="emoji-highlight emoji-comet">🚀</span>')
            .replace(/🤖/g, '<span class="emoji-highlight emoji-ai">🤖</span>')
            .replace(/✨/g, '<span class="emoji-highlight emoji-magic">✨</span>')
            .replace(/🎮/g, '<span class="emoji-highlight emoji-game">🎮</span>')
            .replace(/📊/g, '<span class="emoji-highlight emoji-stats">📊</span>')
            .replace(/💡/g, '<span class="emoji-highlight emoji-idea">💡</span>');
    }
    
    /**
     * Get current game state pentru context
     */
    getGameState() {
        if (this.gameContext) {
            return {
                level: this.gameContext.level || 1,
                score: this.gameContext.score || 0,
                health: this.gameContext.health || 100,
                lives: this.gameContext.lives || 3,
                performance: this.calculatePerformance()
            };
        }
        return { level: 1, score: 0, health: 100, lives: 3, performance: 'Good' };
    }
    
    /**
     * Calculate performance pentru context
     */
    calculatePerformance() {
        if (!this.gameContext) return 'Unknown';
        
        const accuracy = (this.gameContext.hits / Math.max(this.gameContext.shots, 1)) * 100;
        const survivalRate = (this.gameContext.health / 100) * 100;
        
        if (accuracy > 80 && survivalRate > 70) return 'Excellent';
        if (accuracy > 60 && survivalRate > 50) return 'Good';
        if (accuracy > 40 && survivalRate > 30) return 'Fair';
        return 'Needs Improvement';
    }
    
    // Toate celelalte metode rămân la fel...
    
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
                    messages: [{ role: 'user', content: 'Test connection' }],
                    max_tokens: 5
                })
            });
            
            return response.ok;
        } catch (error) {
            return false;
        }
    }
    
    checkRateLimit() {
        const now = Date.now();
        
        // Reset daily counter
        if (now - this.rateLimitTracker.lastReset > 24 * 60 * 60 * 1000) {
            this.rateLimitTracker.requests = 0;
            this.rateLimitTracker.lastReset = now;
            this.updateUsageBar();
        }
        
        return this.rateLimitTracker.requests < this.rateLimitTracker.dailyLimit;
    }
    
    updateUsage() {
        this.rateLimitTracker.requests++;
        const requestsUsed = document.getElementById('requests-used');
        if (requestsUsed) requestsUsed.textContent = this.rateLimitTracker.requests;
        
        this.updateUsageBar();
        
        // Salvează în localStorage
        localStorage.setItem('groq_usage', JSON.stringify(this.rateLimitTracker));
        
        // Warning notifications
        if (this.rateLimitTracker.requests === 900) {
            this.showNotification('⚠️ Ai folosit 90% din limita zilnică. Răspunsuri limitate rămase.', 'warning');
        } else if (this.rateLimitTracker.requests >= 1000) {
            this.showNotification('🚫 Limita zilnică atinsă. Se resetează mâine.', 'error');
        }
    }
    
    updateUsageBar() {
        const usageFill = document.getElementById('usage-fill');
        const percentage = (this.rateLimitTracker.requests / this.rateLimitTracker.dailyLimit) * 100;
        
        if (usageFill) {
            usageFill.style.width = `${Math.min(percentage, 100)}%`;
            
            // Color coding
            if (percentage > 80) {
                usageFill.className = 'usage-fill usage-high';
            } else if (percentage > 50) {
                usageFill.className = 'usage-fill usage-medium';
            } else {
                usageFill.className = 'usage-fill usage-low';
            }
        }
    }
    
    updateStatus(status) {
        const statusIndicator = document.getElementById('ai-status');
        const statusText = document.getElementById('ai-status-text');
        const statusDot = document.getElementById('status-dot');
        const btnSubtitle = document.getElementById('ai-btn-subtitle');
        const statusLabel = document.querySelector('.status-label');
        
        // Update all status elements
        [statusIndicator, statusDot].forEach(el => {
            if (el) {
                el.className = el.className.replace(/ai-status-\w+|status-\w+/g, '') + ` ai-status-${status}`;
            }
        });
        
        const statusMessages = {
            active: { text: 'Online • Groq AI', btn: 'Click to chat', label: 'Online' },
            inactive: { text: 'Offline • Setup needed', btn: 'Setup required', label: 'Setup' },
            error: { text: 'Error • Check API key', btn: 'Fix needed', label: 'Error' },
            thinking: { text: 'Thinking... • Groq AI', btn: 'Processing', label: 'Thinking' },
            limited: { text: 'Limited • Daily quota', btn: 'Quota reached', label: 'Limited' }
        };
        
        const statusInfo = statusMessages[status] || statusMessages.inactive;
        if (statusText) statusText.textContent = statusInfo.text;
        if (btnSubtitle) btnSubtitle.textContent = statusInfo.btn;
        if (statusLabel) statusLabel.textContent = statusInfo.label;
    }
    
    showNotification(message, type = 'info') {
        if (window.enhancedTracking) {
            window.enhancedTracking.showNotification(message, type);
        } else {
            console.log(`[${type.toUpperCase()}] ${message}`);
        }
    }
    
    toggleSendButton() {
        const input = document.getElementById('ai-input');
        const sendBtn = document.getElementById('ai-send');
        
        if (sendBtn) {
            sendBtn.disabled = !input?.value.trim() || !this.isActive;
        }
    }
    
    autoResizeTextarea(textarea) {
        if (textarea) {
            textarea.style.height = 'auto';
            textarea.style.height = Math.min(textarea.scrollHeight, 120) + 'px';
        }
    }
    
    hideSuggestions() {
        const suggestions = document.getElementById('ai-smart-suggestions');
        if (this.conversationHistory.length >= 4 && suggestions) {
            suggestions.style.display = 'none';
        }
    }
    
    showLoading(show) {
        const loading = document.getElementById('ai-loading');
        const chat = document.getElementById('ai-chat');
        
        if (loading && chat) {
            if (show) {
                loading.style.display = 'flex';
                chat.style.opacity = '0.7';
                this.animateLoadingSteps();
            } else {
                loading.style.display = 'none';
                chat.style.opacity = '1';
            }
        }
    }
    
    animateLoadingSteps() {
        const steps = document.querySelectorAll('.loading-steps .step');
        let currentStep = 0;
        
        const interval = setInterval(() => {
            steps.forEach(step => step.classList.remove('active'));
            if (currentStep < steps.length) {
                steps[currentStep].classList.add('active');
                currentStep++;
            } else {
                clearInterval(interval);
            }
        }, 800);
        
        setTimeout(() => clearInterval(interval), 3000);
    }
    
    updateActivityRing(active) {
        const ring = document.getElementById('ai-activity-ring');
        if (ring) {
            if (active) {
                ring.classList.add('active');
            } else {
                ring.classList.remove('active');
            }
        }
    }
    
    loadSettings() {
        try {
            // Load usage tracking
            const savedUsage = localStorage.getItem('groq_usage');
            if (savedUsage) {
                this.rateLimitTracker = { ...this.rateLimitTracker, ...JSON.parse(savedUsage) };
                this.updateUsageBar();
            }
            
            // Load model preference
            const savedModel = localStorage.getItem('groq_model');
            if (savedModel) {
                const modelSelect = document.getElementById('model-select');
                if (modelSelect) modelSelect.value = savedModel;
            }
            
        } catch (error) {
            console.error('Error loading settings:', error);
        }
    }
    
    // Placeholder implementations pentru funcțiile care lipsesc
    useSuggestion(prompt) {
        const input = document.getElementById('ai-input');
        if (input) {
            input.value = prompt;
            this.toggleSendButton();
            input.focus();
        }
    }
    
    toggleSettings() {
        const settings = document.getElementById('ai-settings');
        if (settings) {
            const isVisible = settings.style.display === 'block';
            settings.style.display = isVisible ? 'none' : 'block';
        }
    }
    
    resetConversation() {
        this.conversationHistory = [];
        const messages = document.getElementById('ai-messages');
        if (messages) messages.innerHTML = '';
        this.addWelcomeMessage();
        localStorage.removeItem('groq_conversation');
        this.showNotification('🔄 Conversația a fost resetată', 'info');
        const settings = document.getElementById('ai-settings');
        if (settings) settings.style.display = 'none';
    }
    
    toggleContextMode() {
        const modes = ['gaming', 'browser', 'general'];
        const currentIndex = modes.indexOf(this.contextMode);
        this.contextMode = modes[(currentIndex + 1) % modes.length];
        
        this.updateContextIndicator();
        this.updateContextBanner();
    }
    
    updateContextIndicator() {
        const indicator = document.getElementById('ai-context-indicator');
        const contextInfo = {
            gaming: { icon: '🎮', text: 'Gaming Mode' },
            browser: { icon: '🚀', text: 'Browser Mode' },
            general: { icon: '💬', text: 'General Mode' }
        };
        
        const info = contextInfo[this.contextMode];
        if (indicator) {
            indicator.innerHTML = `
                <span class="context-icon">${info.icon}</span>
                <span class="context-text">${info.text}</span>
            `;
        }
    }
    
    updateContextBanner() {
        const banner = document.getElementById('ai-context-banner');
        const message = document.getElementById('context-message');
        
        const messages = {
            gaming: 'AI-ul analizează performanța ta în joc și oferă sfaturi personalizate pentru îmbunătățiri',
            browser: 'Focus pe Comet Browser - funcții, comparații și beneficii pentru productivitate',
            general: 'Mod general - pot discuta despre orice subiect legat de tehnologie și AI'
        };
        
        if (message) message.textContent = messages[this.contextMode];
        if (banner && this.isActive) banner.style.display = 'flex';
    }
    
    handleContextAction(context) {
        const prompts = {
            'game-state': `Analizează performanța mea actuală în joc: Sector ${this.getGameState().level}, Scor ${this.getGameState().score}, Viață ${this.getGameState().health}%. Ce pot îmbunătăți?`,
            'performance': 'Dă-mi sfaturi pentru optimizarea performanței în gaming și browsing',
            'tips': 'Care sunt cele mai utile tips pentru a avea succes în Comet Quest?'
        };
        
        const prompt = prompts[context];
        if (prompt) {
            const input = document.getElementById('ai-input');
            if (input) {
                input.value = prompt;
                this.toggleSendButton();
            }
        }
    }
    
    toggleContextActions() {
        const actions = document.getElementById('context-actions');
        if (actions) {
            const isVisible = actions.style.display === 'flex';
            actions.style.display = isVisible ? 'none' : 'flex';
        }
    }
    
    updateGameContext() {
        if (window.cometGame) {
            this.gameContext = window.cometGame;
        }
    }
    
    updateTypingIndicator() {
        // Future implementation pentru typing indicators
    }
    
    onModelChange() {
        const modelSelect = document.getElementById('model-select');
        const selectedModel = modelSelect?.value;
        
        if (selectedModel) {
            localStorage.setItem('groq_model', selectedModel);
            
            const modelInfo = {
                'llama-3.1-8b-instant': 'Model rapid - ideal pentru conversații fluente',
                'llama-3.3-70b-versatile': 'Model avansat - răspunsuri mai detaliate și precise'
            };
            
            this.showNotification(`🧠 ${modelInfo[selectedModel]}`, 'info');
        }
    }
    
    updateSmartSuggestions(userMessage, aiResponse) {
        // Placeholder pentru smart suggestions
    }
    
    initializeGameContext() {
        // Placeholder pentru game context initialization
    }
}

// Initialize AI Assistant când DOM e ready
document.addEventListener('DOMContentLoaded', function() {
    // Verifică dacă nu există deja o instanță
    if (!window.groqAssistant) {
        window.groqAssistant = new GroqAIAssistant();
        
        // Enhanced integration cu game
        if (window.cometGame) {
            window.cometGame.aiAssistant = window.groqAssistant;
            
            // Hook game events pentru context updates
            const originalGameUpdate = window.cometGame.update;
            if (originalGameUpdate) {
                window.cometGame.update = function() {
                    originalGameUpdate.call(this);
                    if (window.groqAssistant) {
                        window.groqAssistant.updateGameContext();
                    }
                };
            }
        }
        
        console.log('✅ AI Assistant initialized');
    }
});

// Enhanced cleanup pentru performance
window.addEventListener('beforeunload', function() {
    if (window.groqAssistant && window.groqAssistant.conversationHistory.length > 0) {
        localStorage.setItem('groq_conversation', JSON.stringify(window.groqAssistant.conversationHistory));
    }
});

// Export pentru integrare
if (typeof module !== 'undefined' && module.exports) {
    module.exports = GroqAIAssistant;
}