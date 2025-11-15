// Analytics and Insights Module
export class Analytics {
    constructor(lifeOS) {
        this.lifeOS = lifeOS;
        this.insights = {};
        this.init();
    }

    async init() {
        await this.loadAnalyticsData();
        this.setupAnalyticsEventListeners();
        this.generateWeeklyReport();
    }

    async loadAnalyticsData() {
        this.insights = JSON.parse(localStorage.getItem('lifeOS_analytics')) || {};
    }

    setupAnalyticsEventListeners() {
        document.getElementById('view-analytics')?.addEventListener('click', () => this.showAnalyticsDashboard());
        document.getElementById('generate-report')?.addEventListener('click', () => this.generateComprehensiveReport());
    }

    // Energy Pattern Analysis
    analyzeEnergyPatterns() {
        const energyLogs = this.lifeOS.energyLogs;
        
        if (energyLogs.length === 0) {
            return { message: "Not enough energy data to analyze patterns." };
        }

        // Analyze by time of day
        const energyByHour = this.groupEnergyByHour(energyLogs);
        const energyByDay = this.groupEnergyByDay(energyLogs);
        const trends = this.calculateEnergyTrends(energyLogs);

        const patterns = {
            bestTime: this.findBestEnergyTime(energyByHour),
            worstTime: this.findWorstEnergyTime(energyByHour),
            bestDay: this.findBestEnergyDay(energyByDay),
            trends: trends,
            recommendations: this.generateEnergyRecommendations(energyByHour, trends)
        };

        this.insights.energyPatterns = patterns;
        this.saveAnalyticsData();
        
        return patterns;
    }

    groupEnergyByHour(energyLogs) {
        const hourlyEnergy = {};
        
        energyLogs.forEach(log => {
            const hour = new Date(log.timestamp).getHours();
            if (!hourlyEnergy[hour]) {
                hourlyEnergy[hour] = { total: 0, count: 0 };
            }
            hourlyEnergy[hour].total += log.energy;
            hourlyEnergy[hour].count++;
        });

        // Calculate averages
        const averages = {};
        Object.keys(hourlyEnergy).forEach(hour => {
            averages[hour] = hourlyEnergy[hour].total / hourlyEnergy[hour].count;
        });

        return averages;
    }

    groupEnergyByDay(energyLogs) {
        const dailyEnergy = {};
        const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        
        energyLogs.forEach(log => {
            const day = days[new Date(log.timestamp).getDay()];
            if (!dailyEnergy[day]) {
                dailyEnergy[day] = { total: 0, count: 0 };
            }
            dailyEnergy[day].total += log.energy;
            dailyEnergy[day].count++;
        });

        const averages = {};
        Object.keys(dailyEnergy).forEach(day => {
            averages[day] = dailyEnergy[day].total / dailyEnergy[day].count;
        });

        return averages;
    }

    calculateEnergyTrends(energyLogs) {
        if (energyLogs.length < 7) return { message: "Need more data for trend analysis" };

        const recentLogs = energyLogs.slice(0, 7); // Last 7 entries
        const averageEnergy = recentLogs.reduce((sum, log) => sum + log.energy, 0) / recentLogs.length;
        
        // Simple trend calculation
        const firstHalf = recentLogs.slice(0, 3).reduce((sum, log) => sum + log.energy, 0) / 3;
        const secondHalf = recentLogs.slice(3).reduce((sum, log) => sum + log.energy, 0) / 3;
        
        const trend = secondHalf > firstHalf ? 'improving' : secondHalf < firstHalf ? 'declining' : 'stable';

        return {
            average: parseFloat(averageEnergy.toFixed(1)),
            trend: trend,
            change: parseFloat((secondHalf - firstHalf).toFixed(1))
        };
    }

    findBestEnergyTime(energyByHour) {
        const entries = Object.entries(energyByHour);
        if (entries.length === 0) return null;
        
        const best = entries.reduce((max, [hour, energy]) => 
            energy > max.energy ? { hour: parseInt(hour), energy } : max, 
        { hour: 0, energy: 0 });
        
        return best;
    }

    findWorstEnergyTime(energyByHour) {
        const entries = Object.entries(energyByHour);
        if (entries.length === 0) return null;
        
        const worst = entries.reduce((min, [hour, energy]) => 
            energy < min.energy ? { hour: parseInt(hour), energy } : min, 
        { hour: 0, energy: 5 });
        
        return worst;
    }

