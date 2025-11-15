// Enhanced Project Management Module
export class ProjectManagement {
    constructor(lifeOS) {
        this.lifeOS = lifeOS;
        this.projectTemplates = {};
        
    }

    async init() {
        await this.loadProjectTemplates();
        this.setupProjectEventListeners();
        this.setupDependencyTracking();
    }

    async loadProjectTemplates() {
        this.projectTemplates = JSON.parse(localStorage.getItem('lifeOS_projectTemplates')) || this.getDefaultTemplates();
    }

    getDefaultTemplates() {
        return {
            'learning-project': {
                name: 'Learning Project',
                phases: [
                    {
                        name: 'Research & Planning',
                        tasks: [
                            'Define learning objectives',
                            'Research available resources',
                            'Create learning schedule',
                            'Set up learning environment'
                        ]
                    },
                    {
                        name: 'Foundation Building', 
                        tasks: [
                            'Learn basic concepts',
                            'Complete beginner exercises',
                            'Build simple projects',
                            'Review and reinforce learning'
                        ]
                    },
                    {
                        name: 'Advanced Application',
                        tasks: [
                            'Work on complex projects',
                            'Solve challenging problems', 
                            'Apply knowledge creatively',
                            'Teach others what you learned'
                        ]
                    },
                    {
                        name: 'Mastery & Integration',
                        tasks: [
                            'Create portfolio projects',
                            'Document learning journey',
                            'Identify next learning goals',
                            'Integrate skills into workflow'
                        ]
                    }
                ],
                tags: ['learning', 'education', 'skill-development'],
                estimatedTime: '3 months'
            },
            'product-launch': {
                name: 'Product Launch',
                phases: [
                    {
                        name: 'Concept & Validation',
                        tasks: [
                            'Define product vision',
                            'Conduct market research',
                            'Validate product idea',
                            'Create initial prototype'
                        ]
                    },
                    {
                        name: 'Development',
                        tasks: [
                            'Build MVP',
                            'Test with users',
                            'Iterate based on feedback', 
                            'Prepare for launch'
                        ]
                    },
                    {
                        name: 'Launch Preparation',
                        tasks: [
                            'Create marketing materials',
                            'Set up distribution channels',
                            'Prepare support systems',
                            'Plan launch campaign'
                        ]
                    },
                    {
                        name: 'Post-Launch',
                        tasks: [
                            'Monitor performance',
                            'Gather user feedback',
                            'Plan next iterations',
                            'Scale operations'
                        ]
                    }
                ],
                tags: ['business', 'product', 'launch'],
                estimatedTime: '6 months'
            }
        };
    }

    setupProjectEventListeners() {
        document.getElementById('use-template')?.addEventListener('click', () => this.showTemplateSelector());
        document.getElementById('create-gantt')?.addEventListener('click', () => this.generateGanttChart());
        document.getElementById('calculate-critical-path')?.addEventListener('click', () => this.calculateCriticalPath());
    }

    setupDependencyTracking() {
        // Initialize dependency tracking for existing projects
        this.lifeOS.projects.forEach(project => {
            if (!project.dependencies) {
                project.dependencies = [];
            }
            if (!project.milestones) {
                project.milestones = [];
            }
        });
    }

    // Enhanced Project Creation with Templates
    createProjectFromTemplate(templateKey, customName = null) {
        const template = this.projectTemplates[templateKey];
        if (!template) {
            this.lifeOS.showNotification('Template not found', 'error');
            return;
        }

        const project = {
            id: Date.now(),
            name: customName || template.name,
            description: `Project created from ${template.name} template`,
            template: templateKey,
            phases: JSON.parse(JSON.stringify(template.phases)), // Deep clone
            tags: [...template.tags],
            status: 'active',
            createdAt: new Date().toISOString(),
            dependencies: [],
            milestones: this.generateDefaultMilestones(template.phases),
            energyRequired: 'medium',
            timeRequired: template.estimatedTime,
            progress: 0
        };

        this.lifeOS.projects.push(project);
        this.lifeOS.saveData('projects', this.lifeOS.projects);
        this.lifeOS.renderProjects();
        
        this.lifeOS.showNotification(`Project "${project.name}" created from template`, 'success');
        return project;
    }

