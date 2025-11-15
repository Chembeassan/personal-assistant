// Time Tracking and Pomodoro Module
export class TimeTracking {
    constructor(lifeOS) {
        this.lifeOS = lifeOS;
        this.timers = {};
        this.activeTimer = null;
        
    }

    init() {
        this.setupTimeTrackingEventListeners();
        this.loadSavedTimers();
        this.setupPomodoroDefaults();
    }

    setupTimeTrackingEventListeners() {
        document.getElementById('start-pomodoro')?.addEventListener('click', () => this.startPomodoroTimer());
        document.getElementById('start-custom-timer')?.addEventListener('click', () => this.startCustomTimer());
        document.getElementById('stop-all-timers')?.addEventListener('click', () => this.stopAllTimers());
    }

    setupPomodoroDefaults() {
        this.pomodoroSettings = {
            workDuration: 25, // minutes
            shortBreak: 5,
            longBreak: 15,
            sessionsBeforeLongBreak: 4
        };
    }

    // Pomodoro Timer
    startPomodoroTimer(duration = this.pomodoroSettings.workDuration) {
        if (this.activeTimer) {
            this.lifeOS.showNotification('A timer is already running', 'warning');
            return;
        }

        this.activeTimer = {
            type: 'pomodoro',
            duration: duration * 60, // Convert to seconds
            remaining: duration * 60,
            startTime: new Date(),
            completedSessions: 0,
            running: true
        };

        this.showTimerDisplay();
        this.updateTimerDisplay();
        
        this.timerInterval = setInterval(() => {
            this.activeTimer.remaining--;
            this.updateTimerDisplay();
            
            if (this.activeTimer.remaining <= 0) {
                this.completePomodoroSession();
            }
        }, 1000);

        this.lifeOS.showNotification(`Pomodoro started: ${duration} minutes`, 'success');
    }

    showTimerDisplay() {
        let timerContainer = document.getElementById('timer-container');
        if (!timerContainer) {
            timerContainer = document.createElement('div');
            timerContainer.id = 'timer-container';
            timerContainer.className = 'timer-container';
            document.body.appendChild(timerContainer);
        }

        timerContainer.innerHTML = `
            <div class="timer-display">
                <div class="timer-time" id="timer-time">25:00</div>
                <div class="timer-type" id="timer-type">Work Session</div>
                <div class="timer-progress">
                    <div class="progress-bar" id="timer-progress"></div>
                </div>
                <div class="timer-actions">
                    <button class="btn-secondary" onclick="lifeOS.modules.timeTracking.pauseTimer()">Pause</button>
                    <button class="btn-primary" onclick="lifeOS.modules.timeTracking.stopTimer()">Stop</button>
                </div>
            </div>
        `;
    }

    updateTimerDisplay() {
        if (!this.activeTimer) return;

        const minutes = Math.floor(this.activeTimer.remaining / 60);
        const seconds = this.activeTimer.remaining % 60;
        const timeElement = document.getElementById('timer-time');
        const progressElement = document.getElementById('timer-progress');
        const typeElement = document.getElementById('timer-type');

        if (timeElement) {
            timeElement.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        }

        if (progressElement) {
            const progress = ((this.activeTimer.duration - this.activeTimer.remaining) / this.activeTimer.duration) * 100;
            progressElement.style.width = `${progress}%`;
        }

        if (typeElement) {
            typeElement.textContent = this.getTimerTypeLabel();
        }
    }

    getTimerTypeLabel() {
        if (!this.activeTimer) return '';
        
        switch (this.activeTimer.type) {
            case 'pomodoro': return 'Work Session';
            case 'short-break': return 'Short Break';
            case 'long-break': return 'Long Break';
            default: return 'Custom Timer';
        }
    }

    pauseTimer() {
        if (this.activeTimer) {
            this.activeTimer.running = !this.activeTimer.running;
            
            if (this.activeTimer.running) {
                this.timerInterval = setInterval(() => {
                    this.activeTimer.remaining--;
                    this.updateTimerDisplay();
                    
                    if (this.activeTimer.remaining <= 0) {
                        this.completePomodoroSession();
                    }
                }, 1000);
                this.lifeOS.showNotification('Timer resumed', 'info');
            } else {
                clearInterval(this.timerInterval);
                this.lifeOS.showNotification('Timer paused', 'info');
            }
        }
    }

    stopTimer() {
        if (this.activeTimer) {
            clearInterval(this.timerInterval);
            this.activeTimer = null;
            
            const timerContainer = document.getElementById('timer-container');
            if (timerContainer) {
                timerContainer.remove();
            }
            
            this.lifeOS.showNotification('Timer stopped', 'info');
        }
    }