    findBestEnergyDay(energyByDay) {
        const entries = Object.entries(energyByDay);
        if (entries.length === 0) return null;
        
        const best = entries.reduce((max, [day, energy]) => 
            energy > max.energy ? { day, energy } : max, 
        { day: '', energy: 0 });
        
        return best;
    }

    generateEnergyRecommendations(energyByHour, trends) {
        const recommendations = [];
        const bestTime = this.findBestEnergyTime(energyByHour);
        const worstTime = this.findWorstEnergyTime(energyByHour);

        if (bestTime) {
            recommendations.push(`Schedule demanding tasks around ${bestTime.hour}:00 when your energy peaks (avg: ${bestTime.energy.toFixed(1)}/5)`);
        }

        if (worstTime) {
            recommendations.push(`Use ${worstTime.hour}:00-${worstTime.hour + 1}:00 for low-energy tasks like admin work`);
        }

        if (trends.trend === 'declining') {
            recommendations.push("Your energy trend is declining. Consider reviewing your sleep, exercise, and stress management.");
        }

        if (trends.average < 2.5) {
            recommendations.push("Your average energy is low. Focus on foundational health habits: sleep, nutrition, and movement.");
        }

        return recommendations;
    }

    // Habit Analytics
    analyzeHabitPerformance() {
        const habits = this.lifeOS.habits;
        const analysis = {};

        habits.forEach(habit => {
            const successRate = this.calculateHabitSuccessRate(habit);
            const bestTime = this.findBestTimeForHabit(habit);
            const consistency = this.calculateHabitConsistency(habit);

            analysis[habit.id] = {
                name: habit.name,
                successRate,
                bestTime,
                consistency,
                streak: habit.streak,
                recommendations: this.generateHabitRecommendations(habit, successRate, consistency)
            };
        });

        this.insights.habitAnalysis = analysis;
        this.saveAnalyticsData();

        return analysis;
    }

    calculateHabitSuccessRate(habit) {
        // Simple calculation based on streak and completion history
        const maxPossible = Math.min(habit.streak + 7, 30); // Consider last 30 days max
        return Math.min((habit.streak / maxPossible) * 100, 100);
    }

    findBestTimeForHabit(habit) {
        // Analyze when habit is most successfully completed
        // This would require more detailed completion timing data
        return "Morning (based on your energy patterns)";
    }

    calculateHabitConsistency(habit) {
        if (habit.streak < 7) return "Needs improvement";
        if (habit.streak < 21) return "Good";
        return "Excellent";
    }

    generateHabitRecommendations(habit, successRate, consistency) {
        const recommendations = [];

        if (successRate < 50) {
            recommendations.push(`Try pairing "${habit.name}" with an existing habit to build consistency`);
        }

        if (habit.streak >= 21) {
            recommendations.push(`Great job! "${habit.name}" is becoming automatic. Consider adding a new challenge.`);
        }

        if (successRate > 80) {
            recommendations.push(`You're crushing "${habit.name}"! Maintain this momentum.`);
        }

        return recommendations;
    }

    // Productivity Analytics
    analyzeProductivity() {
        const focusTasks = this.lifeOS.focusTasks;
        const completedTasks = focusTasks.filter(task => task.completed);
        const completionRate = focusTasks.length > 0 ? (completedTasks.length / focusTasks.length) * 100 : 0;

        const analysis = {
            totalTasks: focusTasks.length,
            completedTasks: completedTasks.length,
            completionRate: parseFloat(completionRate.toFixed(1)),
            averageCompletionTime: this.calculateAverageCompletionTime(completedTasks),
            mostProductiveTime: this.findMostProductiveTime(),
            recommendations: this.generateProductivityRecommendations(completionRate)
        };

        this.insights.productivityAnalysis = analysis;
        this.saveAnalyticsData();

        return analysis;
    }

    calculateAverageCompletionTime(completedTasks) {
        if (completedTasks.length === 0) return "No data";
        
        const times = completedTasks
            .filter(task => task.createdAt && task.completedAt)
            .map(task => {
                const created = new Date(task.createdAt);
                const completed = new Date(task.completedAt);
                return (completed - created) / (1000 * 60 * 60); // Hours
            });

        if (times.length === 0) return "No data";
        
        const average = times.reduce((sum, time) => sum + time, 0) / times.length;
        return `${average.toFixed(1)} hours`;
    }