    generateDefaultMilestones(phases) {
        const milestones = [];
        let startDate = new Date();
        
        phases.forEach((phase, index) => {
            const milestoneDate = new Date(startDate);
            // Estimate 2 weeks per phase for default timeline
            milestoneDate.setDate(milestoneDate.getDate() + (index + 1) * 14);
            
            milestones.push({
                name: `Complete ${phase.name}`,
                dueDate: milestoneDate.toISOString(),
                completed: false,
                phase: index
            });
        });
        
        return milestones;
    }

    showTemplateSelector() {
        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-content">
                <span class="close" onclick="this.parentElement.parentElement.remove()">&times;</span>
                <h3>Choose Project Template</h3>
                <div class="templates-grid" id="templates-grid">
                    ${this.renderTemplates()}
                </div>
                <div class="form-actions">
                    <button class="btn-secondary" onclick="this.parentElement.parentElement.parentElement.remove()">Cancel</button>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
    }

    renderTemplates() {
        return Object.keys(this.projectTemplates).map(templateKey => {
            const template = this.projectTemplates[templateKey];
            return `
                <div class="template-card" onclick="lifeOS.modules.projectManagement.selectTemplate('${templateKey}')">
                    <h4>${template.name}</h4>
                    <p>${template.phases.length} phases</p>
                    <p>Estimated: ${template.estimatedTime}</p>
                    <div class="template-tags">
                        ${template.tags.map(tag => `<span class="tag">${tag}</span>`).join('')}
                    </div>
                </div>
            `;
        }).join('');
    }

    selectTemplate(templateKey) {
        const template = this.projectTemplates[templateKey];
        const projectName = prompt(`Enter project name (or use default: ${template.name}):`, template.name);
        
        if (projectName !== null) {
            this.createProjectFromTemplate(templateKey, projectName);
            document.querySelector('.modal').remove();
        }
    }

    // Dependency Management
    addDependency(projectId, dependsOnId, description) {
        const project = this.lifeOS.projects.find(p => p.id === projectId);
        if (!project) return;

        const dependency = {
            id: Date.now(),
            dependsOn: dependsOnId,
            description: description,
            createdAt: new Date().toISOString()
        };

        project.dependencies.push(dependency);
        this.lifeOS.saveData('projects', this.lifeOS.projects);
        
        this.lifeOS.showNotification('Dependency added', 'success');
    }

    removeDependency(projectId, dependencyId) {
        const project = this.lifeOS.projects.find(p => p.id === projectId);
        if (!project) return;

        project.dependencies = project.dependencies.filter(d => d.id !== dependencyId);
        this.lifeOS.saveData('projects', this.lifeOS.projects);
        
        this.lifeOS.showNotification('Dependency removed', 'success');
    }

    checkDependencies(projectId) {
        const project = this.lifeOS.projects.find(p => p.id === projectId);
        if (!project || !project.dependencies) return { satisfied: true, blocking: [] };

        const blocking = [];
        
        project.dependencies.forEach(dependency => {
            const dependentProject = this.lifeOS.projects.find(p => p.id === dependency.dependsOn);
            if (dependentProject && dependentProject.status !== 'completed') {
                blocking.push({
                    dependency: dependency,
                    project: dependentProject
                });
            }
        });

        return {
            satisfied: blocking.length === 0,
            blocking: blocking
        };
    }

    // Gantt Chart Generation
    generateGanttChart(projectId = null) {
        const projects = projectId ? 
            [this.lifeOS.projects.find(p => p.id === projectId)] : 
            this.lifeOS.projects.filter(p => p.status === 'active');
        
        const ganttData = this.prepareGanttData(projects);
        this.displayGanttChart(ganttData);
    }

    prepareGanttData(projects) {
        const tasks = [];
        
        projects.forEach(project => {
            // Add project as a summary task
            tasks.push({
                id: `project-${project.id}`,
                name: project.name,
                start: project.createdAt,
                end: this.calculateProjectEndDate(project),
                progress: project.progress || 0,
                type: 'project'
            });

            // Add milestones
            if (project.milestones) {
                project.milestones.forEach(milestone => {
                    tasks.push({
                        id: `milestone-${milestone.id || milestone.name}`,
                        name: milestone.name,
                        start: milestone.dueDate,
                        end: milestone.dueDate,
                        progress: milestone.completed ? 100 : 0,
                        type: 'milestone',
                        parent: `project-${project.id}`
                    });
                });
            }

            // Add phases
            if (project.phases) {
                project.phases.forEach((phase, index) => {
                    const phaseStart = this.calculatePhaseStartDate(project, index);
                    const phaseEnd = this.calculatePhaseEndDate(project, index);
                    
                    tasks.push({
                        id: `phase-${project.id}-${index}`,
                        name: phase.name,
                        start: phaseStart,
                        end: phaseEnd,
                        progress: this.calculatePhaseProgress(project, index),
                        type: 'phase',
                        parent: `project-${project.id}`
                    });
                });
            }
        });

        return tasks;
    }

