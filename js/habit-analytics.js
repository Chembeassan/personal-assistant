// Enhanced Habit Analytics Module
export class HabitAnalytics {
    constructor(lifeOS) {
        this.lifeOS = lifeOS;
        this.habitInsights = {};
        
    }

    async init() {
        await this.loadHabitData();
        this.setupHabitEventListeners();
        this.analyzeHabitPatterns();
        this.setupHabitReminders();
    }

    async loadHabitData() {
        this.habitInsights = JSON.parse(localStorage.getItem('lifeOS_habitInsights')) || {};
    }

    setupHabitEventListeners() {
        document.getElementById('view-habit-analytics')?.addEventListener('click', () => this.showHabitAnalytics());
        document.getElementById('optimize-habits')?.addEventListener('click', () => this.optimizeHabitSchedule());
    }

    // Comprehensive Habit Analysis
    analyzeHabitPatterns() {
        const habits = this.lifeOS.habits;
        const analysis = {};

        habits.forEach(habit => {
            const habitAnalysis = {
                successRate: this.calculateHabitSuccessRate(habit),
                consistencyScore: this.calculateConsistencyScore(habit),
                bestPerformanceTime: this.analyzeBestPerformanceTime(habit),
                triggerAnalysis: this.analyzeHabitTriggers(habit),
                difficultyAssessment: this.assessHabitDifficulty(habit),
                improvementRecommendations: this.generateHabitRecommendations(habit)
            };

            analysis[habit.id] = {
                ...habitAnalysis,
                name: habit.name,
                streak: habit.streak
            };
        });

        this.habitInsights = analysis;
        this.saveHabitData();

        return analysis;
    }

    calculateHabitSuccessRate(habit) {
        if (!habit.lastCompleted) return 0;

        const createdDate = new Date(habit.createdAt || new Date().toISOString());
        const daysSinceCreation = Math.ceil((new Date() - createdDate) / (1000 * 60 * 60 * 24));
        const possibleCompletions = Math.min(daysSinceCreation, 90); // Consider max 90 days

        return Math.min((habit.streak / possibleCompletions) * 100, 100);
    }

    calculateConsistencyScore(habit) {
        if (habit.streak < 7) return 'Needs Improvement';
        if (habit.streak < 21) return 'Good';
        if (habit.streak < 60) return 'Excellent';
        return 'Outstanding';
    }

    analyzeBestPerformanceTime(habit) {
        // Analyze when habit is most successfully completed
        // This would use completion timing data in a real implementation
        const energyPatterns = this.lifeOS.modules.energyOptimization?.energyPatterns;
        
        if (energyPatterns?.optimalWorkWindows?.length > 0) {
            const bestWindow = energyPatterns.optimalWorkWindows[0];
            return `Morning (${bestWindow.start}:00-${bestWindow.end}:00)`;
        }
        
        return "Based on your energy patterns";
    }

    analyzeHabitTriggers(habit) {
        // Analyze what triggers habit completion
        const triggers = {
            positive: [],
            challenges: []
        };

        // Simple analysis based on streak patterns
        if (habit.streak >= 21) {
            triggers.positive.push("Well-established routine");
        } else if (habit.streak <= 3) {
            triggers.challenges.push("New habit - needs reinforcement");
        }

        // Check for completion patterns
        if (habit.lastCompleted) {
            const lastCompleted = new Date(habit.lastCompleted);
            const now = new Date();
            const hoursSinceCompletion = (now - lastCompleted) / (1000 * 60 * 60);
            
            if (hoursSinceCompletion > 24) {
                triggers.challenges.push("Missed recent completion");
            }
        }

        return triggers;
    }

    assessHabitDifficulty(habit) {
        // Simple difficulty assessment based on success rate
        const successRate = this.calculateHabitSuccessRate(habit);
        
        if (successRate >= 80) return 'Easy';
        if (successRate >= 60) return 'Moderate';
        if (successRate >= 40) return 'Challenging';
        return 'Difficult';
    }

    generateHabitRecommendations(habit) {
        const recommendations = [];
        const successRate = this.calculateHabitSuccessRate(habit);
        const consistency = this.calculateConsistencyScore(habit);

        if (successRate < 50) {
            recommendations.push("Try habit stacking with an existing routine");
            recommendations.push("Set smaller, more achievable targets");
        }

        if (habit.streak >= 21) {
            recommendations.push("Consider increasing the challenge level");
            recommendations.push("Add accountability through sharing progress");
        }

        if (consistency === 'Needs Improvement') {
            recommendations.push("Use reminders and track daily completion");
            recommendations.push("Focus on building the habit before optimizing");
        }

        // Energy-based recommendations
        const energyAnalysis = this.lifeOS.modules.energyOptimization?.analyzeEnergyPatterns();
        if (energyAnalysis?.optimalWorkWindows) {
            recommendations.push(`Schedule this habit during your high-energy windows`);
        }

        return recommendations.slice(0, 3); // Return top 3 recommendations
    }

