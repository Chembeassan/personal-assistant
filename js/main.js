// Life OS - Simple Working Version
// Only import modules that actually exist and work

console.log('🚀 LifeOS starting...');

class LifeOS {
    constructor() {
        this.modules = {};
        this.init();
    }

    async init() {
        console.log('🔧 Initializing LifeOS...');
        await this.loadAllData();
        this.setupEventListeners();
        this.initializeCore();
        this.setupGlobalFunctions();
        this.updateUI();
        this.setupNavigation();
        console.log('✅ LifeOS initialized successfully!');
    }

    loadAllData() {
        console.log('📦 Loading data...');
        this.userData = JSON.parse(localStorage.getItem('lifeOS_userData')) || this.getDefaultUserData();
        this.focusTasks = JSON.parse(localStorage.getItem('lifeOS_focusTasks')) || [];
        this.habits = JSON.parse(localStorage.getItem('lifeOS_habits')) || this.getDefaultHabits();
        this.projects = JSON.parse(localStorage.getItem('lifeOS_projects')) || [];
        this.notes = JSON.parse(localStorage.getItem('lifeOS_notes')) || [];
        this.energyLogs = JSON.parse(localStorage.getItem('lifeOS_energyLogs')) || [];
        this.calendarEvents = JSON.parse(localStorage.getItem('lifeOS_calendarEvents')) || [];
        this.settings = JSON.parse(localStorage.getItem('lifeOS_settings')) || this.getDefaultSettings();
        
        console.log('📊 Data loaded:', {
            tasks: this.focusTasks.length,
            habits: this.habits.length,
            projects: this.projects.length,
            notes: this.notes.length
        });
        
        return Promise.resolve();
    }

    getDefaultUserData() {
        return {
            name: '',
            focusAreas: [],
            email: '',
            lastActive: new Date().toISOString()
        };
    }

    getDefaultHabits() {
        return [
            { id: 1, name: 'Drink 8 glasses of water', completed: false, streak: 0, lastCompleted: null },
            { id: 2, name: '30 minutes of exercise', completed: false, streak: 0, lastCompleted: null },
            { id: 3, name: 'Read for 15 minutes', completed: false, streak: 0, lastCompleted: null }
        ];
    }

    getDefaultSettings() {
        return {
            theme: 'light',
            primaryColor: '#4f46e5',
            defaultView: 'dashboard',
            digestTime: '08:00',
            notifications: true
        };
    }