    calculateProjectEndDate(project) {
        if (project.milestones && project.milestones.length > 0) {
            const lastMilestone = project.milestones[project.milestones.length - 1];
            return lastMilestone.dueDate;
        }
        
        // Default: 3 months from creation
        const endDate = new Date(project.createdAt);
        endDate.setMonth(endDate.getMonth() + 3);
        return endDate.toISOString();
    }

    calculatePhaseStartDate(project, phaseIndex) {
        if (phaseIndex === 0) return project.createdAt;
        
        if (project.milestones && project.milestones[phaseIndex - 1]) {
            return project.milestones[phaseIndex - 1].dueDate;
        }
        
        const startDate = new Date(project.createdAt);
        startDate.setDate(startDate.getDate() + phaseIndex * 14); // 2 weeks per phase
        return startDate.toISOString();
    }

    calculatePhaseEndDate(project, phaseIndex) {
        if (project.milestones && project.milestones[phaseIndex]) {
            return project.milestones[phaseIndex].dueDate;
        }
        
        const endDate = new Date(project.createdAt);
        endDate.setDate(endDate.getDate() + (phaseIndex + 1) * 14); // 2 weeks per phase
        return endDate.toISOString();
    }

    calculatePhaseProgress(project, phaseIndex) {
        // Simple progress calculation - in real implementation, track task completion
        return Math.min(phaseIndex * 25, 100);
    }

    displayGanttChart(ganttData) {
        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-content wide-modal">
                <span class="close" onclick="this.parentElement.parentElement.remove()">&times;</span>
                <h3>📊 Project Timeline</h3>
                <div class="gantt-container" id="gantt-container">
                    ${this.renderSimpleGantt(ganttData)}
                </div>
                <div class="chart-actions">
                    <button class="btn-primary" onclick="lifeOS.modules.projectManagement.exportGanttChart()">Export Chart</button>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
    }

    renderSimpleGantt(ganttData) {
        // Simple HTML-based Gantt chart
        // In a real implementation, you might use a library like Chart.js or D3.js
        
        return `
            <div class="gantt-chart">
                <div class="gantt-header">
                    <div class="gantt-task-name">Task</div>
                    <div class="gantt-timeline">Timeline</div>
                    <div class="gantt-progress">Progress</div>
                </div>
                ${ganttData.map(task => `
                    <div class="gantt-row ${task.type} ${task.parent ? 'child' : ''}">
                        <div class="gantt-task-name">${task.name}</div>
                        <div class="gantt-timeline">
                            <div class="gantt-bar" style="width: ${this.calculateBarWidth(task)}%; left: ${this.calculateBarPosition(task)}%;">
                                <div class="gantt-progress-bar" style="width: ${task.progress}%;"></div>
                            </div>
                        </div>
                        <div class="gantt-progress">${task.progress}%</div>
                    </div>
                `).join('')}
            </div>
        `;
    }

    calculateBarWidth(task) {
        // Simplified bar width calculation
        const duration = 90; // 90-day default view
        const taskDuration = (new Date(task.end) - new Date(task.start)) / (1000 * 60 * 60 * 24);
        return (taskDuration / duration) * 100;
    }

    calculateBarPosition(task) {
        // Simplified position calculation
        const startDate = new Date();
        const endDate = new Date();
        endDate.setDate(endDate.getDate() + 90);
        
        const totalDuration = endDate - startDate;
        const taskStart = new Date(task.start);
        const position = ((taskStart - startDate) / totalDuration) * 100;
        
        return Math.max(0, Math.min(100, position));
    }