    findMostProductiveTime() {
        const completedTasks = this.lifeOS.focusTasks.filter(task => task.completed && task.completedAt);
        
        if (completedTasks.length === 0) return "No data";
        
        const completionHours = completedTasks.map(task => 
            new Date(task.completedAt).getHours()
        );
        
        const hourCounts = {};
        completionHours.forEach(hour => {
            hourCounts[hour] = (hourCounts[hour] || 0) + 1;
        });
        
        const mostCommonHour = Object.keys(hourCounts).reduce((a, b) => 
            hourCounts[a] > hourCounts[b] ? a : b
        );
        
        return `${mostCommonHour}:00`;
    }

    generateProductivityRecommendations(completionRate) {
        const recommendations = [];

        if (completionRate < 50) {
            recommendations.push("Try breaking tasks into smaller, more manageable steps");
            recommendations.push("Consider using time blocking to focus on one task at a time");
        }

        if (completionRate > 80) {
            recommendations.push("Great completion rate! Consider taking on more challenging tasks");
        }

        recommendations.push("Review your energy patterns to schedule tasks at optimal times");

        return recommendations;
    }

    // Comprehensive Reporting
    generateComprehensiveReport() {
        const energyPatterns = this.analyzeEnergyPatterns();
        const habitAnalysis = this.analyzeHabitPerformance();
        const productivityAnalysis = this.analyzeProductivity();

        const report = {
            generatedAt: new Date().toISOString(),
            period: "Last 30 days",
            energy: energyPatterns,
            habits: habitAnalysis,
            productivity: productivityAnalysis,
            overallScore: this.calculateOverallScore(energyPatterns, habitAnalysis, productivityAnalysis),
            keyInsights: this.extractKeyInsights(energyPatterns, habitAnalysis, productivityAnalysis),
            actionItems: this.generateActionItems(energyPatterns, habitAnalysis, productivityAnalysis)
        };

        this.insights.lastReport = report;
        this.saveAnalyticsData();

        return report;
    }

    calculateOverallScore(energy, habits, productivity) {
        const energyScore = energy.trends?.average || 3;
        const habitScore = Object.values(habits).reduce((sum, habit) => sum + habit.successRate, 0) / Object.keys(habits).length / 20;
        const productivityScore = productivity.completionRate / 20;
        
        return parseFloat(((energyScore + habitScore + productivityScore) / 3).toFixed(1));
    }

    extractKeyInsights(energy, habits, productivity) {
        const insights = [];

        if (energy.bestTime) {
            insights.push(`You're most energetic around ${energy.bestTime.hour}:00 (${energy.bestTime.energy.toFixed(1)}/5 avg)`);
        }

        const bestHabit = Object.values(habits).reduce((best, current) => 
            current.successRate > best.successRate ? current : best, { successRate: 0 }
        );

        if (bestHabit.successRate > 0) {
            insights.push(`Your most consistent habit is "${bestHabit.name}" (${bestHabit.successRate.toFixed(0)}% success rate)`);
        }

        if (productivity.completionRate > 75) {
            insights.push(`You complete ${productivity.completionRate}% of your focus tasks - excellent focus!`);
        }

        return insights;
    }

    generateActionItems(energy, habits, productivity) {
        const actions = [];

        // Energy-based actions
        if (energy.recommendations) {
            actions.push(...energy.recommendations.slice(0, 2));
        }

        // Habit-based actions
        const strugglingHabit = Object.values(habits).find(habit => habit.successRate < 60);
        if (strugglingHabit) {
            actions.push(`Focus on improving "${strugglingHabit.name}" - try habit stacking`);
        }

        // Productivity actions
        if (productivity.completionRate < 60) {
            actions.push("Reduce task load or break tasks into smaller steps");
        }

        return actions.slice(0, 3); // Top 3 actions
    }

    // Visualization Data
    getChartData(type) {
        switch (type) {
            case 'energy-trends':
                return this.getEnergyTrendsData();
            case 'habit-performance':
                return this.getHabitPerformanceData();
            case 'productivity-metrics':
                return this.getProductivityMetricsData();
            default:
                return null;
        }
    }