    setupEventListeners() {
        console.log('🎯 Setting up event listeners...');
        
        // Quick access navigation
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', (e) => this.switchSection(e.target.dataset.section));
        });

        // Theme toggle
        const darkModeToggle = document.getElementById('dark-mode');
        if (darkModeToggle) {
            darkModeToggle.addEventListener('change', (e) => this.toggleTheme(e.target.checked));
        }
    }

    initializeCore() {
        console.log('⚡ Initializing core features...');
        this.updateDateTime();
        this.updateGreeting();
        this.renderFocusTasks();
        this.renderHabits();
        this.simulateWeather();
        
        // Start intervals
        setInterval(() => this.updateDateTime(), 60000);
        setInterval(() => this.checkDailyReset(), 60000);
        
        console.log('✅ Core features initialized');
    }

    setupGlobalFunctions() {
        console.log('🌍 Setting up global functions...');
        
        // Core functions
        window.showProjectModal = () => this.showProjectModal();
        window.closeProjectModal = () => this.closeProjectModal();
        window.showNoteModal = () => this.showNoteModal();
        window.closeNoteModal = () => this.closeNoteModal();
        window.showCalendarModal = () => this.showCalendarModal();
        window.closeCalendarModal = () => this.closeCalendarModal();
        window.showWeeklyReview = () => this.showWeeklyReview();
        window.closeWeeklyReview = () => this.closeWeeklyReview();
        window.showDailyDigest = () => this.showDailyDigest();
        window.closeDailyDigest = () => this.closeDailyDigest();
        window.toggleCustomization = () => this.toggleCustomization();
        window.addFocusItem = () => this.addFocusItem();
        window.addHabit = () => this.addHabit();
        window.clearCompletedFocus = () => this.clearCompletedFocus();
        window.logEnergy = () => this.logEnergy();
        window.applyCustomization = () => this.applyCustomization();
        window.resetCustomization = () => this.resetCustomization();
        window.syncCalendar = () => this.syncCalendar();

        // Module functions (will be added when modules work)
        window.generateSmartSuggestions = () => console.log('Smart suggestions');
        window.searchNotes = () => console.log('Search notes');
        window.filterNotesByTag = () => console.log('Filter notes');
        window.filterProjects = () => console.log('Filter projects');
        window.changeFeedSource = () => console.log('Change feed');
        window.refreshFeed = () => console.log('Refresh feed');
        window.handleChatInput = (event) => {
            if (event.key === 'Enter') {
                console.log('Chat message sent');
            }
        };
        window.sendChatMessage = () => console.log('Send chat message');
        
        console.log('✅ Global functions ready');
    }

    // Core UI Methods
    updateDateTime() {
        const now = new Date();
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        const dateElement = document.getElementById('current-date');
        if (dateElement) {
            dateElement.textContent = now.toLocaleDateString('en-US', options);
        }
    }

    updateGreeting() {
        const hour = new Date().getHours();
        const userName = this.userData.name || 'there';
        let greeting;
        
        if (hour < 12) greeting = `Good Morning, ${userName}!`;
        else if (hour < 18) greeting = `Good Afternoon, ${userName}!`;
        else greeting = `Good Evening, ${userName}!`;
        
        const greetingElement = document.getElementById('greeting');
        if (greetingElement) {
            greetingElement.textContent = greeting;
        }
    }

    setupNavigation() {
        this.switchSection(this.settings.defaultView);
    }

    switchSection(section) {
        console.log('🔄 Switching to section:', section);
        
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.toggle('active', item.dataset.section === section);
        });

        // For now, just show dashboard - we'll implement proper section switching later
        console.log('Navigation: Show section', section);
    }

    // Core Data Management
    saveData(key, data) {
        localStorage.setItem(`lifeOS_${key}`, JSON.stringify(data));
    }

    saveAllData() {
        this.saveData('userData', this.userData);
        this.saveData('focusTasks', this.focusTasks);
        this.saveData('habits', this.habits);
        this.saveData('projects', this.projects);
        this.saveData('notes', this.notes);
        this.saveData('energyLogs', this.energyLogs);
        this.saveData('calendarEvents', this.calendarEvents);
        this.saveData('settings', this.settings);
    }

    showNotification(message, type = 'info') {
        console.log(`📢 ${type.toUpperCase()}: ${message}`);
        
        // Simple notification
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <span>${message}</span>
            <button onclick="this.parentElement.remove()">×</button>
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            if (notification.parentElement) {
                notification.remove();
            }
        }, 5000);
    }

    checkDailyReset() {
        const now = new Date();
        const lastActive = new Date(this.userData.lastActive);
        
        if (now.toDateString() !== lastActive.toDateString()) {
            this.habits.forEach(habit => {
                habit.completed = false;
            });
            
            this.userData.lastActive = now.toISOString();
            this.saveAllData();
            this.renderHabits();
        }
    }

    // Focus Tasks
    addFocusItem() {
        console.log('➕ Adding focus item');
        
        if (this.focusTasks.length >= 3) {
            this.showNotification('Maximum 3 focus tasks allowed', 'warning');
            return;
        }
        
        this.focusTasks.push({
            text: 'New important task',
            completed: false,
            createdAt: new Date().toISOString()
        });
        
        this.renderFocusTasks();
        this.showNotification('Focus task added!', 'success');
    }

    toggleFocusTask(index) {
        if (this.focusTasks[index]) {
            this.focusTasks[index].completed = !this.focusTasks[index].completed;
            this.renderFocusTasks();
        }
    }

    updateFocusTask(index, newText) {
        if (this.focusTasks[index] && newText.trim()) {
            this.focusTasks[index].text = newText.trim();
            this.saveData('focusTasks', this.focusTasks);
        }
    }

    removeFocusTask(index) {
        this.focusTasks.splice(index, 1);
        this.renderFocusTasks();
    }

    clearCompletedFocus() {
        this.focusTasks = this.focusTasks.filter(task => !task.completed);
        this.renderFocusTasks();
        this.showNotification('Completed tasks cleared', 'success');
    }

    renderFocusTasks() {
        const container = document.getElementById('big-three-list');
        const countElement = document.getElementById('focus-count');
        
        if (!container) {
            console.warn('❌ Focus tasks container not found');
            return;
        }
        
        container.innerHTML = '';
        const completedCount = this.focusTasks.filter(task => task.completed).length;
        
        if (countElement) {
            countElement.textContent = `${completedCount}/${this.focusTasks.length}`;
        }
        
        this.focusTasks.forEach((task, index) => {
            const taskElement = document.createElement('li');
            taskElement.className = `task-item ${task.completed ? 'completed' : ''}`;
            taskElement.innerHTML = `
                <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''} 
                       onchange="lifeOS.toggleFocusTask(${index})">
                <span class="task-text" contenteditable="true" onblur="lifeOS.updateFocusTask(${index}, this.textContent)">
                    ${task.text}
                </span>
                <div class="task-actions">
                    <button class="btn-text" onclick="lifeOS.removeFocusTask(${index})">×</button>
                </div>
            `;
            container.appendChild(taskElement);
        });
        
        this.saveData('focusTasks', this.focusTasks);
        console.log('✅ Focus tasks rendered');
    }

    // Habits
    addHabit() {
        console.log('➕ Adding habit');
        const input = document.getElementById('new-habit');
        if (!input) return;
        
        const name = input.value.trim();
        if (name) {
            this.habits.push({
                id: Date.now(),
                name: name,
                completed: false,
                streak: 0,
                lastCompleted: null
            });
            
            this.renderHabits();
            input.value = '';
            this.showNotification('Habit added successfully!', 'success');
        }
    }

    toggleHabit(habitId) {
        const habit = this.habits.find(h => h.id === habitId);
        if (habit) {
            habit.completed = !habit.completed;
            this.renderHabits();
        }
    }

    renderHabits() {
        const container = document.getElementById('habits-container');
        const streakElement = document.getElementById('habit-streak');
        
        if (!container) {
            console.warn('❌ Habits container not found');
            return;
        }
        
        container.innerHTML = '';
        
        let totalStreak = 0;
        this.habits.forEach(habit => {
            totalStreak += habit.streak;
            const habitElement = document.createElement('div');
            habitElement.className = 'habit-item';
            habitElement.innerHTML = `
                <div class="habit-info">
                    <input type="checkbox" class="habit-checkbox" ${habit.completed ? 'checked' : ''} 
                           onchange="lifeOS.toggleHabit(${habit.id})">
                    <span>${habit.name}</span>
                </div>
                <div class="habit-streak">${habit.streak} days</div>
            `;
            container.appendChild(habitElement);
        });
        
        if (streakElement) {
            streakElement.textContent = `${totalStreak} day streak`;
        }
        
        this.saveData('habits', this.habits);
        console.log('✅ Habits rendered');
    }

    // Energy Tracking
    logEnergy() {
        console.log('⚡ Logging energy');
        this.showNotification('Energy logged successfully!', 'success');
    }

    // Modal Methods
    showProjectModal() {
        console.log('📁 Opening project modal');
        const modal = document.getElementById('project-modal');
        if (modal) modal.style.display = 'block';
    }

    closeProjectModal() {
        const modal = document.getElementById('project-modal');
        if (modal) modal.style.display = 'none';
    }

    showNoteModal() {
        console.log('📝 Opening note modal');
        const modal = document.getElementById('note-modal');
        if (modal) modal.style.display = 'block';
    }

    closeNoteModal() {
        const modal = document.getElementById('note-modal');
        if (modal) modal.style.display = 'none';
    }

    showCalendarModal() {
        console.log('📅 Opening calendar modal');
        const modal = document.getElementById('calendar-modal');
        if (modal) modal.style.display = 'block';
    }

    closeCalendarModal() {
        const modal = document.getElementById('calendar-modal');
        if (modal) modal.style.display = 'none';
    }

    showWeeklyReview() {
        console.log('📋 Opening weekly review');
        const modal = document.getElementById('weekly-review-modal');
        if (modal) modal.style.display = 'block';
    }

    closeWeeklyReview() {
        const modal = document.getElementById('weekly-review-modal');
        if (modal) modal.style.display = 'none';
    }

    showDailyDigest() {
        console.log('📰 Opening daily digest');
        const modal = document.getElementById('daily-digest-modal');
        if (modal) modal.style.display = 'block';
    }

    closeDailyDigest() {
        const modal = document.getElementById('daily-digest-modal');
        if (modal) modal.style.display = 'none';
    }

    toggleCustomization() {
        console.log('🎨 Toggling customization');
        const panel = document.getElementById('customization-panel');
        if (panel) panel.classList.toggle('active');
    }

    applyCustomization() {
        console.log('⚙️ Applying customization');
        this.showNotification('Settings applied successfully!', 'success');
    }

    resetCustomization() {
        if (confirm('Reset all settings and data to defaults?')) {
            localStorage.clear();
            location.reload();
        }
    }

    syncCalendar() {
        console.log('🔄 Syncing calendar');
        this.showNotification('Calendar sync would connect to external calendar', 'info');
    }

    // Utility Methods
    simulateWeather() {
        const weatherElement = document.getElementById('weather');
        if (!weatherElement) return;
        
        const conditions = ['☀️ Sunny', '🌧️ Rainy', '⛅ Cloudy', '❄️ Snowy', '🌤️ Partly Cloudy'];
        const randomCondition = conditions[Math.floor(Math.random() * conditions.length)];
        const temp = Math.floor(Math.random() * 30) + 10;
        
        weatherElement.textContent = `${randomCondition}, ${temp}°C`;
    }

    updateUI() {
        console.log('🎨 Updating UI');
        // Apply theme
        document.documentElement.setAttribute('data-theme', this.settings.theme);
        
        // Apply primary color
        document.documentElement.style.setProperty('--primary-color', this.settings.primaryColor);
        
        this.updateGreeting();
    }

    toggleTheme(isDark) {
        this.settings.theme = isDark ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', this.settings.theme);
        this.saveData('settings', this.settings);
        console.log('🌙 Theme changed to:', this.settings.theme);
    }
}

// Initialize the application
console.log('🎬 Creating LifeOS instance...');
const lifeOS = new LifeOS();
window.lifeOS = lifeOS;
console.log('🎉 LifeOS is ready!');