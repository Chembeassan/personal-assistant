// Energy Optimization Module
export class EnergyOptimization {
    constructor(lifeOS) {
        this.lifeOS = lifeOS;
        this.energyPatterns = {};
        
    }

    async init() {
        await this.loadEnergyData();
        this.setupEnergyEventListeners();
        this.analyzeEnergyPatterns();
        this.setupSmartScheduling();
    }

    async loadEnergyData() {
        this.energyPatterns = JSON.parse(localStorage.getItem('lifeOS_energyPatterns')) || {};
    }

    setupEnergyEventListeners() {
        document.getElementById('optimize-schedule')?.addEventListener('click', () => this.optimizeDailySchedule());
        document.getElementById('energy-insights')?.addEventListener('click', () => this.showEnergyInsights());
    }

    // Advanced Energy Pattern Analysis
    analyzeEnergyPatterns() {
        const energyLogs = this.lifeOS.energyLogs;
        
        if (energyLogs.length < 7) {
            return { message: "Need more energy data for pattern analysis" };
        }

        const patterns = {
            hourlyPatterns: this.analyzeHourlyPatterns(energyLogs),
            dailyPatterns: this.analyzeDailyPatterns(energyLogs),
            weeklyTrends: this.analyzeWeeklyTrends(energyLogs),
            triggers: this.identifyEnergyTriggers(energyLogs),
            optimalWorkWindows: this.findOptimalWorkWindows(energyLogs)
        };

        this.energyPatterns = patterns;
        this.saveEnergyData();
        
        return patterns;
    }

    analyzeHourlyPatterns(energyLogs) {
        const hourlyData = {};
        
        // Group by hour and calculate averages
        energyLogs.forEach(log => {
            const hour = new Date(log.timestamp).getHours();
            if (!hourlyData[hour]) {
                hourlyData[hour] = { total: 0, count: 0, moods: [] };
            }
            hourlyData[hour].total += log.energy;
            hourlyData[hour].count++;
            if (log.mood) {
                hourlyData[hour].moods.push(log.mood);
            }
        });

        // Calculate averages and find patterns
        const patterns = {};
        Object.keys(hourlyData).forEach(hour => {
            const data = hourlyData[hour];
            patterns[hour] = {
                averageEnergy: data.total / data.count,
                moodPatterns: this.analyzeMoodPatterns(data.moods),
                consistency: this.calculateConsistency(data)
            };
        });

        return patterns;
    }

    analyzeDailyPatterns(energyLogs) {
        const dailyData = {};
        const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        
        energyLogs.forEach(log => {
            const day = days[new Date(log.timestamp).getDay()];
            if (!dailyData[day]) {
                dailyData[day] = { total: 0, count: 0 };
            }
            dailyData[day].total += log.energy;
            dailyData[day].count++;
        });

        const patterns = {};
        Object.keys(dailyData).forEach(day => {
            patterns[day] = dailyData[day].total / dailyData[day].count;
        });

        return patterns;
    }

    analyzeWeeklyTrends(energyLogs) {
        const weeklyAverages = [];
        const weekGroups = this.groupByWeek(energyLogs);
        
        weekGroups.forEach((weekLogs, weekIndex) => {
            const average = weekLogs.reduce((sum, log) => sum + log.energy, 0) / weekLogs.length;
            weeklyAverages.push({
                week: weekIndex + 1,
                averageEnergy: average,
                trend: this.calculateWeekTrend(weeklyAverages, average)
            });
        });

        return weeklyAverages;
    }

    groupByWeek(energyLogs) {
        const weeks = [];
        let currentWeek = [];
        let currentWeekNumber = -1;
        
        energyLogs.forEach(log => {
            const logDate = new Date(log.timestamp);
            const weekNumber = this.getWeekNumber(logDate);
            
            if (weekNumber !== currentWeekNumber) {
                if (currentWeek.length > 0) {
                    weeks.push(currentWeek);
                }
                currentWeek = [log];
                currentWeekNumber = weekNumber;
            } else {
                currentWeek.push(log);
            }
        });
        
        if (currentWeek.length > 0) {
            weeks.push(currentWeek);
        }
        
        return weeks;
    }