    // Habit Optimization
    optimizeHabitSchedule() {
        const habits = this.lifeOS.habits;
        const energyPatterns = this.lifeOS.modules.energyOptimization?.energyPatterns;
        const optimizedSchedule = this.generateOptimalHabitSchedule(habits, energyPatterns);
        
        this.displayOptimizedSchedule(optimizedSchedule);
    }

    generateOptimalHabitSchedule(habits, energyPatterns) {
        const schedule = [];
        const optimalWindows = energyPatterns?.optimalWorkWindows || [];

        habits.forEach(habit => {
            const habitAnalysis = this.habitInsights[habit.id];
            const optimalTime = this.findOptimalHabitTime(habit, optimalWindows);
            
            schedule.push({
                habit: habit.name,
                optimalTime: optimalTime,
                difficulty: habitAnalysis?.difficultyAssessment || 'Moderate',
                energyRequired: this.estimateHabitEnergyRequirement(habit),
                recommendations: habitAnalysis?.improvementRecommendations || []
            });
        });

        return schedule.sort((a, b) => {
            // Sort by difficulty (easier habits first) and energy requirement
            const difficultyOrder = { 'Easy': 1, 'Moderate': 2, 'Challenging': 3, 'Difficult': 4 };
            return difficultyOrder[a.difficulty] - difficultyOrder[b.difficulty];
        });
    }

    findOptimalHabitTime(habit, optimalWindows) {
        if (optimalWindows.length === 0) {
            return "Morning (default)";
        }

        const habitEnergy = this.estimateHabitEnergyRequirement(habit);
        
        if (habitEnergy === 'high' && optimalWindows.length > 0) {
            const bestWindow = optimalWindows[0];
            return `${bestWindow.start}:00-${bestWindow.end}:00`;
        } else if (habitEnergy === 'low') {
            // Low energy habits can be scheduled in less optimal times
            return "Flexible - low energy requirement";
        }

        return "Based on your schedule";
    }

    estimateHabitEnergyRequirement(habit) {
        // Simple estimation based on habit type and complexity
        const highEnergyHabits = ['exercise', 'workout', 'study', 'deep work'];
        const lowEnergyHabits = ['meditate', 'read', 'journal', 'plan'];
        
        const habitName = habit.name.toLowerCase();
        
        if (highEnergyHabits.some(keyword => habitName.includes(keyword))) {
            return 'high';
        } else if (lowEnergyHabits.some(keyword => habitName.includes(keyword))) {
            return 'low';
        }
        
        return 'medium';
    }

    displayOptimizedSchedule(schedule) {
        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-content wide-modal">
                <span class="close" onclick="this.parentElement.parentElement.remove()">&times;</span>
                <h3>📊 Optimized Habit Schedule</h3>
                <div class="habit-schedule-content">
                    ${this.renderHabitSchedule(schedule)}
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
    }

    renderHabitSchedule(schedule) {
        return `
            <div class="habit-schedule-grid">
                ${schedule.map(item => `
                    <div class="habit-schedule-item difficulty-${item.difficulty.toLowerCase()}">
                        <div class="habit-name">${item.habit}</div>
                        <div class="schedule-time">⏰ ${item.optimalTime}</div>
                        <div class="energy-level">⚡ ${item.energyRequired} energy</div>
                        <div class="difficulty-badge">${item.difficulty}</div>
                        <div class="habit-recommendations">
                            ${item.recommendations.map(rec => `<div class="recommendation">• ${rec}</div>`).join('')}
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    }

    // Streak Analysis and Motivation
    analyzeStreakPatterns() {
        const habits = this.lifeOS.habits;
        const streakAnalysis = {
            totalStreaks: habits.reduce((sum, habit) => sum + habit.streak, 0),
            averageStreak: this.calculateAverageStreak(habits),
            longestStreak: this.findLongestStreak(habits),
            mostConsistentHabit: this.findMostConsistentHabit(habits),
            streakMilestones: this.identifyStreakMilestones(habits)
        };

        return streakAnalysis;
    }