    // Critical Path Analysis
    calculateCriticalPath(projectId = null) {
        const projects = projectId ? 
            [this.lifeOS.projects.find(p => p.id === projectId)] : 
            this.lifeOS.projects.filter(p => p.status === 'active');
        
        const criticalPaths = projects.map(project => 
            this.analyzeProjectCriticalPath(project)
        );
        
        this.displayCriticalPath(criticalPaths);
    }

    analyzeProjectCriticalPath(project) {
        // Simplified critical path analysis
        // In a real implementation, this would use proper CPM/PERT algorithms
        
        const path = {
            project: project.name,
            duration: this.calculateProjectDuration(project),
            criticalTasks: this.identifyCriticalTasks(project),
            totalFloat: 0, // Simplified
            recommendations: this.generateCriticalPathRecommendations(project)
        };
        
        return path;
    }

    calculateProjectDuration(project) {
        if (!project.milestones || project.milestones.length === 0) {
            return 'Unknown';
        }
        
        const start = new Date(project.createdAt);
        const end = new Date(project.milestones[project.milestones.length - 1].dueDate);
        const durationDays = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
        
        return `${durationDays} days`;
    }

    identifyCriticalTasks(project) {
        // Identify tasks that are on the critical path
        // Simplified implementation
        const criticalTasks = [];
        
        if (project.milestones) {
            project.milestones.forEach(milestone => {
                if (!milestone.completed) {
                    criticalTasks.push(milestone.name);
                }
            });
        }
        
        // Add dependencies that are blocking
        const dependencyCheck = this.checkDependencies(project.id);
        if (!dependencyCheck.satisfied) {
            dependencyCheck.blocking.forEach(block => {
                criticalTasks.push(`Dependency: ${block.project.name}`);
            });
        }
        
        return criticalTasks.slice(0, 3); // Return top 3 critical tasks
    }

    generateCriticalPathRecommendations(project) {
        const recommendations = [];
        const dependencyCheck = this.checkDependencies(project.id);
        
        if (!dependencyCheck.satisfied) {
            recommendations.push('Focus on completing blocking dependencies first');
        }
        
        if (project.progress < 25) {
            recommendations.push('Accelerate initial phases to build momentum');
        }
        
        if (project.milestones) {
            const overdue = project.milestones.filter(m => 
                !m.completed && new Date(m.dueDate) < new Date()
            );
            if (overdue.length > 0) {
                recommendations.push(`Address ${overdue.length} overdue milestone(s)`);
            }
        }
        
        return recommendations;
    }

    displayCriticalPath(criticalPaths) {
        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-content">
                <span class="close" onclick="this.parentElement.parentElement.remove()">&times;</span>
                <h3>🎯 Critical Path Analysis</h3>
                <div class="critical-path-content">
                    ${this.renderCriticalPath(criticalPaths)}
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
    }

    renderCriticalPath(criticalPaths) {
        return criticalPaths.map(path => `
            <div class="critical-path-project">
                <h4>${path.project}</h4>
                <p><strong>Duration:</strong> ${path.duration}</p>
                <div class="critical-tasks">
                    <strong>Critical Tasks:</strong>
                    <ul>
                        ${path.criticalTasks.map(task => `<li>${task}</li>`).join('')}
                    </ul>
                </div>
                <div class="recommendations">
                    <strong>Recommendations:</strong>
                    <ul>
                        ${path.recommendations.map(rec => `<li>${rec}</li>`).join('')}
                    </ul>
                </div>
            </div>
        `).join('');
    }

    // Project Progress Tracking
    updateProjectProgress(projectId) {
        const project = this.lifeOS.projects.find(p => p.id === projectId);
        if (!project) return;

        const progress = this.calculateActualProgress(project);
        project.progress = progress;
        
        // Update last progress date
        project.lastProgressUpdate = new Date().toISOString();
        
        this.lifeOS.saveData('projects', this.lifeOS.projects);
        this.lifeOS.renderProjects();
        
        // Check if project is completed
        if (progress >= 100 && project.status !== 'completed') {
            this.completeProject(projectId);
        }
    }

    calculateActualProgress(project) {
        let totalWeight = 0;
        let completedWeight = 0;
        
        // Calculate based on milestones
        if (project.milestones && project.milestones.length > 0) {
            const completedMilestones = project.milestones.filter(m => m.completed).length;
            return (completedMilestones / project.milestones.length) * 100;
        }
        
        // Calculate based on phases (simplified)
        if (project.phases) {
            return Math.min((project.phases.length * 25), 100);
        }
        
        return project.progress || 0;
    }