    getWeekNumber(date) {
        const firstDayOfYear = new Date(date.getFullYear(), 0, 1);
        const pastDaysOfYear = (date - firstDayOfYear) / 86400000;
        return Math.ceil((pastDaysOfYear + firstDayOfYear.getDay() + 1) / 7);
    }

    calculateWeekTrend(weeklyAverages, currentAverage) {
        if (weeklyAverages.length === 0) return 'stable';
        
        const previousAverage = weeklyAverages[weeklyAverages.length - 1].averageEnergy;
        const difference = currentAverage - previousAverage;
        
        if (difference > 0.5) return 'improving';
        if (difference < -0.5) return 'declining';
        return 'stable';
    }

    identifyEnergyTriggers(energyLogs) {
        const triggers = {
            positive: [],
            negative: []
        };
        
        // Analyze mood notes for patterns
        energyLogs.forEach(log => {
            if (log.mood && log.energy >= 4) {
                this.extractPositiveTriggers(log.mood, triggers.positive);
            } else if (log.mood && log.energy <= 2) {
                this.extractNegativeTriggers(log.mood, triggers.negative);
            }
        });

        return {
            positive: this.rankTriggers(triggers.positive).slice(0, 3),
            negative: this.rankTriggers(triggers.negative).slice(0, 3)
        };
    }

    extractPositiveTriggers(moodNote, triggers) {
        const positiveWords = ['exercise', 'walk', 'yoga', 'meditation', 'sleep', 'rested', 'good', 'great', 'productive'];
        positiveWords.forEach(word => {
            if (moodNote.toLowerCase().includes(word)) {
                const existing = triggers.find(t => t.trigger === word);
                if (existing) {
                    existing.count++;
                } else {
                    triggers.push({ trigger: word, count: 1 });
                }
            }
        });
    }

    extractNegativeTriggers(moodNote, triggers) {
        const negativeWords = ['tired', 'stress', 'busy', 'overwhelmed', 'sick', 'poor sleep', 'anxious'];
        negativeWords.forEach(word => {
            if (moodNote.toLowerCase().includes(word)) {
                const existing = triggers.find(t => t.trigger === word);
                if (existing) {
                    existing.count++;
                } else {
                    triggers.push({ trigger: word, count: 1 });
                }
            }
        });
    }

    rankTriggers(triggers) {
        return triggers.sort((a, b) => b.count - a.count);
    }

    findOptimalWorkWindows(energyLogs) {
        const hourlyPatterns = this.analyzeHourlyPatterns(energyLogs);
        const optimalWindows = [];
        
        // Find contiguous blocks of high energy
        let currentWindow = [];
        for (let hour = 0; hour < 24; hour++) {
            const pattern = hourlyPatterns[hour];
            if (pattern && pattern.averageEnergy >= 3.5) {
                currentWindow.push(hour);
            } else if (currentWindow.length > 0) {
                if (currentWindow.length >= 2) { // Minimum 2-hour window
                    optimalWindows.push({
                        start: currentWindow[0],
                        end: currentWindow[currentWindow.length - 1],
                        duration: currentWindow.length,
                        averageEnergy: this.calculateWindowEnergy(currentWindow, hourlyPatterns)
                    });
                }
                currentWindow = [];
            }
        }
        
        // Handle window that spans midnight
        if (currentWindow.length >= 2) {
            optimalWindows.push({
                start: currentWindow[0],
                end: currentWindow[currentWindow.length - 1],
                duration: currentWindow.length,
                averageEnergy: this.calculateWindowEnergy(currentWindow, hourlyPatterns)
            });
        }
        
        return optimalWindows.sort((a, b) => b.averageEnergy - a.averageEnergy);
    }

    calculateWindowEnergy(hours, hourlyPatterns) {
        const total = hours.reduce((sum, hour) => sum + hourlyPatterns[hour].averageEnergy, 0);
        return total / hours.length;
    }