    calculateAverageStreak(habits) {
        if (habits.length === 0) return 0;
        return habits.reduce((sum, habit) => sum + habit.streak, 0) / habits.length;
    }

    findLongestStreak(habits) {
        if (habits.length === 0) return null;
        
        const longest = habits.reduce((max, habit) => 
            habit.streak > max.streak ? habit : max, 
        { streak: 0, name: '' });
        
        return longest.streak > 0 ? longest : null;
    }

    findMostConsistentHabit(habits) {
        if (habits.length === 0) return null;
        
        const mostConsistent = habits.reduce((most, habit) => {
            const consistency = this.calculateConsistencyScore(habit);
            const consistencyValue = { 'Needs Improvement': 1, 'Good': 2, 'Excellent': 3, 'Outstanding': 4 };
            return consistencyValue[consistency] > consistencyValue[this.calculateConsistencyScore(most)] ? habit : most;
        }, habits[0]);
        
        return mostConsistent;
    }

    identifyStreakMilestones(habits) {
        const milestones = [];
        
        habits.forEach(habit => {
            if (habit.streak >= 7) milestones.push(`${habit.name}: 1 week streak!`);
            if (habit.streak >= 21) milestones.push(`${habit.name}: 3 weeks - habit forming!`);
            if (habit.streak >= 60) milestones.push(`${habit.name}: 2 months - excellent consistency!`);
            if (habit.streak >= 90) milestones.push(`${habit.name}: 3 months - habit mastered!`);
        });
        
        return milestones;
    }

    // Habit Completion Forecasting
    forecastHabitSuccess(habit) {
        const successRate = this.calculateHabitSuccessRate(habit);
        const consistency = this.calculateConsistencyScore(habit);
        
        let forecast = 'Uncertain';
        let confidence = 50;
        
        if (successRate >= 80 && consistency === 'Excellent') {
            forecast = 'High success likelihood';
            confidence = 90;
        } else if (successRate >= 60 && consistency === 'Good') {
            forecast = 'Good success likelihood';
            confidence = 75;
        } else if (successRate >= 40) {
            forecast = 'Moderate success likelihood';
            confidence = 60;
        } else {
            forecast = 'Needs improvement';
            confidence = 40;
        }
        
        return {
            forecast,
            confidence,
            factors: this.identifySuccessFactors(habit)
        };
    }

    identifySuccessFactors(habit) {
        const factors = [];
        const analysis = this.habitInsights[habit.id];
        
        if (analysis?.successRate >= 70) {
            factors.push("Strong current performance");
        }
        
        if (habit.streak >= 14) {
            factors.push("Established routine");
        }
        
        if (analysis?.difficultyAssessment === 'Easy') {
            factors.push("Low difficulty level");
        }
        
        const triggers = analysis?.triggerAnalysis;
        if (triggers?.positive.length > triggers?.challenges.length) {
            factors.push("More positive than challenging triggers");
        }
        
        return factors;
    }

    // Habit Analytics Dashboard
    showHabitAnalytics() {
        const analysis = this.analyzeHabitPatterns();
        const streakAnalysis = this.analyzeStreakPatterns();
        
        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-content wide-modal">
                <span class="close" onclick="this.parentElement.parentElement.remove()">&times;</span>
                <h3>📈 Habit Analytics</h3>
                <div class="habit-analytics-content">
                    ${this.renderHabitAnalytics(analysis, streakAnalysis)}
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
    }