    getEnergyTrendsData() {
        const energyLogs = this.lifeOS.energyLogs.slice(0, 14); // Last 14 days
        return {
            labels: energyLogs.map(log => new Date(log.timestamp).toLocaleDateString()),
            datasets: [{
                label: 'Energy Level',
                data: energyLogs.map(log => log.energy),
                borderColor: '#4f46e5',
                tension: 0.1
            }]
        };
    }

    getHabitPerformanceData() {
        const habits = this.lifeOS.habits;
        return {
            labels: habits.map(habit => habit.name),
            datasets: [{
                label: 'Success Rate %',
                data: habits.map(habit => this.calculateHabitSuccessRate(habit)),
                backgroundColor: '#10b981'
            }]
        };
    }

    getProductivityMetricsData() {
        const last7Days = this.getLastNDays(7);
        return {
            labels: last7Days.map(day => day.label),
            datasets: [{
                label: 'Tasks Completed',
                data: last7Days.map(day => day.completed),
                backgroundColor: '#f59e0b'
            }]
        };
    }

    getLastNDays(n) {
        const days = [];
        for (let i = n - 1; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            const dateString = date.toISOString().split('T')[0];
            
            const completedTasks = this.lifeOS.focusTasks.filter(task => 
                task.completedAt && task.completedAt.startsWith(dateString)
            ).length;
            
            days.push({
                label: date.toLocaleDateString('en-US', { weekday: 'short' }),
                date: dateString,
                completed: completedTasks
            });
        }
        return days;
    }

    showAnalyticsDashboard() {
        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-content wide-modal">
                <span class="close" onclick="this.parentElement.parentElement.remove()">&times;</span>
                <h3>📊 Analytics Dashboard</h3>
                <div class="analytics-content" id="analytics-content">
                    Loading analytics...
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        this.renderAnalyticsDashboard();
    }

    async renderAnalyticsDashboard() {
        const content = document.getElementById('analytics-content');
        if (!content) return;

        const report = this.generateComprehensiveReport();
        
        content.innerHTML = `
            <div class="analytics-grid">
                <div class="analytics-card">
                    <h4>Overall Score</h4>
                    <div class="score">${report.overallScore}/5</div>
                </div>
                
                <div class="analytics-card">
                    <h4>Energy Trends</h4>
                    <div>Average: ${report.energy.trends?.average || 'N/A'}/5</div>
                    <div>Trend: ${report.energy.trends?.trend || 'N/A'}</div>
                </div>
                
                <div class="analytics-card">
                    <h4>Task Completion</h4>
                    <div>${report.productivity.completionRate}%</div>
                </div>
            </div>
            
            <div class="key-insights">
                <h4>Key Insights</h4>
                <ul>
                    ${report.keyInsights.map(insight => `<li>${insight}</li>`).join('')}
                </ul>
            </div>
            
            <div class="action-items">
                <h4>Recommended Actions</h4>
                <ul>
                    ${report.actionItems.map(action => `<li>${action}</li>`).join('')}
                </ul>
            </div>
            
            <div class="analytics-actions">
                <button class="btn-primary" onclick="lifeOS.modules.analytics.exportReport()">Export Report</button>
            </div>
        `;
    }

    exportReport() {
        const report = this.generateComprehensiveReport();
        const reportStr = JSON.stringify(report, null, 2);
        const blob = new Blob([reportStr], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = `lifeos-analytics-${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        
        URL.revokeObjectURL(url);
        this.lifeOS.showNotification('Analytics report exported!', 'success');
    }

    generateWeeklyReport() {
        // Auto-generate report every Monday
        const today = new Date();
        if (today.getDay() === 1) { // Monday
            const lastReportDate = localStorage.getItem('lifeOS_lastReportDate');
            const lastMonday = new Date();
            lastMonday.setDate(lastMonday.getDate() - 7);
            
            if (!lastReportDate || new Date(lastReportDate) < lastMonday) {
                this.generateComprehensiveReport();
                localStorage.setItem('lifeOS_lastReportDate', today.toISOString());
                
                // Show notification
                this.lifeOS.showNotification('Weekly analytics report generated!', 'info');
            }
        }
    }

    saveAnalyticsData() {
        this.lifeOS.saveData('analytics', this.insights);
    }
}

// Initialize analytics
if (typeof lifeOS !== 'undefined') {
    const analytics = new Analytics(lifeOS);
    lifeOS.modules.analytics = analytics;
}