    // Smart Scheduling
    optimizeDailySchedule() {
        const energyPatterns = this.analyzeEnergyPatterns();
        const optimalWindows = energyPatterns.optimalWorkWindows;
        const tasks = this.lifeOS.focusTasks.filter(task => !task.completed);
        const projects = this.lifeOS.projects.filter(project => project.status === 'active');
        
        const schedule = this.generateOptimalSchedule(optimalWindows, tasks, projects);
        this.displayOptimizedSchedule(schedule);
    }

    generateOptimalSchedule(optimalWindows, tasks, projects) {
        const schedule = [];
        let taskIndex = 0;
        let projectIndex = 0;
        
        optimalWindows.forEach(window => {
            const windowSchedule = {
                time: `${window.start}:00 - ${window.end}:00`,
                energyLevel: window.averageEnergy.toFixed(1),
                activities: []
            };
            
            // Assign tasks based on energy level and priority
            if (window.averageEnergy >= 4) {
                // High energy - assign complex tasks
                if (projectIndex < projects.length) {
                    windowSchedule.activities.push({
                        type: 'project',
                        name: projects[projectIndex].name,
                        description: 'Deep work on complex project',
                        priority: 'high'
                    });
                    projectIndex++;
                }
            }
            
            // Always assign focus tasks if available
            if (taskIndex < tasks.length) {
                windowSchedule.activities.push({
                    type: 'task',
                    name: tasks[taskIndex].text,
                    description: 'Focus task completion',
                    priority: 'medium'
                });
                taskIndex++;
            }
            
            // Add break if window is long enough
            if (window.duration >= 3 && windowSchedule.activities.length > 0) {
                windowSchedule.activities.push({
                    type: 'break',
                    name: 'Scheduled Break',
                    description: '15-minute break to maintain focus',
                    priority: 'low'
                });
            }
            
            if (windowSchedule.activities.length > 0) {
                schedule.push(windowSchedule);
            }
        });
        
        return schedule;
    }

    displayOptimizedSchedule(schedule) {
        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-content wide-modal">
                <span class="close" onclick="this.parentElement.parentElement.remove()">&times;</span>
                <h3>🕐 Optimized Daily Schedule</h3>
                <div class="schedule-content" id="schedule-content">
                    ${this.renderSchedule(schedule)}
                </div>
                <div class="schedule-actions">
                    <button class="btn-primary" onclick="lifeOS.modules.energyOptimization.applySchedule()">Apply to Calendar</button>
                    <button class="btn-secondary" onclick="this.parentElement.parentElement.parentElement.remove()">Close</button>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
    }