    completeProject(projectId) {
        const project = this.lifeOS.projects.find(p => p.id === projectId);
        if (!project) return;

        project.status = 'completed';
        project.completedAt = new Date().toISOString();
        project.progress = 100;
        
        this.lifeOS.saveData('projects', this.lifeOS.projects);
        this.lifeOS.renderProjects();
        
        this.lifeOS.showNotification(`Project "${project.name}" completed! 🎉`, 'success');
        
        // Record project completion analytics
        this.recordProjectCompletion(project);
    }

    recordProjectCompletion(project) {
        const completionData = {
            projectId: project.id,
            projectName: project.name,
            duration: this.calculateProjectDurationDays(project),
            completedAt: new Date().toISOString(),
            template: project.template
        };
        
        const completions = JSON.parse(localStorage.getItem('lifeOS_projectCompletions') || '[]');
        completions.push(completionData);
        localStorage.setItem('lifeOS_projectCompletions', JSON.stringify(completions));
    }

    calculateProjectDurationDays(project) {
        const start = new Date(project.createdAt);
        const end = new Date(project.completedAt || new Date());
        return Math.ceil((end - start) / (1000 * 60 * 60 * 24));
    }

    exportGanttChart() {
        this.lifeOS.showNotification('Gantt chart export would be implemented here', 'info');
    }

    // Project Health Monitoring
    monitorProjectHealth() {
        const healthReport = {};
        
        this.lifeOS.projects.filter(p => p.status === 'active').forEach(project => {
            healthReport[project.id] = {
                name: project.name,
                health: this.calculateProjectHealth(project),
                issues: this.identifyProjectIssues(project),
                recommendations: this.generateHealthRecommendations(project)
            };
        });
        
        return healthReport;
    }

    calculateProjectHealth(project) {
        let score = 100;
        
        // Deduct for overdue milestones
        if (project.milestones) {
            const overdue = project.milestones.filter(m => 
                !m.completed && new Date(m.dueDate) < new Date()
            );
            score -= overdue.length * 10;
        }
        
        // Deduct for slow progress
        const expectedProgress = this.calculateExpectedProgress(project);
        if (project.progress < expectedProgress) {
            score -= 20;
        }
        
        // Deduct for blocking dependencies
        const dependencyCheck = this.checkDependencies(project.id);
        if (!dependencyCheck.satisfied) {
            score -= 30;
        }
        
        return Math.max(0, score);
    }

    calculateExpectedProgress(project) {
        const start = new Date(project.createdAt);
        const now = new Date();
        const totalDuration = this.calculateProjectDurationDays(project);
        const elapsedDuration = Math.ceil((now - start) / (1000 * 60 * 60 * 24));
        
        return Math.min((elapsedDuration / totalDuration) * 100, 100);
    }

    identifyProjectIssues(project) {
        const issues = [];
        
        // Check dependencies
        const dependencyCheck = this.checkDependencies(project.id);
        if (!dependencyCheck.satisfied) {
            issues.push('Blocking dependencies');
        }
        
        // Check milestones
        if (project.milestones) {
            const overdue = project.milestones.filter(m => 
                !m.completed && new Date(m.dueDate) < new Date()
            );
            if (overdue.length > 0) {
                issues.push(`${overdue.length} overdue milestone(s)`);
            }
        }
        
        // Check progress
        const expectedProgress = this.calculateExpectedProgress(project);
        if (project.progress < expectedProgress - 20) {
            issues.push('Progress behind schedule');
        }
        
        return issues;
    }

    generateHealthRecommendations(project) {
        const recommendations = [];
        const issues = this.identifyProjectIssues(project);
        
        if (issues.includes('Blocking dependencies')) {
            recommendations.push('Focus on resolving blocking dependencies immediately');
        }
        
        if (issues.includes('Progress behind schedule')) {
            recommendations.push('Re-evaluate timeline or increase resource allocation');
        }
        
        if (project.progress === 0 && new Date(project.createdAt) < new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)) {
            recommendations.push('Project appears stalled - consider re-scoping or pausing');
        }
        
        return recommendations;
    }
}

// Initialize project management