    renderHabitAnalytics(analysis, streakAnalysis) {
        return `
            <div class="analytics-section">
                <h4>📊 Overall Habit Performance</h4>
                <div class="stats-grid">
                    <div class="stat-card">
                        <div class="stat-value">${streakAnalysis.totalStreaks}</div>
                        <div class="stat-label">Total Streak Days</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-value">${streakAnalysis.averageStreak.toFixed(1)}</div>
                        <div class="stat-label">Average Streak</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-value">${streakAnalysis.longestStreak ? streakAnalysis.longestStreak.streak : 0}</div>
                        <div class="stat-label">Longest Streak</div>
                    </div>
                </div>
            </div>
            
            <div class="analytics-section">
                <h4>🎯 Habit-by-Habit Analysis</h4>
                <div class="habits-analysis-grid">
                    ${Object.values(analysis).map(habit => `
                        <div class="habit-analysis-card">
                            <h5>${habit.name}</h5>
                            <div class="habit-stats">
                                <span class="streak">${habit.streak} days</span>
                                <span class="success-rate">${habit.successRate.toFixed(0)}% success</span>
                                <span class="consistency ${habit.consistencyScore.toLowerCase()}">${habit.consistencyScore}</span>
                            </div>
                            <div class="recommendations">
                                ${habit.improvementRecommendations.map(rec => 
                                    `<div class="recommendation">• ${rec}</div>`
                                ).join('')}
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
            
            ${streakAnalysis.streakMilestones.length > 0 ? `
            <div class="analytics-section">
                <h4>🏆 Recent Milestones</h4>
                <div class="milestones-list">
                    ${streakAnalysis.streakMilestones.map(milestone => 
                        `<div class="milestone">🎉 ${milestone}</div>`
                    ).join('')}
                </div>
            </div>
            ` : ''}
        `;
    }

    // Habit Reminder System
    setupHabitReminders() {
        // Set up intelligent habit reminders
        setInterval(() => {
            this.checkHabitReminders();
        }, 60 * 60 * 1000); // Check every hour
    }

    checkHabitReminders() {
        const now = new Date();
        const habits = this.lifeOS.habits;
        
        habits.forEach(habit => {
            if (!habit.completed && this.shouldRemindHabit(habit, now)) {
                this.sendHabitReminder(habit);
            }
        });
    }

    shouldRemindHabit(habit, currentTime) {
        // Don't remind completed habits
        if (habit.completed) return false;
        
        // Don't remind too frequently
        const lastReminder = habit.lastReminder ? new Date(habit.lastReminder) : null;
        if (lastReminder && (currentTime - lastReminder) < 4 * 60 * 60 * 1000) {
            return false; // Don't remind within 4 hours
        }
        
        // Check if it's a good time based on energy patterns
        const currentHour = currentTime.getHours();
        const energyPatterns = this.lifeOS.modules.energyOptimization?.energyPatterns;
        
        if (energyPatterns?.hourlyPatterns?.[currentHour]) {
            const currentEnergy = energyPatterns.hourlyPatterns[currentHour].averageEnergy;
            const habitEnergy = this.estimateHabitEnergyRequirement(habit);
            
            // Only remind if energy level matches habit requirement
            if (habitEnergy === 'high' && currentEnergy >= 3.5) return true;
            if (habitEnergy === 'medium' && currentEnergy >= 2.5) return true;
            if (habitEnergy === 'low') return true; // Low energy habits can be done anytime
        }
        
        return false;
    }

    sendHabitReminder(habit) {
        // Update last reminder time
        habit.lastReminder = new Date().toISOString();
        this.lifeOS.saveData('habits', this.lifeOS.habits);
        
        // Show notification
        const message = `Remember to complete: ${habit.name}`;
        this.lifeOS.showNotification(message, 'info');
        
        // If mobile features are available, send push notification
        if (this.lifeOS.modules.mobile) {
            this.lifeOS.modules.mobile.sendLocalNotification('Habit Reminder', {
                body: message,
                icon: '/icon.png'
            });
        }
    }

    // Habit Challenge System
    createHabitChallenge(habitId, targetStreak) {
        const habit = this.lifeOS.habits.find(h => h.id === habitId);
        if (!habit) return;

        const challenge = {
            id: Date.now(),
            habitId: habitId,
            targetStreak: targetStreak,
            startDate: new Date().toISOString(),
            currentStreak: habit.streak,
            completed: false
        };

        this.habitInsights.challenges = this.habitInsights.challenges || [];
        this.habitInsights.challenges.push(challenge);
        this.saveHabitData();

        this.lifeOS.showNotification(`Challenge created: ${targetStreak}-day streak for ${habit.name}`, 'success');
    }

    checkChallengeProgress() {
        const challenges = this.habitInsights.challenges || [];
        
        challenges.forEach(challenge => {
            if (!challenge.completed) {
                const habit = this.lifeOS.habits.find(h => h.id === challenge.habitId);
                if (habit && habit.streak >= challenge.targetStreak) {
                    this.completeChallenge(challenge);
                }
            }
        });
    }

    completeChallenge(challenge) {
        challenge.completed = true;
        challenge.completedDate = new Date().toISOString();
        
        const habit = this.lifeOS.habits.find(h => h.id === challenge.habitId);
        if (habit) {
            this.lifeOS.showNotification(
                `🎉 Challenge completed! ${habit.name} reached ${challenge.targetStreak} days!`,
                'success'
            );
        }
        
        this.saveHabitData();
    }

    saveHabitData() {
        this.lifeOS.saveData('habitInsights', this.habitInsights);
    }
}

// Initialize habit analytics