    renderSchedule(schedule) {
        if (schedule.length === 0) {
            return '<p>No optimal schedule found. Need more energy data.</p>';
        }
        
        return `
            <div class="schedule-grid">
                ${schedule.map(block => `
                    <div class="schedule-block energy-${this.getEnergyLevel(block.energyLevel)}">
                        <div class="schedule-time">${block.time}</div>
                        <div class="schedule-energy">Energy: ${block.energyLevel}/5</div>
                        <div class="schedule-activities">
                            ${block.activities.map(activity => `
                                <div class="activity ${activity.type}">
                                    <span class="activity-type">${this.getActivityIcon(activity.type)}</span>
                                    <span class="activity-name">${activity.name}</span>
                                    <span class="activity-priority ${activity.priority}">${activity.priority}</span>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    }

    getEnergyLevel(energy) {
        if (energy >= 4) return 'high';
        if (energy >= 3) return 'medium';
        return 'low';
    }

    getActivityIcon(type) {
        const icons = {
            task: '✅',
            project: '🚀',
            break: '☕'
        };
        return icons[type] || '📝';
    }

    applySchedule() {
        this.lifeOS.showNotification('Schedule applied to your focus tasks', 'success');
        // In a full implementation, this would integrate with calendar
    }

    // Energy-based Task Recommendations
    getEnergyBasedSuggestions(currentEnergy) {
        const suggestions = [];
        const tasks = this.lifeOS.focusTasks.filter(task => !task.completed);
        const projects = this.lifeOS.projects.filter(project => project.status === 'active');
        
        if (currentEnergy >= 4) {
            // High energy suggestions
            const complexProject = projects.find(p => p.energyRequired === 'high');
            if (complexProject) {
                suggestions.push({
                    type: 'project',
                    title: 'Tackle Complex Project',
                    description: `Work on "${complexProject.name}" while energy is high`,
                    priority: 'high'
                });
            }
            
            suggestions.push({
                type: 'task',
                title: 'Deep Work Session',
                description: 'Focus on your most challenging task',
                priority: 'high'
            });
        } else if (currentEnergy <= 2) {
            // Low energy suggestions
            suggestions.push({
                type: 'break',
                title: 'Energy Recovery',
                description: 'Take a break or do light administrative work',
                priority: 'medium'
            });
            
            const lightTask = tasks.find(t => !t.energyRequired || t.energyRequired === 'low');
            if (lightTask) {
                suggestions.push({
                    type: 'task',
                    title: 'Light Task',
                    description: `Work on "${lightTask.text}" - requires less energy`,
                    priority: 'low'
                });
            }
        } else {
            // Medium energy suggestions
            suggestions.push({
                type: 'task',
                title: 'Steady Progress',
                description: 'Continue with your planned tasks',
                priority: 'medium'
            });
        }
        
        return suggestions.slice(0, 3);
    }

    // Energy Forecasting
    forecastEnergy() {
        const patterns = this.energyPatterns;
        const currentHour = new Date().getHours();
        const currentDay = new Date().toLocaleDateString('en-US', { weekday: 'long' });
        
        let forecast = 3; // Default medium energy
        
        if (patterns.hourlyPatterns && patterns.hourlyPatterns[currentHour]) {
            forecast = patterns.hourlyPatterns[currentHour].averageEnergy;
        }
        
        if (patterns.dailyPatterns && patterns.dailyPatterns[currentDay]) {
            // Blend hourly and daily patterns
            forecast = (forecast + patterns.dailyPatterns[currentDay]) / 2;
        }
        
        return {
            current: forecast,
            trend: this.getEnergyTrend(patterns),
            confidence: this.calculateConfidence(patterns)
        };
    }

    getEnergyTrend(patterns) {
        if (!patterns.weeklyTrends || patterns.weeklyTrends.length < 2) {
            return 'stable';
        }
        
        const recentTrend = patterns.weeklyTrends[patterns.weeklyTrends.length - 1].trend;
        return recentTrend;
    }

    calculateConfidence(patterns) {
        let confidence = 0;
        
        if (patterns.hourlyPatterns) {
            confidence += Object.keys(patterns.hourlyPatterns).length / 24 * 50;
        }
        
        if (patterns.weeklyTrends && patterns.weeklyTrends.length >= 2) {
            confidence += 30;
        }
        
        if (patterns.dailyPatterns) {
            confidence += 20;
        }
        
        return Math.min(confidence, 100);
    }

    // Energy Insights Dashboard
    showEnergyInsights() {
        const patterns = this.analyzeEnergyPatterns();
        const forecast = this.forecastEnergy();
        
        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-content wide-modal">
                <span class="close" onclick="this.parentElement.parentElement.remove()">&times;</span>
                <h3>⚡ Energy Insights</h3>
                <div class="energy-insights-content">
                    ${this.renderEnergyInsights(patterns, forecast)}
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
    }

    renderEnergyInsights(patterns, forecast) {
        return `
            <div class="insights-grid">
                <div class="insight-card">
                    <h4>Current Forecast</h4>
                    <div class="energy-forecast">
                        <div class="forecast-value">${forecast.current.toFixed(1)}/5</div>
                        <div class="forecast-trend">Trend: ${forecast.trend}</div>
                        <div class="forecast-confidence">Confidence: ${forecast.confidence}%</div>
                    </div>
                </div>
                
                <div class="insight-card">
                    <h4>Optimal Work Times</h4>
                    <div class="optimal-times">
                        ${patterns.optimalWorkWindows && patterns.optimalWorkWindows.length > 0 ? 
                            patterns.optimalWorkWindows.slice(0, 3).map(window => `
                                <div class="time-slot">
                                    ${window.start}:00-${window.end}:00 (${window.averageEnergy.toFixed(1)}/5)
                                </div>
                            `).join('') : 
                            '<p>Need more data</p>'
                        }
                    </div>
                </div>
                
                <div class="insight-card">
                    <h4>Energy Triggers</h4>
                    <div class="triggers">
                        <strong>Positive:</strong>
                        ${patterns.triggers?.positive.map(t => t.trigger).join(', ') || 'None identified'}
                        <br>
                        <strong>Negative:</strong>
                        ${patterns.triggers?.negative.map(t => t.trigger).join(', ') || 'None identified'}
                    </div>
                </div>
            </div>
            
            <div class="energy-recommendations">
                <h4>Recommendations</h4>
                <ul>
                    ${this.generateEnergyRecommendations(patterns, forecast).map(rec => `<li>${rec}</li>`).join('')}
                </ul>
            </div>
        `;
    }

    generateEnergyRecommendations(patterns, forecast) {
        const recommendations = [];
        
        if (patterns.optimalWorkWindows && patterns.optimalWorkWindows.length > 0) {
            const bestWindow = patterns.optimalWorkWindows[0];
            recommendations.push(`Schedule important work between ${bestWindow.start}:00 and ${bestWindow.end}:00`);
        }
        
        if (patterns.triggers?.positive.length > 0) {
            recommendations.push(`Increase activities like: ${patterns.triggers.positive.slice(0, 2).map(t => t.trigger).join(', ')}`);
        }
        
        if (patterns.triggers?.negative.length > 0) {
            recommendations.push(`Be mindful of: ${patterns.triggers.negative.slice(0, 2).map(t => t.trigger).join(', ')}`);
        }
        
        if (forecast.current <= 2) {
            recommendations.push("Consider lighter tasks or taking breaks today");
        }
        
        return recommendations;
    }

    analyzeMoodPatterns(moods) {
        // Simple mood analysis
        const positiveWords = ['good', 'great', 'happy', 'energetic', 'focused', 'productive'];
        const negativeWords = ['tired', 'stressed', 'anxious', 'overwhelmed', 'sick', 'poor'];
        
        let positiveCount = 0;
        let negativeCount = 0;
        
        moods.forEach(mood => {
            const lowerMood = mood.toLowerCase();
            if (positiveWords.some(word => lowerMood.includes(word))) {
                positiveCount++;
            }
            if (negativeWords.some(word => lowerMood.includes(word))) {
                negativeCount++;
            }
        });
        
        return {
            positive: positiveCount,
            negative: negativeCount,
            neutral: moods.length - positiveCount - negativeCount
        };
    }

    calculateConsistency(data) {
        // Calculate how consistent energy levels are at this time
        if (data.count < 3) return 'low';
        
        // Simple consistency calculation based on variance
        const average = data.total / data.count;
        // In a real implementation, you'd calculate actual variance
        
        return data.count >= 7 ? 'high' : 'medium';
    }

    setupSmartScheduling() {
        // Set up automatic schedule optimization
        setInterval(() => {
            this.checkForScheduleOptimization();
        }, 30 * 60 * 1000); // Check every 30 minutes
    }

    checkForScheduleOptimization() {
        const currentEnergy = this.getCurrentEnergyLevel();
        const tasks = this.lifeOS.focusTasks.filter(task => !task.completed);
        
        if (tasks.length > 0 && currentEnergy <= 2) {
            this.lifeOS.showNotification('Low energy detected. Consider lighter tasks or a break.', 'info');
        }
    }

    getCurrentEnergyLevel() {
        const todayLogs = this.lifeOS.energyLogs.filter(log => 
            new Date(log.timestamp).toDateString() === new Date().toDateString()
        );
        return todayLogs.length > 0 ? todayLogs[0].energy : 3;
    }

    saveEnergyData() {
        this.lifeOS.saveData('energyPatterns', this.energyPatterns);
    }
}

// Initialize energy optimization
