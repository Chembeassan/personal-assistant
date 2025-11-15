// AI Integration Module

// AI Integration Module

export class AIIntegration {
    constructor(lifeOS) {
        this.lifeOS = lifeOS;
        this.apiKey = null;
        this.isAIConnected = false;
        this.init();
    }

    async init() {
        await this.checkAIConnection();
        this.setupAIEventListeners();
        this.updateAIConnectionStatus();
    }

    async checkAIConnection() {
        this.apiKey = localStorage.getItem('lifeOS_openai_key');
        if (this.apiKey) {
            this.isAIConnected = await this.testAIConnection();
        }
    }

    async testAIConnection() {
        try {
            const response = await this.makeAIRequest([
                { role: "user", content: "Say 'Connected' if you receive this." }
            ], 10);
            return response && response.includes('Connected');
        } catch (error) {
            return false;
        }
    }

    setupAIEventListeners() {
        document.getElementById('connect-ai')?.addEventListener('click', () => this.setupAIConnection());
        document.getElementById('save-api-key')?.addEventListener('click', () => this.saveAPIKey());
    }

    setupAIConnection() {
        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-content">
                <span class="close" onclick="this.parentElement.parentElement.remove()">&times;</span>
                <h3>Connect AI Assistant</h3>
                <p>Enter your OpenAI API key:</p>
                <input type="password" id="api-key-input" placeholder="sk-..." style="width: 100%; padding: 10px; margin: 10px 0;">
                <div class="form-actions">
                    <button class="btn-secondary" onclick="this.parentElement.parentElement.parentElement.remove()">Cancel</button>
                    <button class="btn-primary" id="save-api-key">Connect</button>
                </div>
                <p class="help-text">
                    Get your API key from <a href="https://platform.openai.com/api-keys" target="_blank">OpenAI Platform</a>
                </p>
            </div>
        `;
        document.body.appendChild(modal);
    }

    async saveAPIKey() {
        const apiKeyInput = document.getElementById('api-key-input');
        const key = apiKeyInput.value.trim();
        
        if (!key || !key.startsWith('sk-')) {
            this.lifeOS.showNotification('Please enter a valid OpenAI API key', 'warning');
            return;
        }

        this.apiKey = key;
        localStorage.setItem('lifeOS_openai_key', key);
        
        const connected = await this.testAIConnection();
        this.isAIConnected = connected;
        this.updateAIConnectionStatus();
        
        if (connected) {
            this.lifeOS.showNotification('AI Assistant connected!', 'success');
            document.querySelector('.modal').remove();
        } else {
            this.lifeOS.showNotification('Failed to connect. Check your API key.', 'error');
        }
    }

    async makeAIRequest(messages, maxTokens = 150) {
        if (!this.isAIConnected || !this.apiKey) {
            throw new Error('AI not connected');
        }

        try {
            const response = await fetch('https://api.openai.com/v1/chat/completions', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.apiKey}`
                },
                body: JSON.stringify({
                    model: 'gpt-3.5-turbo',
                    messages: messages,
                    max_tokens: maxTokens,
                    temperature: 0.7
                })
            });

            if (!response.ok) throw new Error(`API error: ${response.status}`);
            
            const data = await response.json();
            return data.choices[0].message.content.trim();
        } catch (error) {
            if (error.message.includes('401') || error.message.includes('403')) {
                this.isAIConnected = false;
                this.updateAIConnectionStatus();
            }
            throw error;
        }
    }

    updateAIConnectionStatus() {
        const statusElement = document.getElementById('ai-connection-status');
        const connectButton = document.getElementById('connect-ai');
        
        if (statusElement && connectButton) {
            if (this.isAIConnected) {
                statusElement.textContent = '🟢 AI Connected';
                statusElement.className = 'ai-status connected';
                connectButton.textContent = 'Reconnect AI';
            } else {
                statusElement.textContent = '🔴 AI Disconnected';
                statusElement.className = 'ai-status disconnected';
                connectButton.textContent = 'Connect AI';
            }
        }
    }

    async generateAIResponse(message) {
        const context = this.getUserContext();
        
        const systemPrompt = `You are LifeOS, a personal productivity assistant.

Current Context:
${context}

Be concise, helpful, and focus on productivity. Suggest specific actions.`;

        const messages = [
            { role: "system", content: systemPrompt },
            { role: "user", content: message }
        ];

        return await this.makeAIRequest(messages, 200);
    }

    getUserContext() {
        const incompleteTasks = this.lifeOS.focusTasks.filter(task => !task.completed);
        const completedHabits = this.lifeOS.habits.filter(habit => habit.completed);
        const recentEnergy = this.lifeOS.energyLogs[0] || { energy: 3, mood: 'Unknown' };
        
        return `
- Focus Tasks: ${incompleteTasks.length} incomplete
- Habits: ${completedHabits.length}/${this.lifeOS.habits.length} completed
- Recent Energy: ${recentEnergy.energy}/5
- Time: ${new Date().toLocaleTimeString()}
        `.trim();
    }
}

// Initialize AI integration
if (typeof lifeOS !== 'undefined') {
    const aiIntegration = new AIIntegration(lifeOS);
    lifeOS.modules.ai = aiIntegration;
}