    completePomodoroSession() {
        clearInterval(this.timerInterval);
        
        if (this.activeTimer.type === 'pomodoro') {
            this.activeTimer.completedSessions++;
            this.recordPomodoroSession();
            
            if (this.activeTimer.completedSessions % this.pomodoroSettings.sessionsBeforeLongBreak === 0) {
                this.startBreakTimer('long-break');
            } else {
                this.startBreakTimer('short-break');
            }
        } else {
            // Break completed, start next work session
            this.startPomodoroTimer();
        }
    }

    startBreakTimer(breakType) {
        const duration = breakType === 'long-break' ? 
            this.pomodoroSettings.longBreak : 
            this.pomodoroSettings.shortBreak;
            
        this.activeTimer = {
            type: breakType,
            duration: duration * 60,
            remaining: duration * 60,
            startTime: new Date(),
            running: true
        };

        this.updateTimerDisplay();
        
        this.timerInterval = setInterval(() => {
            this.activeTimer.remaining--;
            this.updateTimerDisplay();
            
            if (this.activeTimer.remaining <= 0) {
                this.completePomodoroSession();
            }
        }, 1000);

        const breakMessage = breakType === 'long-break' ? 
            'Long break started!' : 'Short break started!';
        this.lifeOS.showNotification(breakMessage, 'success');
    }

    recordPomodoroSession() {
        const session = {
            type: 'pomodoro',
            duration: this.pomodoroSettings.workDuration,
            completedAt: new Date().toISOString(),
            task: this.getCurrentTask() || 'General work'
        };

        this.timers.pomodoroSessions = this.timers.pomodoroSessions || [];
        this.timers.pomodoroSessions.push(session);
        
        this.saveTimerData();
        this.updateProductivityStats(session);
    }

    getCurrentTask() {
        // Get the currently active focus task
        const activeTask = this.lifeOS.focusTasks.find(task => !task.completed);
        return activeTask ? activeTask.text : null;
    }

    updateProductivityStats(session) {
        const today = new Date().toDateString();
        const stats = this.timers.productivityStats || {};
        
        if (!stats[today]) {
            stats[today] = { sessions: 0, totalMinutes: 0 };
        }
        
        stats[today].sessions++;
        stats[today].totalMinutes += session.duration;
        
        this.timers.productivityStats = stats;
        this.saveTimerData();
    }

    // Custom Timer
    startCustomTimer(duration = 15, label = 'Custom Timer') {
        if (this.activeTimer) {
            this.lifeOS.showNotification('A timer is already running', 'warning');
            return;
        }

        this.activeTimer = {
            type: 'custom',
            duration: duration * 60,
            remaining: duration * 60,
            startTime: new Date(),
            label: label,
            running: true
        };

        this.showTimerDisplay();
        this.updateTimerDisplay();
        
        this.timerInterval = setInterval(() => {
            this.activeTimer.remaining--;
            this.updateTimerDisplay();
            
            if (this.activeTimer.remaining <= 0) {
                this.completeCustomTimer();
            }
        }, 1000);

        this.lifeOS.showNotification(`Custom timer started: ${label}`, 'success');
    }

    completeCustomTimer() {
        clearInterval(this.timerInterval);
        
        // Show completion notification
        this.showTimerCompletion();
        
        // Record the session
        this.recordCustomTimerSession();
        
        // Clean up
        this.stopTimer();
    }

    showTimerCompletion() {
        if (this.activeTimer) {
            const notification = document.createElement('div');
            notification.className = 'notification notification-success timer-completion';
            notification.innerHTML = `
                <span>Timer completed: ${this.activeTimer.label}</span>
                <button onclick="this.parentElement.remove()">×</button>
            `;
            document.body.appendChild(notification);
            
            // Play completion sound (if enabled)
            this.playCompletionSound();
            
            setTimeout(() => {
                if (notification.parentElement) {
                    notification.remove();
                }
            }, 5000);
        }
    }

    playCompletionSound() {
        // Simple beep sound using Web Audio API
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            oscillator.frequency.value = 800;
            oscillator.type = 'sine';
            
            gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
            
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.5);
        } catch (error) {
            console.log('Audio not supported');
        }
    }

    recordCustomTimerSession() {
        const session = {
            type: 'custom',
            duration: this.activeTimer.duration / 60,
            label: this.activeTimer.label,
            completedAt: new Date().toISOString()
        };

        this.timers.customSessions = this.timers.customSessions || [];
        this.timers.customSessions.push(session);
        this.saveTimerData();
    }

    // Task Time Tracking
    startTaskTimer(taskId, taskName) {
        this.stopAllTimers(); // Stop any running timer
        
        this.activeTimer = {
            type: 'task',
            taskId: taskId,
            taskName: taskName,
            startTime: new Date(),
            running: true
        };

        this.showTaskTimerDisplay(taskName);
        this.lifeOS.showNotification(`Tracking time for: ${taskName}`, 'info');
    }

    showTaskTimerDisplay(taskName) {
        let timerContainer = document.getElementById('timer-container');
        if (!timerContainer) {
            timerContainer = document.createElement('div');
            timerContainer.id = 'timer-container';
            timerContainer.className = 'timer-container task-timer';
            document.body.appendChild(timerContainer);
        }

        timerContainer.innerHTML = `
            <div class="timer-display">
                <div class="timer-time" id="timer-time">00:00:00</div>
                <div class="timer-type">Tracking: ${taskName}</div>
                <div class="timer-actions">
                    <button class="btn-primary" onclick="lifeOS.modules.timeTracking.stopTaskTimer()">Stop Tracking</button>
                </div>
            </div>
        `;

        this.taskTimerInterval = setInterval(() => {
            this.updateTaskTimerDisplay();
        }, 1000);
    }

    updateTaskTimerDisplay() {
        if (!this.activeTimer || this.activeTimer.type !== 'task') return;

        const elapsed = Math.floor((new Date() - this.activeTimer.startTime) / 1000);
        const hours = Math.floor(elapsed / 3600);
        const minutes = Math.floor((elapsed % 3600) / 60);
        const seconds = elapsed % 60;

        const timeElement = document.getElementById('timer-time');
        if (timeElement) {
            timeElement.textContent = 
                `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        }
    }

    stopTaskTimer() {
        if (this.activeTimer && this.activeTimer.type === 'task') {
            clearInterval(this.taskTimerInterval);
            
            const endTime = new Date();
            const duration = Math.floor((endTime - this.activeTimer.startTime) / 1000 / 60); // minutes
            
            this.recordTaskTime(
                this.activeTimer.taskId,
                this.activeTimer.taskName,
                duration,
                this.activeTimer.startTime,
                endTime
            );
            
            this.stopTimer();
            this.lifeOS.showNotification(`Tracked ${duration} minutes for: ${this.activeTimer.taskName}`, 'success');
        }
    }

    recordTaskTime(taskId, taskName, duration, startTime, endTime) {
        const timeEntry = {
            taskId: taskId,
            taskName: taskName,
            duration: duration,
            startTime: startTime.toISOString(),
            endTime: endTime.toISOString(),
            recordedAt: new Date().toISOString()
        };

        this.timers.taskTimeEntries = this.timers.taskTimeEntries || [];
        this.timers.taskTimeEntries.push(timeEntry);
        this.saveTimerData();
        
        this.updateTaskWithTimeData(taskId, duration);
    }

    updateTaskWithTimeData(taskId, duration) {
        // Update the task with time tracking data
        const task = this.lifeOS.focusTasks.find(t => 
            t.id ? t.id === taskId : t.text === taskId
        );
        
        if (task) {
            task.timeSpent = (task.timeSpent || 0) + duration;
            task.lastWorkedOn = new Date().toISOString();
            this.lifeOS.saveData('focusTasks', this.lifeOS.focusTasks);
        }
    }

    // Analytics and Reports
    getTimeTrackingReport() {
        const today = new Date().toDateString();
        const stats = this.timers.productivityStats || {};
        const todayStats = stats[today] || { sessions: 0, totalMinutes: 0 };
        
        const weeklyStats = this.getWeeklyStats();
        const taskBreakdown = this.getTaskTimeBreakdown();
        
        return {
            today: todayStats,
            weekly: weeklyStats,
            taskBreakdown: taskBreakdown,
            pomodoroSessions: this.timers.pomodoroSessions?.length || 0,
            totalTrackedTime: this.calculateTotalTrackedTime()
        };
    }

    getWeeklyStats() {
        const last7Days = this.getLastNDays(7);
        return last7Days.map(day => {
            const stats = this.timers.productivityStats?.[day.date] || { sessions: 0, totalMinutes: 0 };
            return {
                date: day.date,
                label: day.label,
                ...stats
            };
        });
    }

    getLastNDays(n) {
        const days = [];
        for (let i = n - 1; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            days.push({
                date: date.toDateString(),
                label: date.toLocaleDateString('en-US', { weekday: 'short' })
            });
        }
        return days;
    }

    getTaskTimeBreakdown() {
        const taskTimeEntries = this.timers.taskTimeEntries || [];
        const breakdown = {};
        
        taskTimeEntries.forEach(entry => {
            if (!breakdown[entry.taskName]) {
                breakdown[entry.taskName] = 0;
            }
            breakdown[entry.taskName] += entry.duration;
        });
        
        return breakdown;
    }

    calculateTotalTrackedTime() {
        const taskTimeEntries = this.timers.taskTimeEntries || [];
        return taskTimeEntries.reduce((total, entry) => total + entry.duration, 0);
    }

    stopAllTimers() {
        this.stopTimer();
        if (this.taskTimerInterval) {
            clearInterval(this.taskTimerInterval);
        }
    }

    loadSavedTimers() {
        this.timers = JSON.parse(localStorage.getItem('lifeOS_timers')) || {};
    }

    saveTimerData() {
        this.lifeOS.saveData('timers', this.timers);
    }
}

// Initialize time tracking
